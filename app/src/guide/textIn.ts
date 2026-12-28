/** What lies under a place on the screen: OS must never stand on something to read or press. */
export interface Area { left: number; right: number; top: number; bottom: number }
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
      if (el.closest("[data-oz-ok]")) continue; // only a sky: nothing to read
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
