/** A solid button that slides under the header's soft fade turns into a dark smudge. On phones it fades out whole, just
 *  before it gets there (look.css). One observer for every main button; it does no work while nothing crosses the line. */
const LINE = 104; // the height of the fade (.top-fade)
let io: IntersectionObserver | null = null;

export function underHeader(el: Element | null) {
  if (!el || typeof IntersectionObserver === "undefined") return;
  io ??= new IntersectionObserver((list) => list.forEach((e) => {
    e.target.toggleAttribute("data-under", !!e.rootBounds && e.boundingClientRect.top < e.rootBounds.top - 0.5);
  }), { rootMargin: `-${LINE}px 0px 0px 0px`, threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] });
  const watch = io; watch.observe(el);
  return () => watch.unobserve(el);
}
