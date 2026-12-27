import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode, type RefObject } from "react";
import { cx } from "~/lib/cx";
import { clamp01, onScrollFrame, reducedMotion } from "./scroll";

/* The shared effects. Each one starts from a finished page: the text and the pictures are in
 * the HTML, visible, and the effect only holds back what is still below the screen. Reduced motion: nothing moves. */

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Hold an element back until it comes into view, once. What is already on screen is left as it is. */
function useOnView(ref: RefObject<HTMLElement | null>, onView: (el: HTMLElement) => void, off = false) {
  const run = useRef(onView); run.current = onView;
  useBeforePaint(() => {
    const el = ref.current;
    if (!el || off || reducedMotion() || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
    el.dataset.wait = "";
    const show = () => { io.disconnect(); if ("wait" in el.dataset) { delete el.dataset.wait; run.current(el); } };
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting || x.boundingClientRect.top < 0)) show(); }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.wait; };
  }, [off]);
}

/** Words as they are shown. The last two stay together, so no title ends with one word alone on a line, and "I" stays
 *  with its verb. */
export function splitWords(text: string): string[] {
  const w = text.trim().replace(/(^| )I /g, "$1I\u00A0").split(/ +/);
  if (w.length > 3 && (w.at(-1)! + w.at(-2)!).length < 18) w.splice(-2, 2, `${w.at(-2)}\u00A0${w.at(-1)}`);
  return w;
}

/** Time between two words: 55 ms, or less in a long title, so the last word is in place after 1.2 s. */
export const wordGap = (words: number) => Math.min(55, Math.floor(400 / Math.max(1, words - 1)));

/** 1. Words rise: page titles and large section titles, once. `first` is the title at the top of a page: it is painted
 *  with the first paint and only settles into place. Screen readers get the whole title from the label. */
export function Rise({ children, as: H = "h2", first = false, id, className }: { children: string; as?: "h1" | "h2"; first?: boolean; id?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useOnView(ref, (el) => el.classList.add("go"), first);
  const words = splitWords(children);
  return (
    <H ref={ref} id={id} aria-label={children} className={cx("rise", first && "rise-first", className)} style={{ "--gap": `${wordGap(words.length)}ms` } as CSSProperties}>
      {words.map((w, i) => <span key={i} aria-hidden="true">{i > 0 && " "}<span className="wd" style={{ "--i": i } as CSSProperties}>{w}</span></span>)}
    </H>
  );
}

/** 2. Words fill: one key sentence on a main page, from grey to ink as the visitor scrolls. */
export function Fill({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const words = [...el.querySelectorAll<HTMLElement>(".wd")];
    return onScrollFrame((_, h) => {
      const b = el.getBoundingClientRect();
      if (b.top > h * 1.2 || b.bottom < -h) return;
      const p = clamp01((h * 0.86 - b.top) / (h * 0.42 + b.height * 0.6));
      words.forEach((w, i) => w.style.setProperty("--t", clamp01(p * (words.length + 5) - i).toFixed(2)));
    });
  }, []);
  return (
    <p className={cx("text-statement text-balance", className)}>
      <span className="sr-only">{children}</span>
      <span ref={ref} className="fill" aria-hidden="true">{splitWords(children).map((w, i) => <span key={i}>{i > 0 && " "}<span className="wd">{w}</span></span>)}</span>
    </p>
  );
}

/** 3. Marker: the green line draws under one phrase, the finding or the proof. One on a screen, once. */
export function Marker({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useOnView(ref, () => {});
  return <span ref={ref} className="hl">{children}</span>;
}

/** Cards arrive: from 46 px below, one after another, once. */
export function Arrive({ children, as = "div", order = 0, className, ...rest }: { children: ReactNode; as?: ElementType; order?: number; className?: string } & Record<`data-${string}`, string>) {
  const ref = useRef<HTMLElement>(null);
  useOnView(ref, (el) => el.classList.add("go"));
  const T = as as "div";
  return <T ref={ref as RefObject<HTMLDivElement>} className={cx("arrive", className)} style={{ "--d": order } as CSSProperties} {...rest}>{children}</T>;
}

/** 4. Names roll: the old name leaves at the top, the new one comes from below. Each name once, then it stops. The
 *  widest name keeps its place from the start. Screen readers get all the names in one sentence. */
export function Roll({ names }: { names: string[] }) {
  const [at, setAt] = useState(names.length - 1); // finished without scripts and with reduced motion
  useBeforePaint(() => { if (!reducedMotion()) setAt(0); }, []);
  useEffect(() => {
    if (at >= names.length - 1 || reducedMotion()) return;
    const t = setTimeout(() => setAt(at + 1), at ? 1700 : 2400); // the title has settled first
    return () => clearTimeout(t);
  }, [at, names.length]);
  return (
    <>
      <span className="sr-only">{names.slice(0, -1).join(", ")} and {names.at(-1)}</span>
      <span className="roll" aria-hidden="true" data-testid="roll">{names.map((n, i) => <span key={n} data-at={i < at ? "past" : i === at ? "now" : "next"}>{n}</span>)}</span>
    </>
  );
}

/** 5. Numbers count: for proven numbers only (put a proof mark beside it). Read aloud once, as the real number. */
export function Count({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useOnView(ref, (el) => {
    const t0 = performance.now();
    const step = (t: number) => { const k = clamp01((t - t0) / 1300); el.textContent = String(Math.round(to * (1 - (1 - k) ** 4))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  return <span className={className}><span className="sr-only">{to}</span><span ref={ref} aria-hidden="true" className="tabular-nums">{to}</span></span>;
}

/* 6. Weight (grey to bold ink) is only CSS: .weigh in look.css. */
