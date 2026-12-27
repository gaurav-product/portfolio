import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router";
import { Os } from "./Os";
import { next, type GuideEvent, type GuideState } from "./machine";
import type { Turn } from "./brain/types";
import type { AiChoice, GuideReply } from "./brain/types";
import { replyLang, type LangPref, type Reply } from "./lang";
import { track } from "~/lib/analytics";
import { play } from "~/lib/sound";
import { textIn } from "./textIn";
import { TOUR_STOPS } from "./tour";
import { tourButton } from "./suggest";
import type { Picked } from "./AskLine";
import "./guide.css";

/* ---------------------------------------------------------------------------
   Site-wide host for OS, the guide (he was called Oz; ids, test ids and the
   visitor's saved settings keep the old name). Mounted once in root.tsx around
   every page, so OS and the conversation survive navigation. Press the ball: it
   moves to the bottom centre and the glass panel opens under it; the page
   behind is soft and out of reach until he closes. The Ask page "docks" him.
   This file stays small: the panel, brain and voice are a separate chunk that
   loads the first time a visitor opens him.
--------------------------------------------------------------------------- */
const GuidePanel = lazy(() => import("./GuidePanel"));
const Point = lazy(() => import("./Point"));
const Tour = lazy(() => import("./Tour"));
const AskLine = lazy(() => import("./AskLine"));

export interface ChatTurn extends Turn { id: number; reply?: GuideReply }
interface Ctx {
  state: GuideState; send: (e: GuideEvent) => void;
  open: boolean; setOpen: (v: boolean) => void;
  turns: ChatTurn[]; setTurns: React.Dispatch<React.SetStateAction<ChatTurn[]>>;
  lang: LangPref; setLang: (l: LangPref) => void;
  /** replies are spoken aloud only when the visitor turns sound on (off by default, remembered) */
  sound: boolean; setSound: (v: boolean) => void;
  /** how fast he speaks, remembered */
  rate: number; setRate: (v: number) => void;
  /** whether questions without a checked answer may go to Google's AI (asked once, remembered; only used when the AI is configured) */
  ai: AiChoice; setAi: (v: AiChoice) => void;
  /** a page is showing OS and the conversation itself (the Ask page) */
  docked: boolean; setDocked: (v: boolean) => void;
  /** OS opens the page a proof is written on and stands beside the sentence */
  showProof: (id: string) => void;
  /** the quick tour: four stops on real pages, in the language it was asked for in. The panel closes and he goes there. */
  startTour: (r?: Reply) => void;
  /** words a visitor selected on a page and asked about; the conversation answers them once */
  picked: Picked | null; setPicked: (p: Picked | null) => void;
}
const GuideCtx = createContext<Ctx | null>(null);
export const useGuide = () => useContext(GuideCtx)!;

/** Inline in the page head: remembers a question typed into the Ask page's box before the app has loaded, so hydration can't lose it. */
export const OZ_EARLY_SCRIPT = `document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="oz-input"&&!window.__ozReady)window.__ozEarlyDraft=t.value},true)`;

const KEY = { pos: "oz-pos", seen: "oz-seen", lang: "oz-lang", sound: "oz-sound", rate: "oz-rate", ai: "oz-ai" };
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/** Phones and small tablets: OS lives in More, and stands on the page only on Home. */
const SMALL = "(max-width: 820px)";

export function GuideRoot({ children }: { children?: React.ReactNode }) {
  const [state, dispatch] = useReducer(next, "sleeping" as GuideState);
  const [open, setOpenRaw] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [lang, setLangRaw] = useState<LangPref>("auto");
  const [closing, setClosing] = useState(false);
  const [label, setLabel] = useState(false);
  const [near, setNear] = useState(false); // the pointer is on him
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null); // offset from bottom-right, px
  const [sound, setSoundRaw] = useState(false);
  const [ai, setAiRaw] = useState<AiChoice>("ask");
  const [docked, setDockedRaw] = useState(false);
  const [shown, setPoint] = useState<string | null>(null);
  const [tour, setTour] = useState<{ step: number; r: Reply } | null>(null);
  const [rate, setRateRaw] = useState(1);
  /** the proof he stands beside on the page: one the visitor asked for, or a stop of the tour */
  const point = tour !== null ? TOUR_STOPS[tour.step] : shown;
  const [picked, setPicked] = useState<Picked | null>(null);
  const [selects, setSelects] = useState(false);
  const host = useRef<HTMLDivElement | null>(null);
  /** what had the focus when he opened: the ball, or "More" on a phone */
  const from = useRef<HTMLElement | null>(null);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const loc = useLocation();
  const send = useCallback((e: GuideEvent) => dispatch(e), []);

  useEffect(() => {
    const l = store.get(KEY.lang); if (l === "en" || l === "hi" || l === "auto") setLangRaw(l);
    setSoundRaw(store.get(KEY.sound) === "on");
    const v = Number(store.get(KEY.rate)); if (v >= 0.5 && v <= 2) setRateRaw(v);
    const a = store.get(KEY.ai); if (a === "on" || a === "off") setAiRaw(a);
    try { const p = JSON.parse(store.get(KEY.pos) ?? "null"); if (p && typeof p.x === "number" && typeof p.y === "number") setPos(clamp(p)); } catch { /* ignore */ }
  }, []);
  const setLang = (l: LangPref) => { setLangRaw(l); store.set(KEY.lang, l); };
  const setSound = useCallback((v: boolean) => { setSoundRaw(v); store.set(KEY.sound, v ? "on" : "off"); }, []);
  const setRate = (v: number) => { setRateRaw(v); store.set(KEY.rate, String(v)); };
  const setAi = useCallback((v: AiChoice) => { setAiRaw(v); store.set(KEY.ai, v); }, []);

  const setOpen = useCallback((v: boolean) => {
    setOpenRaw(v); setLabel(false);
    if (v) { setPoint(null); setTour(null); }
    if (v) { from.current = document.activeElement as HTMLElement | null; setClosing(false); dispatch({ type: "OPEN" }); track("guide_opened"); store.set(KEY.seen, "1"); play("open"); }
    else { setClosing(true); dispatch({ type: "CLOSE" }); play("close"); }
  }, []);
  const showProof = useCallback((id: string) => { shows.current = true; setOpenRaw((o) => { if (o) setClosing(true); return false; }); setPoint(id); track("guide_navigate"); }, []);
  const donePointing = useCallback(() => { setPoint(null); setTour(null); dispatch({ type: "CLOSE" }); }, []);
  const startTour = (r: Reply = replyLang("", lang)) => { shows.current = open; if (open) { setOpenRaw(false); setClosing(true); } setPoint(null); setTour({ step: 0, r }); track("guide_tour"); };
  const finishTour = (turn: ChatTurn) => { setTurns((t) => [...t, { id: turn.id - 1, role: "visitor", text: tourButton(turn.reply!.lang) }, turn]); setOpen(true); };
  const askLine = (p: Picked) => { setPicked(p); if (docked) document.getElementById("oz-input")?.scrollIntoView({ block: "center" }); else setOpen(true); };
  // the button for selected words loads at the first selection
  useEffect(() => {
    if (selects) return;
    const on = () => { if (!getSelection()?.isCollapsed) setSelects(true); };
    document.addEventListener("selectionchange", on); return () => document.removeEventListener("selectionchange", on);
  }, [selects]);
  // the panel fades out before it goes
  useEffect(() => { if (!closing) return; const t = setTimeout(() => setClosing(false), 200); return () => clearTimeout(t); }, [closing]);
  /* docked on a page: the floating panel closes and OS stands there */
  const setDocked = useCallback((v: boolean) => {
    setDockedRaw(v);
    if (v) { setOpenRaw(false); setLabel(false); dispatch({ type: "OPEN" }); store.set(KEY.seen, "1"); }
    else dispatch({ type: "CLOSE" });
  }, []);
  /* a moment after he closes he rests */
  useEffect(() => {
    if (state !== "leaving") return;
    const t = setTimeout(() => dispatch({ type: "LEFT" }), 1400);
    return () => clearTimeout(t);
  }, [state]);

  // hidden on the CV page, where the paper sheet is the content
  const hidden = ozHiddenOn(loc.pathname);

  /* OS never covers text. While the page moves he leaves before text reaches him; when it stops he comes back only to a
     clear place. On small screens he is in More, except on Home. Measured on his layout box, which the slide does not move.
     Why he stepped aside: "text" (something to read is there) or "menu" (a small screen: he is in More). */
  const home = loc.pathname === "/";
  const [aside, setAside] = useState<"" | "text" | "menu">("");
  /** on a phone's Home he stands where there is room: this far from his corner */
  const [room, setRoom] = useState({ x: 0, y: 0 }), stood = useRef(room);
  stood.current = room;
  const avoid = aside !== "", gone = useRef(avoid);
  gone.current = avoid;
  useEffect(() => {
    const done = (why: "" | "text" | "menu") => { setAside(why); document.documentElement.dataset.ozChecked = ""; };
    if (hidden || open || closing || point) { done(""); return; }
    const small = matchMedia(SMALL);
    let on = true, raf = 0, looked = 0, quiet: ReturnType<typeof setTimeout> | undefined;
    // `lead`: how much free space he needs above and below, so a line that ends a part of a pixel inside him counts too
    const covers = (lead: number, to = stood.current) => {
      const b = host.current?.getBoundingClientRect(), dx = stood.current.x - to.x, dy = stood.current.y - to.y;
      return !!b && b.width > 0 && textIn({ left: b.left + dx, right: b.right + dx, top: b.top + dy - lead, bottom: b.bottom + dy + lead }, host.current);
    };
    // a phone has little free space: he looks up the right edge, then the left one
    const places = () => {
      const w = innerWidth - 32 - (host.current?.offsetWidth ?? 56), up = Array.from({ length: 11 }, (_, i) => i * 40).filter((y) => y < innerHeight * 0.55);
      return [stood.current, ...up.map((y) => ({ x: 0, y })), ...up.map((y) => ({ x: w, y }))];
    };
    const settle = () => {
      if (drag.current) return;
      if (!small.matches) { if (stood.current.x || stood.current.y) setRoom({ x: 0, y: 0 }); return done(covers(4) ? "text" : ""); }
      if (!home) return done("menu");
      const free = places().find((p) => !covers(6, p));
      if (free) setRoom(free);
      done(free ? "" : "text");
    };
    const later = () => { clearTimeout(quiet); quiet = setTimeout(settle, 160); };
    const onScroll = () => {
      later(); setLabel(false);
      // on a phone he leaves the moment the page moves, before the new place is drawn: there is no room for a slow exit
      if (small.matches) { if (!gone.current && !drag.current) flushSync(() => setAside("text")); return; }
      // over the solar system there is only sky in his corner: look once, when the scroll stops
      const sky = document.querySelector("[data-oz-free]");
      if (sky && sky.getBoundingClientRect().bottom > innerHeight + 90) return;
      if (!raf && performance.now() - looked > 90) raf = requestAnimationFrame(() => { raf = 0; looked = performance.now(); if (!drag.current && covers(90)) setAside((w) => w || "text"); });
    };
    settle();
    document.fonts?.ready.then(() => { if (on) later(); }); // the lines of text move when their fonts arrive
    const late = setTimeout(settle, 400); // the new page's content may mount just after the route change
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", later);
    const mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true }); // content that opens without a scroll
    return () => { on = false; mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(quiet); clearTimeout(late); removeEventListener("scroll", onScroll); removeEventListener("resize", later); };
  }, [hidden, open, closing, point, loc.pathname, home, pos]);
  /* the old tour's address opens Home with him, and his tour is the first button */
  useEffect(() => { if (home && loc.hash === "#tour") setOpen(true); }, [home, loc.hash, setOpen]);
  /* one quiet label, on a first visit with a mouse and a wide screen, only where it covers nothing */
  useEffect(() => {
    if (open || docked || hidden || avoid || point || store.get(KEY.seen) || matchMedia(`${SMALL}, (hover: none)`).matches) return;
    let t = setTimeout(function show() {
      const b = host.current?.getBoundingClientRect();
      if (document.hidden || document.documentElement.hasAttribute("data-intro") || (b && textIn({ left: b.left - 260, right: b.left, top: b.top, bottom: b.bottom }, host.current))) { t = setTimeout(show, 2000); return; }
      setLabel(true); store.set(KEY.seen, "1");
    }, 5000);
    return () => clearTimeout(t);
  }, [open, docked, hidden, avoid, point]);
  useEffect(() => { if (!label) return; const t = setTimeout(() => setLabel(false), 9000); return () => clearTimeout(t); }, [label]);

  /* while he is open the page behind does not scroll; when he closes, the focus goes back to the ball, or to "More" on a phone */
  const page = useRef(loc.key), now = useRef(loc.key), back = useRef(false), shows = useRef(false);
  now.current = loc.key;
  useEffect(() => {
    if (!open) return;
    page.current = now.current;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      back.current = page.current === now.current && !shows.current; // when he opened a page or shows a proof, the visitor reads on there
      shows.current = false;
    };
  }, [open]);
  useEffect(() => {
    if (open || closing || !back.current) return;
    back.current = false;
    // once he stands in his corner, or has stepped aside again
    const t = setTimeout(() => [from.current !== document.body ? from.current : null, host.current?.querySelector<HTMLElement>(".oz-launch"), document.querySelector<HTMLElement>(".nav-item[aria-haspopup]")]
      .find((e) => e?.offsetWidth && !e.closest("[inert]"))?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [open, closing]);
  // a page opened from the panel (by a link, or by him) is what the visitor wants to see: he closes and the conversation stays
  useEffect(() => { if (open && page.current !== loc.key) setOpen(false); }, [loc.key, open, setOpen]);

  /* his eyes look at the pointer, written to CSS variables (no re-render) */
  useEffect(() => {
    if (matchMedia("(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, lx = 0, ly = 0;
    const onMove = (e: PointerEvent) => {
      lx = e.clientX; ly = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        document.querySelectorAll<HTMLElement>(".os").forEach((os) => {
          const r = os.getBoundingClientRect(); if (!r.width) return;
          const dx = lx - (r.left + r.width / 2), dy = ly - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
          os.style.setProperty("--ex", ((dx / d) * k).toFixed(2));
          os.style.setProperty("--ey", ((dy / d) * k).toFixed(2));
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); if (frame) cancelAnimationFrame(frame); };
  }, []);

  /* drag to reposition; a press without movement is a click */
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (open || point) return;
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
    suppressClick.current = true;
    const b = host.current!.getBoundingClientRect();
    const onText = textIn(b, host.current); // dropped on something to read: he goes back to his corner
    if (onText) setPos(null);
    store.set(KEY.pos, JSON.stringify(onText ? null : pos));
  };
  const onClick = () => {
    if (suppressClick.current) { suppressClick.current = false; return; } // that was a drag, not a click
    if (open) dispatchEvent(new Event("oz:talk")); // he is open: a press on him starts or stops the microphone
    else setOpen(true);
  };
  // arrow keys move him for keyboard users (Shift = bigger steps)
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (open) return;
    const step = e.shiftKey ? 64 : 16, cur = pos ?? { x: 0, y: 0 };
    const m: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!m[e.key]) return;
    e.preventDefault(); const p = clamp({ x: cur.x + m[e.key][0], y: cur.y + m[e.key][1] }); setPos(p); store.set(KEY.pos, JSON.stringify(p));
  };
  // "Ask OS" in More asks for the panel with this event
  // (on a page that docks him, it goes to that page's question box instead)
  useEffect(() => {
    const on = () => (docked ? document.getElementById("oz-input")?.focus() : setOpen(true));
    addEventListener("gos:open-oz", on); return () => removeEventListener("gos:open-oz", on);
  }, [setOpen, docked]);
  useEffect(() => { const onResize = () => setPos((p) => (p ? clamp(p) : p)); addEventListener("resize", onResize); return () => removeEventListener("resize", onResize); }, []);

  const off = pos ?? { x: 0, y: 0 };
  const onLeft = typeof window !== "undefined" && off.x > window.innerWidth / 2 - 60;
  return (
    <GuideCtx.Provider value={{ state, send, open, setOpen, turns, setTurns, lang, setLang, sound, setSound, rate, setRate, ai, setAi, docked, setDocked, showProof, startTour, picked, setPicked }}>
      <div className="contents" inert={open || undefined}>{children}</div>
      <div className="contents print:hidden" onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
        else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") setOpen(false); // Search takes over
      }}>
        {(open || closing) && <button type="button" tabIndex={-1} aria-label="Close OS" onClick={() => setOpen(false)} className="os-veil fixed inset-0 z-[56] h-full w-full" data-closing={open ? undefined : ""} data-testid="oz-veil" />}
        {/* on a phone, OS also opens from More (Header.tsx), so nothing floats over the text */}
        {!hidden && !docked && <div ref={host} className={`oz-root fixed ${open || closing ? "z-[58]" : "z-[45]"}`} style={{ right: `calc(16px + ${off.x + room.x}px)`, bottom: `calc(var(--oz-rest, 16px) + ${off.y + room.y}px + env(safe-area-inset-bottom, 0px))` }} data-testid="oz" data-home={home ? "" : undefined}
          data-open={open ? "" : undefined} data-point={point ? "" : undefined} data-stepped-aside={avoid ? "" : undefined} data-aside-reason={aside || undefined} inert={avoid || undefined}
          onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}>
          {label && !open && !avoid && <p role="status" className="os-label glass text-small text-ink" data-left={onLeft ? "" : undefined} data-testid="oz-label">I'm OS. Ask me anything.</p>}
          <button type="button" aria-label={open ? "Talk to OS" : "Open OS, the guide"} aria-expanded={open} aria-controls={open ? "oz-panel" : undefined}
            aria-keyshortcuts={open ? undefined : "ArrowLeft ArrowRight ArrowUp ArrowDown"}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onClick={onClick} onKeyDown={onKeyDown}
            className={`oz-launch relative block touch-none select-none rounded-full outline-offset-2 [-webkit-tap-highlight-color:transparent] ${avoid ? "pointer-events-none translate-x-[calc(100%+24px)] opacity-0" : ""}`}>
            <Os state={open ? state : tour !== null ? "speaking" : point ? "proud" : "idle"} live={open || near || label || !!point} />
          </button>
        </div>}
        {tour !== null && !open && <Suspense fallback={null}><Tour key={tour.step} step={tour.step} r={tour.r} host={host} onStep={(step) => setTour({ ...tour, step })} onStop={donePointing} onFinish={finishTour} /></Suspense>}
        {shown && tour === null && !open && <Suspense fallback={null}><Point key={shown} id={shown} host={host} onDone={donePointing} /></Suspense>}
        {selects && !open && !hidden && <Suspense fallback={null}><AskLine onAsk={askLine} /></Suspense>}
        {(open || closing) && !docked && (
          <Suspense fallback={<p role="status" className="os-panel glass oz-panel fixed z-[57] px-6 pb-8 pt-24 text-center text-muted">Opening OS…</p>}>
            <GuidePanel host={host} closing={!open} />
          </Suspense>
        )}
      </div>
    </GuideCtx.Provider>
  );
}

/** Keep him fully on screen (offsets are measured from the bottom-right corner). */
function clamp(p: { x: number; y: number }) {
  if (typeof window === "undefined") return p;
  return { x: Math.max(0, Math.min(window.innerWidth - 100, p.x)), y: Math.max(0, Math.min(window.innerHeight - 110, p.y)) };
}

/** OS hides on the CV, where the paper sheet is the content. GitHub Pages serves it at /cv/, so a trailing slash
 *  must count too, or the browser disagrees with the prerendered page (React error #418). */
export function ozHiddenOn(pathname: string) {
  return pathname.replace(/\/+$/, "") === "/cv";
}
