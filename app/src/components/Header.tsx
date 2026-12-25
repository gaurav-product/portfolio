import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router";
import { NAV, PRIMARY_NAV, EXPLORE_3D, MORE_NAV, TRY_NAV } from "~/content/nav";
import { profile } from "~/content/profile";
import { Icon } from "./Icon";
import { cx } from "./ui";
import { useSearch } from "./Search";
import { asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={cx("font-display text-xl font-bold tracking-tight", className)}>Gaurav<span className="text-muted">.OS</span></span>;
}

/** "Open menu" works from first paint. Until the header has hydrated, a click on the prerendered button only
 *  records the intent here; the header opens the drawer the moment it mounts (progressive enhancement: the
 *  click is never lost on a slow phone or a busy CPU). Inlined in <head> by root.tsx. */
export const MENU_EARLY_SCRIPT = `document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-menu-open]");if(t&&!window.__gosMenuReady){window.__gosMenuPending=true;t.setAttribute("aria-expanded","true")}},true)`;

export function Header() {
  const [open, setOpen] = useState(false);
  const { openSearch } = useSearch();
  const loc = useLocation();
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // close on navigation, but not on first mount (that would cancel a tap made just as the page hydrated)
  const lastPath = useRef(loc.pathname);
  useEffect(() => { if (lastPath.current !== loc.pathname) { lastPath.current = loc.pathname; setOpen(false); } }, [loc.pathname]);
  useEffect(() => {
    const w = window as unknown as { __gosMenuReady?: boolean; __gosMenuPending?: boolean };
    w.__gosMenuReady = true;
    if (w.__gosMenuPending) { w.__gosMenuPending = false; setOpen(true); } // a tap made before hydration
  }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && drawerRef.current) {
        const f = drawerRef.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; (prev ?? menuBtn.current)?.focus(); };
  }, [open]);

  const navCls = ({ isActive }: { isActive: boolean }) =>
    cx("relative whitespace-nowrap px-3 py-2 text-sm transition-colors", isActive ? "text-ink after:absolute after:inset-x-3 after:-bottom-[21px] after:h-px after:bg-green" : "text-muted hover:text-ink");

  return (
    <header className="sticky top-0 z-40 border-b border-line-soft/80 bg-bg/80 backdrop-blur-xl print:hidden">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-4 px-5 sm:px-6 lg:px-10">
        <Link to="/" aria-label={`${profile.brand} — home`} className="shrink-0"><Wordmark /></Link>
        <nav aria-label="Primary" className="ml-6 hidden lg:flex items-center">
          {PRIMARY_NAV.map((n) => <NavLink key={n.to} to={n.to} className={navCls}>{n.label}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2">
          <Link to={EXPLORE_3D.to} onClick={() => track("cta_click", { cta: "explore_3d", from: "header" })} aria-label={EXPLORE_3D.label} title={EXPLORE_3D.label}
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-raise hover:text-ink max-[359px]:hidden"><Icon name="explore" /></Link>
          <button type="button" onClick={openSearch} aria-label="Search the portfolio" aria-keyshortcuts="Control+K /" title="Search (Ctrl K)"
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-raise hover:text-ink"><Icon name="search" /></button>
          <Link to="/recruiter" data-magnetic onClick={() => track("recruiter_mode_opened")} aria-label="Recruiter Mode" title="Recruiter Mode"
            className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm text-muted transition-colors hover:bg-raise hover:text-ink"><Icon name="recruiter" /><span className="hidden xl:inline whitespace-nowrap">Recruiter Mode</span></Link>
          <a href={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" data-magnetic onClick={() => track("cv_downloaded")} className="hidden md:inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-bg transition-colors hover:bg-white"><Icon name="download" size={16} />CV</a>
          <button type="button" onClick={() => dispatchEvent(new Event("gos:open-oz"))} aria-label="Open Oz, the Gaurav.OS AI Guide" data-testid="oz-tab"
            className="inline-flex h-10 items-center rounded-lg px-2.5 text-sm font-bold text-muted transition-colors hover:bg-raise hover:text-ink sm:hidden">Oz</button>
          <button ref={menuBtn} type="button" data-menu-open onClick={() => setOpen(true)} aria-expanded={open} aria-controls="nav-drawer" aria-label="Open menu" title="Menu"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-ink transition-colors hover:bg-raise"><Icon name="menu" /></button>
        </div>
      </div>
      {/* portalled to <body>: inside the sticky, backdrop-blurred header the drawer was trapped in the header's
          stacking context (z-40), so Oz (z-45) floated over the open menu */}
      {open && createPortal(
        <div className="fixed inset-0 z-[55]">
          <button type="button" aria-label="Close menu" tabIndex={-1} className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div ref={drawerRef} id="nav-drawer" role="dialog" aria-modal="true" aria-label="Site menu"
            onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); /* also closes on the current page's link */ }}
            className="absolute right-0 top-0 flex h-dvh w-[min(360px,88vw)] flex-col overflow-y-auto border-l border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <Wordmark />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex size-10 items-center justify-center rounded-lg border border-line hover:bg-raise"><Icon name="close" /></button>
            </div>
            <nav aria-label="Mobile">
              <ul className="grid gap-1">
                <li><NavLink to="/" end className={({ isActive }) => cx("flex min-h-12 items-center rounded-lg px-3 text-base", isActive ? "bg-raise text-ink" : "text-ink hover:bg-raise")}>Home</NavLink></li>
                <li><NavLink to={TRY_NAV.to} className={({ isActive }) => cx("flex min-h-12 items-center rounded-lg px-3 text-base", isActive ? "bg-raise text-ink" : "text-ink hover:bg-raise")}>{TRY_NAV.label}</NavLink></li>
                {NAV.map((n) => (
                  <li key={n.to}><NavLink to={n.to} className={({ isActive }) => cx("flex min-h-12 items-center rounded-lg px-3 text-base", isActive ? "bg-raise text-ink" : "text-ink hover:bg-raise")}>{n.label}</NavLink></li>
                ))}
              </ul>
            </nav>
            <div className="mt-6 grid gap-1 border-t border-line pt-5">
              <Link to="/recruiter" className="flex min-h-12 items-center gap-3 rounded-lg px-3 hover:bg-raise"><Icon name="recruiter" />Recruiter Mode</Link>
              <Link to={EXPLORE_3D.to} className="flex min-h-12 items-center gap-3 rounded-lg px-3 hover:bg-raise"><Icon name="explore" />{EXPLORE_3D.label}</Link>
            </div>
            <div className="mt-4 border-t border-line pt-4">
              <p className="label px-3 pb-2">More</p>
              <ul className="grid gap-1">
                {MORE_NAV.map((n) => <li key={n.to}><Link to={n.to} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:bg-raise hover:text-ink">{n.label}</Link></li>)}
              </ul>
            </div>
            <div className="mt-4">
              <a href={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-green font-semibold text-green-ink"><Icon name="download" />Download CV</a>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
