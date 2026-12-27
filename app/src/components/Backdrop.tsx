import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { fieldFor, isLongRead } from "~/lib/field";
import { startGlassLight } from "~/lib/glass";
import { startSound } from "~/lib/sound";
import { onScrollFrame, reducedMotion } from "~/motion/scroll";

/** The soft colour field behind every page: three large blurred shapes that drift only as the visitor scrolls.
 *  When the page changes, the tints melt from one group to the next. */
export function Backdrop() {
  const { pathname } = useLocation();
  const field = useRef<HTMLDivElement>(null), fade = useRef<HTMLDivElement>(null), low = useRef<HTMLDivElement>(null);
  useEffect(() => startGlassLight(), []);
  useEffect(startSound, []);
  useEffect(() => {
    if (reducedMotion()) return;
    const sets = [field, fade, low].map((f) => [...f.current!.children] as HTMLElement[]);
    return onScrollFrame((y) => sets.forEach((set) => set.forEach((s, i) => { s.style.transform = `translate3d(${(Math.sin(y / 900 + i * 2) * 9).toFixed(2)}vmax, ${(Math.cos(y / 1100 + i) * 7).toFixed(2)}vmax, 0)`; })));
  }, []);
  const look = { "data-field": fieldFor(pathname), "data-quiet": isLongRead(pathname) ? "" : undefined };
  return (
    <>
      <div ref={field} aria-hidden="true" className="soft-field page-field print:hidden" {...look}><i /><i /><i /></div>
      {/* the same field once more, under the menu: page text fades into it (look.css, .top-fade). Only the first shape ever reaches the top */}
      <div aria-hidden="true" className="top-fade print:hidden"><div ref={fade} className="soft-field" {...look}><i /></div></div>
      {/* and on phones, where the menu is at the bottom, the same there */}
      <div aria-hidden="true" className="low-fade print:hidden"><div ref={low} className="soft-field" {...look}><i /><i /><i /></div></div>
    </>
  );
}
