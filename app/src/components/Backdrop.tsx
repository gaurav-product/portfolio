import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { fieldFor, isLongRead } from "~/lib/field";
import { startGlassLight } from "~/lib/glass";
import { onScrollFrame, reducedMotion } from "~/motion/scroll";

/** The soft colour field behind every page: three large blurred shapes that drift only as the visitor scrolls.
 *  When the page changes, the tints melt from one group to the next. */
export function Backdrop() {
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => startGlassLight(), []);
  useEffect(() => {
    if (reducedMotion()) return;
    const shapes = [...ref.current!.children] as HTMLElement[];
    return onScrollFrame((y) => shapes.forEach((s, i) => { s.style.transform = `translate3d(${(Math.sin(y / 900 + i * 2) * 9).toFixed(2)}vmax, ${(Math.cos(y / 1100 + i) * 7).toFixed(2)}vmax, 0)`; }));
  }, []);
  return <div ref={ref} aria-hidden="true" className="soft-field print:hidden" data-field={fieldFor(pathname)} data-quiet={isLongRead(pathname) ? "" : undefined}><i /><i /><i /></div>;
}
