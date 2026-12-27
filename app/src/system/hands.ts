/** The visitor's hands on the canvas: a sideways drag turns the planet, the pointer reads a light, a tap opens it.
 *  On a touch screen the first tap shows the name and the second one opens it. Up and down always scrolls the page
 *  (the canvas has `touch-action: pan-y`). */
export interface Hands {
  turn: (dx: number) => void;
  look: (x: number, y: number) => void;
  /** the light under this point, or -1 */
  find: (x: number, y: number, slack: number) => number;
  hot: () => number;
  point: (i: number) => void;
  open: (i: number) => void;
  touched: () => void;
}

const TAP = 8;

export function addHands(canvas: HTMLCanvasElement, h: Hands): () => void {
  let drag: { x: number; moved: number } | null = null;
  const find = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return h.find(e.clientX - r.left, e.clientY - r.top, e.pointerType === "mouse" ? 14 : 24);
  };
  const on: Partial<Record<keyof HTMLElementEventMap, (e: PointerEvent) => void>> = {
    pointerdown: (e) => { drag = { x: e.clientX, moved: 0 }; h.touched(); },
    pointermove: (e) => {
      const mouse = e.pointerType === "mouse";
      if (mouse) h.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      h.touched();
      if (!drag) { if (mouse) h.point(find(e)); return; }
      const dx = e.clientX - drag.x;
      drag.moved += Math.abs(dx); drag.x = e.clientX;
      h.turn(dx * 0.006);
    },
    pointerup: (e) => {
      const tap = drag && drag.moved < TAP;
      drag = null;
      if (!tap) return;
      const i = find(e);
      if (i >= 0 && (e.pointerType === "mouse" || i === h.hot())) h.open(i); else h.point(i);
    },
    pointercancel: () => { drag = null; h.point(-1); },
    pointerleave: (e) => { drag = null; if (e.pointerType === "mouse") h.point(-1); },
  };
  const list = Object.entries(on) as [string, EventListener][];
  list.forEach(([name, f]) => canvas.addEventListener(name, f));
  return () => list.forEach(([name, f]) => canvas.removeEventListener(name, f));
}
