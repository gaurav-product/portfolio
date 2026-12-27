/** Light and dark. The first visit follows the device; after a press the choice is remembered on that device.
 *  The colours themselves live in app.css: this file only says which of the two sets is on. */
export type Theme = "light" | "dark";
const KEY = "gos-theme";
/** The base colour of each light: the browser bar and the paint before the stylesheet arrives. Same values as app.css. */
export const THEME_COLOR: Record<Theme, string> = { light: "#F5F7F4", dark: "#0F1211" };

/** Inlined in <head> before the stylesheet, so a dark page never flashes white. Also marks that scripts run (html.js). */
export const THEME_EARLY_SCRIPT = `(function(){var h=document.documentElement,t=null;try{t=localStorage.getItem("${KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";h.dataset.theme=t;h.classList.add("js");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"${THEME_COLOR.dark}":"${THEME_COLOR.light}")})()`;

const stored = (): Theme | null => { try { const t = localStorage.getItem(KEY); return t === "light" || t === "dark" ? t : null; } catch { return null; } };
const device = (): Theme => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
export const currentTheme = (): Theme => stored() ?? device();

export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
  dispatchEvent(new CustomEvent("gos:theme", { detail: t }));
}

/** Follow the device while the visitor has not chosen. Returns a stop function. */
export function followDevice(onChange: (t: Theme) => void) {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const on = () => { if (!stored()) { applyTheme(device()); onChange(device()); } };
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
}

/** Change and remember. The new light opens as a circle from the button; with reduced motion it changes at once. */
export function chooseTheme(t: Theme, from: Element) {
  try { localStorage.setItem(KEY, t); } catch { /* private mode: the choice lasts for this page */ }
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { applyTheme(t); return; }
  const html = document.documentElement, b = from.getBoundingClientRect();
  const x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.dataset.vt = "theme";
  const vt = document.startViewTransition(() => applyTheme(t));
  vt.ready.then(() => html.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  vt.finished.catch(() => {}).finally(() => { if (html.dataset.vt === "theme") delete html.dataset.vt; });
}
