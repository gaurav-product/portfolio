/** One scroll loop for the whole site: work runs once per frame, only after a scroll or a resize. Nothing moves when
 *  nobody scrolls. Each function gets the scroll position and the height of the window. */
type Frame = (y: number, h: number) => void;
const frames = new Set<Frame>();
let raf = 0;
const run = () => { raf = 0; const y = scrollY, h = innerHeight; frames.forEach((f) => f(y, h)); };
const ask = () => { if (!raf) raf = requestAnimationFrame(run); };

export function onScrollFrame(f: Frame): () => void {
  if (!frames.size) { addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); }
  frames.add(f); ask();
  return () => {
    frames.delete(f);
    if (!frames.size) { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); raf = 0; }
  };
}

/** The same, but only while this element is on or near the screen. Far away it measures nothing and costs nothing. */
export function onScrollNear(el: Element, f: Frame): () => void {
  let near = false;
  const stop = onScrollFrame((y, h) => { if (near) f(y, h); });
  const io = new IntersectionObserver((list) => { near = list.at(-1)!.isIntersecting; if (near) ask(); }, { rootMargin: "60% 0px" });
  io.observe(el);
  return () => { io.disconnect(); stop(); };
}

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** How far p is through the part from a to b, from 0 to 1. */
export const part = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
