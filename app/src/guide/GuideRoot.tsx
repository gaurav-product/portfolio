import { isImmersive } from "~/lib/immersive";
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useReducer, useRef, useState } from "react";
import { useLocation } from "react-router";
import { Oz, type OzContext } from "./Oz";
import { next, type GuideEvent, type GuideState } from "./machine";
import type { Turn } from "./brain/types";
import type { AiChoice, GuideReply } from "./brain/types";
import type { LangPref } from "./lang";
import { track } from "~/lib/analytics";
import { audio } from "~/universe/audio";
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
  "Hey! Don't ignore me 😂",
  "Need help exploring Gaurav's work?",
  "Psst… I've got some cool projects to show you!",
  "Recruiter? I can do the 30-second version 😉",
  "Ask me in Hindi too — main samajh jaata hoon!",
];

const READABLE = "a,button,input,select,textarea,label,p,li,dt,dd,h1,h2,h3,h4,h5,h6,figcaption,img,td,th,summary";
/** True when a link, control or text sits under any of nine points of Oz's box (Oz's own subtree excluded).
 *  Some environments (older browsers, jsdom in tests) have no elementsFromPoint: then nothing is found and Oz stays put. */
export function readableUnder(box: DOMRect, self: HTMLElement | null) {
  if (typeof document === "undefined" || typeof document.elementsFromPoint !== "function") return false;
  for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.15, 0.5, 0.85]) {
    const x = box.left + box.width * fx, y = box.top + box.height * fy;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    for (const el of document.elementsFromPoint(x, y)) {
      if (self && self.contains(el)) continue;
      const r = el.closest(READABLE);
      if (r && (r.tagName === "IMG" || (r.textContent ?? "").trim())) return true;
    }
  }
  return false;
}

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
    if (v) { dispatch({ type: "OPEN" }); track("guide_opened"); store.set(KEY.seen, "1"); audio.cue("oz"); }
    else dispatch({ type: "CLOSE" });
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

  /* Narrow phones: Oz steps aside (slides out, inert) while its default resting spot would cover content a
     page marks with [data-oz-avoid] — e.g. the homepage introduction — and returns once that content scrolls
     clear. Measured on Oz's layout box, which the slide transform does not move, so it cannot flicker.
     A spot the visitor chose by dragging Oz is respected: it never steps away from where it was put. */
  // why Oz stepped aside: "scroll" (a phone visitor is scrolling down) or "text" (text or a button is under him)
  const [aside, setAside] = useState<"" | "scroll" | "text">("");
  const avoid = aside !== "";
  const setAvoid = (on: boolean) => setAside(on ? "text" : "");
  const [bubbleBlocked, setBubbleBlocked] = useState(false);
  useEffect(() => {
    if (hidden || open) { setAvoid(false); document.documentElement.dataset.ozChecked = ""; return; }
    const narrow = matchMedia("(max-width: 639px)");
    const LEAD = 160;
    let raf = 0;
    let lastY = scrollY, goingDown = false;
    const check = () => {
      raf = 0;
      const box = host.current?.getBoundingClientRect();
      // at every size: hold the speech bubble back while the area it would cover (above Oz, about 260 × 110 px)
      // overlaps marked content, e.g. the intro film player's controls
      if (box) {
        const z = { left: box.right - 260, right: box.right, top: box.top - 110, bottom: box.bottom };
        setBubbleBlocked(Array.from(document.querySelectorAll("[data-oz-avoid]")).some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom;
        }));
      }
      if (!box || pos || open) { setAvoid(false); document.documentElement.dataset.ozChecked = ""; return; }
      // phones: Oz hides while the visitor scrolls down (reading) and returns when they scroll back up
      if (narrow.matches && goingDown && scrollY > 80) { setAside("scroll"); document.documentElement.dataset.ozChecked = ""; return; }
      const lead = narrow.matches ? LEAD : 0;
      const marked = Array.from(document.querySelectorAll("[data-oz-avoid]")).some((el) => {
        const r = el.getBoundingClientRect();
        // LEAD: step aside slightly before content scrolls under Oz, so its 300 ms fade is done when it arrives
        return r.width > 0 && r.right > box.left && r.left < box.right && r.bottom > box.top - lead && r.top < box.bottom + lead;
      });
      // at every size, any text, link or button under Oz's resting spot sends it aside: Oz never covers content
      const hit = marked || readableUnder(box, host.current);
      setAvoid(hit);
      document.documentElement.dataset.ozChecked = ""; // until this first check, CSS keeps Oz hidden on narrow screens (no flash over the intro)
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(check); };
    const onScroll = () => { const y = scrollY; if (Math.abs(y - lastY) > 4) { goingDown = y > lastY; lastY = y; } schedule(); };
    schedule();
    const late = setTimeout(schedule, 400); // the new page's content may mount just after the route change
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", schedule);
    // content that opens without a scroll (e.g. the 3D city's district panel) also needs a re-check
    const mo = new MutationObserver(schedule); mo.observe(document.body, { childList: true, subtree: true });
    narrow.addEventListener("change", schedule);
    return () => { mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(late); removeEventListener("scroll", onScroll); removeEventListener("resize", schedule); narrow.removeEventListener("change", schedule); };
  }, [hidden, open, loc.pathname, pos]);
  useEffect(() => {
    if (open || docked || hidden || cinematic || avoid) return; // never talk over the cinematic universe, or while stepped aside
    const firstVisit = !store.get(KEY.seen);
    const nudged = store.sget(KEY.nudged);
    if (nudged) return;
    const fire = () => {
      if (document.hidden) return;
      // the full-screen introduction is showing: say hello once the visitor is in the portfolio
      if (document.documentElement.hasAttribute("data-intro")) { t = setTimeout(fire, 2000); return; }
      setBubble(firstVisit ? "Hi! I'm Oz 👋 Ask me about Gaurav's work — in English or Hindi!" : NUDGES[Math.floor(Math.random() * NUDGES.length)]);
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
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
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
    if (d?.moved) { suppressClick.current = true; setPos((p) => { if (p) store.set(KEY.pos, JSON.stringify(p)); return p; }); poke(); }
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
      {/* on a phone, Oz opens from the header button (Header.tsx), so nothing floats over the text */}
      {!hidden && !docked && <div ref={host} className="oz-root fixed z-[45] print:hidden" style={{ right: `calc(16px + ${off.x}px)`, bottom: `calc(16px + ${off.y}px + env(safe-area-inset-bottom, 0px))` }} data-testid="oz"
        data-stepped-aside={avoid ? "" : undefined} data-aside-reason={aside || undefined} inert={avoid || undefined}>
        {bubble && !open && !avoid && !bubbleBlocked && (
          <div role="status" className={`oz-bubble absolute bottom-[86px] w-max max-w-[240px] rounded-2xl rounded-br-sm border border-green/40 bg-surface px-3.5 py-2.5 text-sm text-ink shadow-[0_12px_40px_-10px_rgb(0_0_0/.8)] ${onLeft ? "left-0 rounded-bl-sm rounded-br-2xl" : "right-0"}`}>
            {bubble}
            <button type="button" onClick={() => setBubble(null)} aria-label="Dismiss message" className="ml-2 inline-flex size-6 items-center justify-center rounded-lg align-middle text-dim hover:text-ink">×</button>
          </div>
        )}
        <button type="button" aria-label={open ? "Minimise Oz, the Gaurav.OS AI Guide" : "Open Oz, the Gaurav.OS AI Guide"} aria-expanded={open} aria-controls="oz-panel"
          title="Drag me anywhere · click to chat" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onClick={onClick} onKeyDown={onKeyDown}
          className={`oz-launch relative block touch-none select-none rounded-full p-1 outline-offset-4 transition-[translate,opacity] duration-[240ms] motion-reduce:transition-none [-webkit-tap-highlight-color:transparent] ${open ? "max-sm:hidden" : ""} ${avoid ? "pointer-events-none translate-x-[calc(100%+24px)] opacity-0" : ""}`}>
          <Oz state={state === "leaving" ? "leaving" : open ? state : drowsy && !bubble ? "sleeping" : "idle"} context={open ? ozContext : null} mood={mood} size={68} />
        </button>
        {open && (
          <Suspense fallback={<div role="status" className="absolute bottom-[90px] right-0 w-max rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">Waking Oz up…</div>}>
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
