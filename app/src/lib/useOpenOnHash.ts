import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/** For a folded <details>: when the address points at an id inside it (on load, a router link or a plain
 *  in-page #link), open it and scroll the target into view. Returns the ref to put on the <details>. */
export function useOpenOnHash() {
  const ref = useRef<HTMLDetailsElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    const reveal = () => {
      const h = window.location.hash;
      const el = h ? document.getElementById(decodeURIComponent(h.slice(1))) : null;
      if (el && ref.current?.contains(el) && !ref.current.open) { ref.current.open = true; requestAnimationFrame(() => el.scrollIntoView()); }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [hash]);
  return ref;
}
