import { useEffect } from "react";
import { useNavigate } from "react-router";
import "./transitions.css";

/**
 * Cinematic page transitions through the browser's View Transitions API, via
 * React Router's own `viewTransition` navigation — no new library, no app
 * remount, and the router keeps full control of history and data.
 *
 * One capture-phase click listener upgrades ordinary internal link clicks.
 * Everything else is left exactly as the browser and the router would do it:
 *  - browsers without document.startViewTransition (e.g. Firefox), and reduced
 *    motion → normal instant navigation;
 *  - modified clicks (new tab/window), non-primary buttons, target/download,
 *    external, same-page hash links, files, data-no-transition;
 *  - Back/Forward (popstate) and direct URLs are never intercepted.
 * A new click while a transition runs simply starts a new navigation; the
 * browser skips the unfinished transition, so nothing can get stuck.
 * Opening a project from its card: the card's picture grows into the page's header.
 * The `data-vt` flag that selects the animation is removed when the browser's
 * own transition finishes (ViewTransition.finished), with a 5 s safety
 * fallback — never on a fixed timer, which a slow device could outlast.
 */
const BASE = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
const FILE = /\.(pdf|png|jpe?g|webp|avif|svg|mp4|webm|csv|zip|json|txt|xml)$/i;

export function Transitions() {
  const navigate = useNavigate();

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.vtReady = ""; // the app is live and internal links now animate (browser tests wait for this)
    const SAFETY_MS = 5000;
    let clear: ReturnType<typeof setTimeout> | undefined;
    let pending = 0; // id of the click whose transition has not started yet
    let latest = 0;  // id of the newest click; an older transition never clears a newer flag
    let grown: HTMLElement | null = null; // the card picture that grows into a project page's header
    const still = () => { if (grown) grown.style.viewTransitionName = ""; grown = null; delete html.dataset.grow; };
    const finish = (id: number) => { if (id === latest) { delete html.dataset.vt; still(); clearTimeout(clear); } };

    // React Router starts the transition through document.startViewTransition: observe it to learn
    // when the browser's real transition (including our CSS animation) has finished or was skipped.
    const doc = document as Document & { startViewTransition?: Document["startViewTransition"] };
    const original = doc.startViewTransition;
    let running: ViewTransition | null = null;
    let drawn = false; // the new page is in place; until then only the header and the menu are the same on both pages
    if (original) {
      doc.startViewTransition = function (this: Document, ...args: Parameters<Document["startViewTransition"]>) {
        const t = original.apply(this, args); // arguments passed through untouched (callback or options)
        // a quick second navigation (Back straight after a link) skips this transition, and `ready` then
        // rejects with "Transition was skipped": expected, so it must not surface as an unhandled error
        t.ready.catch(() => {});
        running = t; drawn = false;
        t.updateCallbackDone.then(() => { if (running === t) drawn = true; }).catch(() => {});
        t.finished.finally(() => { if (running === t) running = null; }).catch(() => {});
        if (pending) { const id = pending; pending = 0; t.finished.finally(() => finish(id)).catch(() => {}); }
        return t;
      } as Document["startViewTransition"];
    }
    /** While a movement plays, the browser covers the page with a picture and a tap lands on <html>. So the tap
     *  ends the movement, and then reaches the link or button under the finger. */
    const passOn = (e: MouseEvent, moving: ViewTransition) => {
      const { clientX, clientY } = e, known = drawn;
      e.preventDefault(); e.stopPropagation();
      moving.skipTransition();
      moving.finished.catch(() => {}).then(() => {
        const under = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("a[href], button");
        if (under && (known || under.closest(".site-top, .site-nav"))) under.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX, clientY, view: window }));
      });
    };
    const onClick = (e: MouseEvent) => {
      if (running && e.isTrusted && e.button === 0 && e.target === html) return passOn(e, running);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || a.hasAttribute("data-no-transition") || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || FILE.test(url.pathname)) return;
      let path = url.pathname;
      if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length) || "/";
      const here = location.pathname.replace(BASE, "") || "/";
      if (path === here && url.search === location.search) return; // same page (incl. #hash): let the browser scroll
      e.preventDefault(); // the Link's own handler sees this and stands down; its onClick (analytics) has still run
      html.dataset.vt = "page";
      still();
      const shot = /^\/projects\/./.test(path) && a.closest("li")?.querySelector<HTMLElement>("[data-shot]");
      if (shot) { grown = shot; shot.style.viewTransitionName = "shot"; html.dataset.grow = ""; }
      html.style.setProperty("--vt-x", `${e.clientX}px`);
      html.style.setProperty("--vt-y", `${e.clientY}px`);
      const id = ++latest; pending = id;
      clearTimeout(clear);
      clear = setTimeout(() => finish(id), SAFETY_MS); // safety net if no transition ever starts
      navigate(path + url.search + url.hash, { viewTransition: true });
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true); clearTimeout(clear);
      if (original) doc.startViewTransition = original;
    };
  }, [navigate]);
  return null;
}
