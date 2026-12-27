import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useGuide } from "./GuideRoot";
import { Conversation } from "./Conversation";
import { PanelTop } from "./PanelTop";
import { cx } from "~/components/ui";

/**
 * The glass panel under OS. Loaded the first time he opens; the conversation is shared with the Ask page.
 * It tells the ball where to stand (the middle of its own top edge) and stays above a phone's keyboard.
 */
export default function GuidePanel({ host, closing }: { host: RefObject<HTMLElement | null>; closing: boolean }) {
  const { setOpen, state } = useGuide();
  const panel = useRef<HTMLDivElement>(null), tall = useRef(0);

  // while he listens or thinks the panel keeps its height, so the ball stays calmly on its edge
  const steady = state === "listening" || state === "thinking";
  useLayoutEffect(() => { panel.current!.style.minHeight = steady && tall.current ? `${tall.current}px` : ""; }, [steady]);

  useEffect(() => {
    const p = panel.current!, root = document.documentElement, vv = window.visualViewport;
    const place = () => {
      tall.current = p.offsetHeight;
      const h = host.current;
      if (!h) return;
      const b = h.getBoundingClientRect(), size = innerWidth <= 700 ? 116 : 138;
      h.style.setProperty("--bx", `${Math.round(p.offsetLeft + p.offsetWidth / 2 - (b.left + b.width / 2))}px`);
      h.style.setProperty("--by", `${Math.round(Math.max(size / 2 + 6, p.offsetTop) - (b.top + b.height / 2))}px`);
      h.style.setProperty("--bs", (size / b.width).toFixed(3));
    };
    // the on-screen keyboard covers the bottom of the page: the panel moves up by that much, and gets no higher than what is left
    const keys = () => {
      p.style.minHeight = "";
      if (vv) {
        root.style.setProperty("--keys", `${Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop))}px`);
        root.style.setProperty("--seen", `${Math.round(vv.height)}px`);
      }
      place();
    };
    keys();
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    size?.observe(p);
    addEventListener("resize", keys); vv?.addEventListener("resize", keys); vv?.addEventListener("scroll", keys);
    return () => {
      size?.disconnect(); removeEventListener("resize", keys); vv?.removeEventListener("resize", keys); vv?.removeEventListener("scroll", keys);
      root.style.removeProperty("--keys"); root.style.removeProperty("--seen");
    };
  }, [host]);

  // a phone keyboard must not jump up uninvited: there the panel itself takes the focus
  const typing = innerWidth > 700;
  useEffect(() => { if (!typing) panel.current?.focus({ preventScroll: true }); }, [typing]);

  return (
    <div ref={panel} id="oz-panel" role="dialog" aria-modal="true" aria-label="OS, the guide to Gaurav's work" tabIndex={-1} inert={closing || undefined} data-closing={closing ? "" : undefined}
      className={cx("os-panel glass oz-panel fixed z-[57] flex flex-col outline-none")} data-testid="oz-panel">
      <PanelTop onClose={() => setOpen(false)} />
      <Conversation variant="panel" autoFocus={typing} />
    </div>
  );
}
