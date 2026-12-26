/** Glass. The look (blur, thin dark edge, bright line) is CSS: .glass in look.css, and it is complete on its own.
 *  Here is what CSS can't do: the light under the pointer, the edge that turns with the scroll, and in Chrome and
 *  Edge the real bending at the edge, an SVG displacement map drawn for each piece of glass. */
import { onScrollFrame, clamp01, reducedMotion } from "~/motion/scroll";

const NS = "http://www.w3.org/2000/svg";
const FLAT = "gos-flat-glass";
let defs: SVGSVGElement | null = null, count = 0;

const wantsPlain = () => matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more)").matches;
const flat = () => { try { return sessionStorage.getItem(FLAT) === "1"; } catch { return false; } };
const canBend = () => /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#x)") && !wantsPlain() && !flat();

/** Which way, and how much, each pixel of the glass pushes the light. Red is sideways, green is up and down. */
function map(w: number, h: number) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); if (!x) return null;
  const d = x.createImageData(w, h), r = Math.min(w, h) / 2, edge = 20, scale = 52;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const X = px + 0.5 - w / 2, Y = py + 0.5 - h / 2, qx = Math.abs(X) - (w / 2 - r), qy = Math.abs(Y) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy), depth = r - l - Math.min(Math.max(qx, qy), 0);
    let nx = l > 0 ? ox / l : qx > qy ? 1 : 0, ny = l > 0 ? oy / l : qx > qy ? 0 : 1;
    nx *= Math.sign(X); ny *= Math.sign(Y);
    const t = clamp01(1 - depth / edge), m = t * t * (3 - 2 * t);
    const dx = -nx * m * 0.95, dy = -ny * m * 0.95; // only at the edge
    const o = (py * w + px) * 4;
    d.data[o] = 128 + dx * 127; d.data[o + 1] = 128 + dy * 127; d.data[o + 2] = 128; d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return { url: c.toDataURL(), scale };
}

/** Bend the light at the edge of one element, redrawn when its size changes. The filter is in the page before the
 *  element points at it, so the bar never flashes. Returns a stop function; elsewhere it does nothing. */
export function bend(el: HTMLElement): () => void {
  if (!canBend()) return () => {};
  let g: SVGFilterElement | null = null, size = "", live = true;
  const draw = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!live || !w || !h || size === `${w}x${h}` || !canBend()) return;
    const m = map(w, h); if (!m) return;
    size = `${w}x${h}`;
    if (!defs) {
      defs = document.createElementNS(NS, "svg"); defs.setAttribute("aria-hidden", "true"); defs.setAttribute("width", "0"); defs.setAttribute("height", "0");
      defs.style.position = "absolute"; document.body.append(defs);
    }
    const id = `glass-${count++}`, f = document.createElementNS(NS, "filter");
    f.id = id;
    for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) f.setAttribute(k, String(v));
    f.innerHTML = `<feImage href="${m.url}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feDisplacementMap in="b" in2="m" scale="${m.scale}" xChannelSelector="R" yChannelSelector="G"/>`;
    defs.append(f);
    el.style.backdropFilter = `url(#${id}) saturate(1.8) brightness(1.03)`;
    g?.remove(); g = f;
  };
  const off = () => { el.style.backdropFilter = ""; g?.remove(); g = null; size = ""; };
  // drawn when the browser has a free moment: it is never part of the first paint
  const idle = "requestIdleCallback" in window ? requestIdleCallback(draw, { timeout: 1500 }) : setTimeout(draw, 300) as unknown as number;
  const ro = new ResizeObserver(() => { if (size) draw(); }); ro.observe(el);
  addEventListener(FLAT, off);
  return () => { live = false; (window.cancelIdleCallback ?? clearTimeout)(idle); ro.disconnect(); removeEventListener(FLAT, off); off(); };
}

/** The moving light on every piece of glass, and the guard: under 50 frames a second, the bending turns off. */
export function startGlassLight(): () => void {
  // written on the few pieces of glass, never on the whole page: that would make the browser re-check every element
  const pieces = [document.getElementsByClassName("glass"), document.getElementsByClassName("btn-glass")];
  let turn = 0;
  const stopTurn = reducedMotion() ? () => {} : onScrollFrame((y) => {
    const now = Math.round(y / 40) * 4; if (now === turn) return;
    turn = now;
    for (const list of pieces) for (const g of list) (g as HTMLElement).style.setProperty("--glass-turn", `${35 + now}deg`);
  });
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const g = (e.target as Element | null)?.closest?.<HTMLElement>(".glass"); if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty("--x", `${e.clientX - r.left}px`); g.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  addEventListener("pointermove", onMove, { passive: true });

  // measure real scrolling only: frames that follow each other while the page moves
  let last = 0, lastY = scrollY, total = 0, n = 0, raf = 0;
  const tick = (t: number) => {
    raf = 0;
    const moved = scrollY !== lastY; lastY = scrollY;
    if (last && t - last < 250) { total += t - last; n++; }
    last = t;
    if (n >= 90) {
      if (1000 / (total / n) < 50) { try { sessionStorage.setItem(FLAT, "1"); } catch { /* measured again next page */ } dispatchEvent(new Event(FLAT)); removeEventListener("scroll", onScroll); return; }
      total = 0; n = 0;
    }
    if (moved) raf = requestAnimationFrame(tick); else last = 0;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (canBend()) addEventListener("scroll", onScroll, { passive: true });
  return () => { stopTurn(); removeEventListener("pointermove", onMove); removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
}
