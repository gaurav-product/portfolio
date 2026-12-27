import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router";
import { NAV, MORE_NAV, menuPlace } from "~/content/nav";
import { profile } from "~/content/profile";
import { cx } from "~/lib/cx";
import { bend } from "~/lib/glass";
import { asset } from "~/lib/meta";
import { track } from "~/lib/analytics";
import { play, setSound, soundOn } from "~/lib/sound";
import { reducedMotion } from "~/motion/scroll";
import { Icon } from "./Icon";
import { useSearch } from "./Search";
import { ThemeButton } from "./ThemeButton";

/** The name takes the weight of the text around it. */
export function Wordmark() {
  return <span className="font-display">Gaurav<span className="text-muted">.OS</span></span>;
}

/** "More" works from first paint. Until the header has hydrated, a click on the prerendered button only
 *  records the intent here; the header opens the panel the moment it mounts (progressive enhancement: the
 *  click is never lost on a slow phone or a busy CPU). Inlined in <head> by root.tsx. */
export const MENU_EARLY_SCRIPT = `document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-menu-open]");if(t&&!window.__gosMenuReady){window.__gosMenuPending=true;t.setAttribute("aria-expanded","true")}},true)`;


/** Logo, menu, light and dark, CV: the same four pieces of glass on every page. */
export function Header() {
  const { pathname } = useLocation();
  const [panel, setPanel] = useState<"closed" | "open" | "closing">("closed");
  const more = useRef<HTMLButtonElement>(null);
  const byKey = useRef(false); // opened with the keyboard: only then the first link shows a focus ring
  const top = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const place = menuPlace(pathname);

  const open = (e: React.MouseEvent) => { byKey.current = e.detail === 0; setPanel("open"); play("open"); };
  const close = useCallback(() => setPanel((p) => (p === "open" ? (reducedMotion() ? "closed" : "closing") : p)), []);
  useEffect(() => { if (panel !== "closing") return; const t = setTimeout(() => setPanel("closed"), 220); return () => clearTimeout(t); }, [panel]);
  // close on navigation, but not on first mount (that would cancel a tap made just as the page hydrated)
  const last = useRef(pathname);
  useEffect(() => { if (last.current !== pathname) { last.current = pathname; close(); } }, [pathname, close]);
  useEffect(() => {
    const w = window as unknown as { __gosMenuReady?: boolean; __gosMenuPending?: boolean };
    w.__gosMenuReady = true;
    if (w.__gosMenuPending) { w.__gosMenuPending = false; setPanel("open"); } // a tap made before hydration
  }, []);
  useEffect(() => {
    const stops = [nav.current!, ...top.current!.querySelectorAll<HTMLElement>(".glass")].map((el) => bend(el));
    return () => stops.forEach((s) => s());
  }, []);

  return (
    <>
      <header ref={top} className="site-top print:hidden">
        <Link to="/" aria-label={`${profile.brand} — home`} className="glass glass-squeeze glass-pill"><Wordmark /></Link>
        <div className="flex gap-2.5">
          <ThemeButton />
          <a href={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" onClick={() => track("cv_downloaded")} aria-label="Download CV" className="glass glass-squeeze glass-pill"><span>CV</span></a>
        </div>
      </header>
      <nav ref={nav} aria-label="Primary" className="site-nav glass print:hidden">
        <ul className="relative">
          <Drop place={place} />
          {NAV.map((n) => <li key={n.to}><NavLink to={n.to} className="nav-item">{n.label}</NavLink></li>)}
          <li>
            <button ref={more} type="button" data-menu-open data-here={place === NAV.length ? "" : undefined} onClick={open}
              aria-expanded={panel === "open"} aria-haspopup="dialog" className="nav-item">More</button>
          </li>
        </ul>
      </nav>
      {/* portalled to <body>, above Oz */}
      {panel !== "closed" && createPortal(<MorePanel closing={panel === "closing"} close={close} back={more} byKey={byKey.current} />, document.body)}
    </>
  );
}

/** The glass drop behind the page you are on. When the page changes it stretches towards the new place and settles. */
function Drop({ place }: { place: number | null }) {
  const ref = useRef<HTMLLIElement>(null);
  const from = useRef(place);
  useEffect(() => {
    const a = from.current; from.current = place;
    if (a === place || place === null || a === null || reducedMotion()) return;
    const at = (x: number, s = "") => `translateX(${x * 100}%) ${s}`;
    const wide = Math.abs(place - a) + 1, left = Math.min(a, place);
    ref.current?.animate([
      { transform: at(a, "scale(1, 1)"), transformOrigin: "0 50%" },
      { transform: at(left, `scale(${wide}, .86)`), transformOrigin: "0 50%", offset: 0.42 },
      { transform: at(place, "scale(1, 1)"), transformOrigin: "0 50%" },
    ], { duration: 560, easing: "cubic-bezier(.3, 1.2, .4, 1)" });
  }, [place]);
  return <li ref={ref} aria-hidden="true" role="presentation" className="nav-drop" style={{ "--at": place ?? 0, opacity: place === null ? 0 : 1 } as React.CSSProperties} />;
}

/** Soft click sounds, off by default (lib/sound.ts). Oz's voice has its own button. */
function SoundSwitch() {
  const [on, setOn] = useState(soundOn);
  return <button type="button" role="switch" aria-checked={on} onClick={() => { setSound(!on); setOn(!on); }} className="more-link more-switch" data-testid="sound-switch">Sound<i aria-hidden="true" /></button>;
}

/** The other pages, Search, Oz, Recruiter Mode and Sound. It grows out of the menu and shrinks back into it. */
function MorePanel({ closing, close, back, byKey }: { closing: boolean; byKey: boolean; close: () => void; back: React.RefObject<HTMLButtonElement | null> }) {
  const { openSearch } = useSearch();
  const box = useRef<HTMLDivElement>(null);
  const shut = () => { close(); play("close"); };
  useEffect(() => {
    const button = back.current;
    (byKey ? box.current?.querySelector<HTMLElement>("a,button") : box.current)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") shut();
      if (e.key !== "Tab" || !box.current) return;
      const f = box.current.querySelectorAll<HTMLElement>("a,button"), first = f[0], end = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey); document.body.style.overflow = "";
      if (!document.activeElement || document.activeElement === document.body) button?.focus({ preventScroll: true });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [close, back]);
  const flag = closing ? { "data-closing": "" } : {};
  // opens another layer in place of this one: that layer takes the focus
  const instead = (f: () => void) => () => { close(); back.current?.focus({ preventScroll: true }); f(); };
  return (
    <div className="fixed inset-0 z-[55] print:hidden">
      <button type="button" aria-label="Close menu" tabIndex={-1} className="more-scrim absolute inset-0 h-full w-full bg-[var(--scrim)]" onClick={shut} {...flag} />
      <div ref={box} id="nav-drawer" role="dialog" aria-modal="true" aria-label="Site menu" tabIndex={-1} onPointerMove={(e) => { e.currentTarget.dataset.moved = ""; }} className="more-panel glass outline-none" {...flag}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); /* also closes on the current page's link */ }}>
        <nav aria-label="More pages">
          <ul className="grid gap-x-2 gap-y-1">
            {MORE_NAV.map((n) => <li key={n.to}><NavLink to={n.to} end={n.to === "/"} className="more-link"><span className="weigh" data-name={n.label}>{n.label}</span></NavLink></li>)}
          </ul>
        </nav>
        <ul className="mt-2 grid gap-x-2 gap-y-1 border-t border-[var(--hair)] pt-2">
          <li><button type="button" onClick={instead(openSearch)} aria-keyshortcuts="Control+K /" className="more-link w-full"><Icon name="search" /><span className="weigh" data-name="Search">Search</span></button></li>
          <li><button type="button" onClick={instead(() => dispatchEvent(new Event("gos:open-oz")))} data-testid="oz-tab" className="more-link w-full"><Icon name="ask" /><span className="weigh" data-name="Ask Oz">Ask Oz</span></button></li>
          <li><Link to="/recruiter" onClick={() => track("recruiter_mode_opened")} className="more-link"><Icon name="recruiter" /><span className="weigh" data-name="Recruiter Mode">Recruiter Mode</span></Link></li>
          <li><button type="button" onClick={shut} className="more-link w-full"><Icon name="close" /><span className="weigh" data-name="Close menu">Close menu</span></button></li>
          <li className="col-span-full"><SoundSwitch /></li>
        </ul>
      </div>
    </div>
  );
}
