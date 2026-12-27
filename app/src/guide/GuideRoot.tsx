import { isImmersive } from "~/lib/immersive";
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useReducer, useRef, useState } from "react";
import { useLocation } from "react-router";
import { Oz, type OzContext } from "./Oz";
import { next, type GuideEvent, type GuideState } from "./machine";
import type { Turn } from "./brain/types";
import type { AiChoice, GuideReply } from "./brain/types";
import type { LangPref } from "./lang";
import { track } from "~/lib/analytics";
import { play } from "~/lib/sound";
import "./guide.css";

/* ---------------------------------------------------------------------------
   Site-wide host for Oz, the Gaurav.OS AI guide. Mounted once in root.tsx
   around every page, so Oz (and the conversation) survive navigation, and a
   page can show Oz itself: the Ask page "docks" him (a large Oz beside the same
   conversation) and the floating launcher steps away while it does. This file
   stays small: the conversation panel, brain and voice engine are a separate
   chunk that loads the first time a visitor opens Oz.
--------------------------------------------------------------------------- */
const GuidePanel = lazy(() => import("./GuidePanel"));

export interface ChatTurn extends Turn { id: number; reply?: GuideReply; /** a step of the 60-second tour */ tour?: { step: number; of: number } }
interface Ctx {
  state: GuideState; send: (e: GuideEvent) => void;
  open: boolean; setOpen: (v: boolean) => void;
  turns: ChatTurn[]; setTurns: React.Dispatch<React.SetStateAction<ChatTurn[]>>;
  lang: LangPref; setLang: (l: LangPref) => void;
  /** replies are spoken aloud only when the visitor turns sound on (off by default, remembered) */
  sound: boolean; setSound: (v: boolean) => void;
  /** whether questions without a checked answer may go to Google's AI (asked once, remembered; only used when the AI is configured) */
  ai: AiChoice; setAi: (v: AiChoice) => void;
  /** a page is showing Oz and the conversation itself (the Ask page) */
  docked: boolean; setDocked: (v: boolean) => void;
  /** what Oz is showing: a product (small screen) or a page he opened (flag) */
  ozContext: OzContext; setOzContext: (c: OzContext) => void;
}
const GuideCtx = createContext<Ctx | null>(null);
export const useGuide = () => useContext(GuideCtx)!;

/** Inline in the page head: remembers a question typed into Oz's box before the app has loaded, so hydration can't lose it. */
export const OZ_EARLY_SCRIPT = `document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="oz-input"&&!window.__ozReady)window.__ozEarlyDraft=t.value},true)`;

const KEY = { pos: "oz-pos", seen: "oz-seen", lang: "oz-lang", nudged: "oz-nudged", sound: "oz-sound", ai: "oz-ai" };
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  sget(k: string) { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset(k: string, v: string) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } },
};

/** Cheeky one-liners. At most one per visit, never with sound, never while busy. */
export const NUDGES = [
  "Looking for something in Gaurav's work?",
  "Want to see something you can try?",
  "Hiring? I can give you the 30-second version.",
  "You can ask in Hindi too. Main samajh jaata hoon.",
];

interface Area { left: number; right: number; top: number; bottom: number }
const meets = (r: Area, a: Area) => r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom;
const THING = "img,picture,video,canvas,a,button,input,select,textarea,label,summary";

/** Points from one edge to the other, both edges included. */
const across = (from: number, to: number, step: number) => [...Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step), to];

/** True when text, a picture, a link or a control lies in this area, or anything a page marks [data-oz-avoid].
 *  It looks at the real lines of text, not at their boxes, so the empty end of a line does not count.
 *  Some environments (jsdom in tests) have no elementsFromPoint: then nothing is found. */
export function textIn(area: Area, self: HTMLElement | null) {
  if (typeof document === "undefined" || typeof document.elementsFromPoint !== "function") return false;
  for (const el of document.querySelectorAll("[data-oz-avoid]")) { const r = el.getBoundingClientRect(); if (r.width > 0 && meets(r, area)) return true; }
  const seen = new Set<Element>(), line = document.createRange();
  for (const y of across(area.top, area.bottom, 16)) for (const x of across(area.left, area.right, 20)) {
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    for (const el of document.elementsFromPoint(x, y)) {
      if (seen.has(el) || self?.contains(el)) continue;
      seen.add(el);
      if (el.closest(THING)) return true;
      if (el.matches("html,body")) continue;
      // its own words, and those of its children: a single digit can lie between two points
      for (const box of [el, ...el.children]) {
        if (box !== el && (seen.has(box) || self?.contains(box) || !meets(box.getBoundingClientRect(), area))) continue;
        for (const n of box.childNodes) {
          if (n.nodeType !== Node.TEXT_NODE || !n.textContent!.trim()) continue;
          line.selectNodeContents(n);
          if ([...line.getClientRects()].some((r) => meets(r, area))) return true;
        }
      }
    }
  }
  return false;
}
/** Phones and small tablets: Oz lives in More, and stands on the page only on Home. */
const SMALL = "(max-width: 820px)";

export function GuideRoot({ children }: { children?: React.ReactNode }) {
  const [state, dispatch] = useReducer(next, "sleeping" as GuideState);
  const [open, setOpenRaw] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [lang, setLangRaw] = useState<LangPref>("auto");
  const [bubble, setBubble] = useState<string | null>(null);
  const [mood, setMood] = useState<"dance" | "poke" | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null); // offset from bottom-right, px
  const [sound, setSoundRaw] = useState(false);
  const [ai, setAiRaw] = useState<AiChoice>("ask");
  const [docked, setDockedRaw] = useState(false);
  const [ozContext, setOzContext] = useState<OzContext>(null);
  const host = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const loc = useLocation();
  const send = useCallback((e: GuideEvent) => dispatch(e), []);

  useEffect(() => {
    const l = store.get(KEY.lang); if (l === "en" || l === "hi" || l === "auto") setLangRaw(l);
    setSoundRaw(store.get(KEY.sound) === "on");
    const a = store.get(KEY.ai); if (a === "on" || a === "off") setAiRaw(a);
    try { const p = JSON.parse(store.get(KEY.pos) ?? "null"); if (p && typeof p.x === "number" && typeof p.y === "number") setPos(clamp(p)); } catch { /* ignore */ }
  }, []);
  const setLang = (l: LangPref) => { setLangRaw(l); store.set(KEY.lang, l); };
  const setSound = useCallback((v: boolean) => { setSoundRaw(v); store.set(KEY.sound, v ? "on" : "off"); }, []);
  const setAi = useCallback((v: AiChoice) => { setAiRaw(v); store.set(KEY.ai, v); }, []);

  const setOpen = useCallback((v: boolean) => {
    setOpenRaw(v); setBubble(null);
    if (v) { dispatch({ type: "OPEN" }); track("guide_opened"); store.set(KEY.seen, "1"); play("open"); }
    else { dispatch({ type: "CLOSE" }); play("close"); }
  }, []);
  /* docked on a page: the floating panel closes and Oz wakes up there; leaving the page waves goodbye */
  const setDocked = useCallback((v: boolean) => {
    setDockedRaw(v);
    if (v) { setOpenRaw(false); setBubble(null); dispatch({ type: "OPEN" }); store.set(KEY.seen, "1"); }
    else dispatch({ type: "CLOSE" });
  }, []);
  /* the goodbye wave lasts a moment, then Oz sleeps */
  useEffect(() => {
    if (state !== "leaving") return;
    const t = setTimeout(() => dispatch({ type: "LEFT" }), 1400);
    return () => clearTimeout(t);
  }, [state]);

  // Oz never follows you into the intro film or print; hide on the CV page where the paper sheet is the content
  const hidden = ozHiddenOn(loc.pathname);

  /* first-visit hello and one rare nudge — text only, never sound */
  const cinematic = isImmersive(loc.pathname);

  /* Oz never covers text. While the page moves he leaves before text reaches him; when it stops he comes back only to a
     clear place. On small screens he is in More, except on Home. Measured on his layout box, which the slide does not move.
     Why he stepped aside: "text" (something to read is there) or "menu" (a small screen: he is in More). */
  const home = loc.pathname === "/";
  const [aside, setAside] = useState<"" | "text" | "menu">("");
  const avoid = aside !== "";
  useEffect(() => {
    const done = (why: "" | "text" | "menu") => { setAside(why); document.documentElement.dataset.ozChecked = ""; };
    if (hidden || open) { done(""); return; }
    const small = matchMedia(SMALL);
    let on = true, raf = 0, looked = 0, quiet: ReturnType<typeof setTimeout> | undefined;
    // `lead`: how much free space he needs above and below, so a line that ends a part of a pixel inside him counts too
    const covers = (lead: number) => {
      const b = host.current?.getBoundingClientRect();
      return !!b && b.width > 0 && textIn({ left: b.left, right: b.right, top: b.top - lead, bottom: b.bottom + lead }, host.current);
    };
    const settle = () => { host.current?.removeAttribute("data-still"); if (!drag.current) done(small.matches && !home ? "menu" : covers(4) ? "text" : ""); };
    const later = () => { clearTimeout(quiet); quiet = setTimeout(settle, 160); };
    const onScroll = () => {
      later(); setBubble(null); host.current?.setAttribute("data-still", ""); // he holds still while the page moves
      if (!raf && performance.now() - looked > 90) raf = requestAnimationFrame(() => { raf = 0; looked = performance.now(); if (!drag.current && covers(90)) setAside((w) => w || "text"); });
    };
    settle();
    document.fonts?.ready.then(() => { if (on) later(); }); // the lines of text move when their fonts arrive
    const late = setTimeout(settle, 400); // the new page's content may mount just after the route change
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", later);
    const mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true }); // content that opens without a scroll
    return () => { on = false; mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(quiet); clearTimeout(late); removeEventListener("scroll", onScroll); removeEventListener("resize", later); };
  }, [hidden, open, loc.pathname, home, pos]);
  useEffect(() => {
    if (open || docked || hidden || cinematic || avoid) return; // never talk over the cinematic universe, or while stepped aside
    const firstVisit = !store.get(KEY.seen);
    const nudged = store.sget(KEY.nudged);
    if (nudged) return;
    const fire = () => {
      if (document.hidden) return;
      // his words must not cover the page's words either: wait until the place above him is clear
      const b = host.current?.getBoundingClientRect();
      if (document.documentElement.hasAttribute("data-intro") || (b && textIn({ left: b.right - 250, right: b.right, top: b.top - 120, bottom: b.top }, host.current))) { t = setTimeout(fire, 2000); return; }
      setBubble(firstVisit ? "Hi, I'm Oz. Ask me about Gaurav's work, in English or Hindi." : NUDGES[Math.floor(Math.random() * NUDGES.length)]);
      store.sset(KEY.nudged, "1");
    };
    let t = setTimeout(fire, firstVisit ? 5000 : 45000);
    return () => clearTimeout(t);
  }, [open, docked, hidden, cinematic, avoid]);
  useEffect(() => { if (!bubble) return; const t = setTimeout(() => setBubble(null), 9000); return () => clearTimeout(t); }, [bubble]);

  /* sleepy after a minute without any activity on the page; any movement wakes Oz */
  const [drowsy, setDrowsy] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wake = useCallback(() => {
    setDrowsy(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setDrowsy(true), 60000);
  }, []);
  useEffect(() => {
    wake();
    const evs = ["pointermove", "keydown", "scroll", "touchstart"] as const;
    let last = 0;
    const on = () => { const n = Date.now(); if (n - last > 1000) { last = n; wake(); } };
    evs.forEach((e) => addEventListener(e, on, { passive: true }));
    return () => { evs.forEach((e) => removeEventListener(e, on)); if (idleTimer.current) clearTimeout(idleTimer.current); };
  }, [wake]);

  /* idle personality: an occasional little dance while closed (motion allowed, tab visible) */
  useEffect(() => {
    if (open || hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden || Math.random() > 0.5) return;
      setMood("dance"); setTimeout(() => setMood(null), 1700);
    }, 22000);
    return () => clearInterval(id);
  }, [open, hidden]);

  /* eyes follow the cursor on desktop, written to CSS variables (no re-render) */
  useEffect(() => {
    const coarse = matchMedia("(hover: none), (pointer: coarse)").matches;
    if (coarse) return;
    let frame = 0, lx = 0, ly = 0;
    const onMove = (e: PointerEvent) => {
      lx = e.clientX; ly = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        document.querySelectorAll<SVGSVGElement>("svg.oz").forEach((svg) => {
          const r = svg.getBoundingClientRect(); if (!r.width) return;
          const dx = lx - (r.left + r.width / 2), dy = ly - (r.top + r.height * 0.55);
          const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
          svg.style.setProperty("--ex", ((dx / d) * k).toFixed(2));
          svg.style.setProperty("--ey", ((dy / d) * k).toFixed(2));
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); if (frame) cancelAnimationFrame(frame); };
  }, []);

  /* drag to reposition; a press without movement is a click */
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const cur = pos ?? { x: 0, y: 0 };
    drag.current = { sx: e.clientX, sy: e.clientY, ox: cur.x, oy: cur.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    setPos(clamp({ x: d.ox - dx, y: d.oy - dy }));
  };
  const suppressClick = useRef(false);
  const onPointerUp = () => {
    const d = drag.current; drag.current = null;
    if (!d?.moved) return;
    suppressClick.current = true; poke();
    const b = host.current!.getBoundingClientRect();
    const onText = textIn(b, host.current); // dropped on something to read: he goes back to his corner
    if (onText) setPos(null);
    store.set(KEY.pos, JSON.stringify(onText ? null : pos));
  };
  const poke = () => { setMood("poke"); setTimeout(() => setMood(null), 500); };
  const onClick = () => {
    if (suppressClick.current) { suppressClick.current = false; return; } // that was a drag, not a click
    poke(); wake();
    setOpen(!open);
  };
  // arrow keys move Oz for keyboard users (Shift = bigger steps)
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16, cur = pos ?? { x: 0, y: 0 };
    const m: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!m[e.key]) return;
    e.preventDefault(); const p = clamp({ x: cur.x + m[e.key][0], y: cur.y + m[e.key][1] }); setPos(p); store.set(KEY.pos, JSON.stringify(p));
  };
  // the phone header has its own "Oz" button; it asks for the panel with this event
  // (on a page that docks Oz, the button goes to that page's question box instead)
  useEffect(() => {
    const on = () => (docked ? document.getElementById("oz-input")?.focus() : setOpen(true));
    addEventListener("gos:open-oz", on); return () => removeEventListener("gos:open-oz", on);
  }, [setOpen, docked]);
  useEffect(() => { const onResize = () => setPos((p) => (p ? clamp(p) : p)); addEventListener("resize", onResize); return () => removeEventListener("resize", onResize); }, []);

  const off = pos ?? { x: 0, y: 0 };
  const onLeft = typeof window !== "undefined" && off.x > window.innerWidth / 2 - 60;
  return (
    <GuideCtx.Provider value={{ state, send, open, setOpen, turns, setTurns, lang, setLang, sound, setSound, ai, setAi, docked, setDocked, ozContext, setOzContext }}>
      {children}
      {/* on a phone, Oz also opens from More (Header.tsx), so nothing floats over the text */}
      {!hidden && !docked && <div ref={host} className="oz-root fixed z-[45] print:hidden" style={{ right: `calc(16px + ${off.x}px)`, bottom: `calc(var(--oz-rest, 16px) + ${off.y}px + env(safe-area-inset-bottom, 0px))` }} data-testid="oz" data-home={home ? "" : undefined}
        data-stepped-aside={avoid ? "" : undefined} data-aside-reason={aside || undefined} inert={avoid || undefined}>
        {bubble && !open && !avoid && (
          <div role="status" className={`oz-bubble absolute bottom-[86px] w-max max-w-[240px] rounded-2xl rounded-br-sm border border-line bg-surface px-3.5 py-2.5 text-small text-ink shadow-float ${onLeft ? "left-0 rounded-bl-sm rounded-br-2xl" : "right-0"}`}>
            {bubble}
            <button type="button" onClick={() => setBubble(null)} aria-label="Dismiss message" className="ml-2 inline-flex size-6 items-center justify-center rounded-lg align-middle text-dim hover:text-ink">×</button>
          </div>
        )}
        <button type="button" aria-label={open ? "Minimise Oz, the Gaurav.OS AI Guide" : "Open Oz, the Gaurav.OS AI Guide"} aria-expanded={open} aria-controls="oz-panel"
          title="Drag me anywhere, or click to chat" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onClick={onClick} onKeyDown={onKeyDown}
          className={`oz-launch relative block touch-none select-none rounded-full p-1 outline-offset-4 transition-[translate,opacity] duration-[160ms] motion-reduce:transition-none [-webkit-tap-highlight-color:transparent] ${open ? "max-sm:hidden" : ""} ${avoid ? "pointer-events-none translate-x-[calc(100%+24px)] opacity-0" : ""}`}>
          <Oz state={state === "leaving" ? "leaving" : open ? state : drowsy && !bubble ? "sleeping" : "idle"} context={open ? ozContext : null} mood={mood} size={68} />
        </button>
        {open && (
          <Suspense fallback={<div role="status" className="absolute bottom-[90px] right-0 w-max rounded-2xl border border-line bg-surface px-4 py-3 text-small text-muted">Waking Oz up…</div>}>
            <GuidePanel anchorLeft={onLeft} />
          </Suspense>
        )}
      </div>}
    </GuideCtx.Provider>
  );
}

/** Keep Oz fully on screen (offsets are measured from the bottom-right corner). */
function clamp(p: { x: number; y: number }) {
  if (typeof window === "undefined") return p;
  return { x: Math.max(0, Math.min(window.innerWidth - 100, p.x)), y: Math.max(0, Math.min(window.innerHeight - 110, p.y)) };
}

/** Oz hides on the CV, where the paper sheet is the content. GitHub Pages serves it at /cv/, so a trailing slash
 *  must count too, or the browser disagrees with the prerendered page (React error #418). */
export function ozHiddenOn(pathname: string) {
  return pathname.replace(/\/+$/, "") === "/cv";
}
