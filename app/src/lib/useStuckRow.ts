import { useEffect, type RefObject } from "react";
import { onScrollFrame } from "~/motion/scroll";

/** While a page's own row is held under the menu, the soft fade at the top reaches below that row (look.css), so page
 *  text never shows around it. */
export function useStuckRow(row: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = document.documentElement;
    const stop = onScrollFrame(() => { const el = row.current; page.toggleAttribute("data-row-stuck", !!el && Math.abs(el.getBoundingClientRect().top - 80) < 1.5); });
    return () => { stop(); page.removeAttribute("data-row-stuck"); };
  }, [row]);
}
