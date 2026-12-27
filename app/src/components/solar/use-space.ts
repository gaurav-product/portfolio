import { useEffect, type RefObject } from "react";
import { useNavigate } from "react-router";
import { reducedMotion } from "~/motion/scroll";
import { STOPS } from "~/content/stops";
import { canDraw } from "~/system/pace";
import type { Space } from "~/system/space";

const LAST = STOPS.length - 1;
/** Which keys move between stops. */
const KEYS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 };
/** Someone is writing, or something is open on top of the page: the keys belong to that. */
const BUSY = "input, textarea, select, [contenteditable='true'], [role='dialog'], [data-testid='oz-panel'], audio, video";

export const goToStop = (id: string, behavior: ScrollBehavior = reducedMotion() ? "instant" : "smooth") => {
  document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
};

/** Joins the page and the scene. The words come first; the 3D is fetched after they are on the screen, and only when the
 *  device draws 3D with a graphics processor and the visitor isn't saving data. Without it the still pictures stay. */
export function useSpace(root: RefObject<HTMLDivElement | null>) {
  const navigate = useNavigate();
  useEffect(() => {
    const el = root.current!, $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const canvas = $<HTMLCanvasElement>("canvas"), tip = $("[data-tip]"), names = $("[data-names]");
    const stops = [...el.querySelectorAll<HTMLElement>("section")], words = stops.map((s) => s.querySelector<HTMLElement>(".space-text")!);
    const dots = [...el.querySelectorAll<HTMLElement>("[data-dots] a")], tags = [...names.children] as HTMLElement[];
    const still = reducedMotion();
    let space: Space | null = null, gone = false, middles: number[] = [], half: number[] = [], wide = 0, bottom = 0, current = -1, raf = 0, fade = 0;
    const shown: string[] = [];

    const measure = () => {
      const top = scrollY;
      middles = stops.map((s) => { const b = s.getBoundingClientRect(); return b.top + top + b.height / 2; });
      bottom = el.getBoundingClientRect().bottom + top;
      half = tags.map((t) => t.offsetWidth / 2); wide = el.clientWidth;
    };
    /** 3.4: between stop 3 and stop 4. */
    const at = () => {
      const y = scrollY + innerHeight / 2, i = middles.findLastIndex((m) => y >= m);
      if (i < 0) return 0;
      return i >= LAST ? LAST : i + (y - middles[i]) / (middles[i + 1] - middles[i]);
    };
    /** Less motion: a short fade, and the camera is at the next stop. */
    const jump = (t: number) => {
      clearTimeout(fade); canvas.dataset.away = "";
      fade = window.setTimeout(() => { space?.go(t, true); delete canvas.dataset.away; }, 160);
    };
    const move = () => {
      raf = 0;
      const t = at(), n = Math.round(t), live = !!space;
      if (!still) space?.go(t);
      if (n !== current) {
        if (still && current >= 0) jump(n);
        current = n;
        dots.forEach((d, i) => (i === n ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
      }
      words.forEach((w, i) => {
        const o = live ? Math.max(0, 1 - Math.max(0, Math.abs(t - i) - 0.12) * 5.5) : 1;
        const next = o === 1 ? "" : o.toFixed(2);
        if (next === shown[i]) return; // most words are far away: leave them alone
        shown[i] = next; w.style.opacity = next; w.toggleAttribute("data-off", o < 0.3);
      });
      // the menu's soft fade is for text that passes under it; over space there is none
      el.toggleAttribute("data-past-top", bottom - scrollY < 120);
      el.toggleAttribute("data-past-low", bottom - scrollY < innerHeight - 104);
    };
    const soon = () => { if (!raf) raf = requestAnimationFrame(move); };
    const again = () => { measure(); soon(); };
    const onKey = (e: KeyboardEvent) => {
      const step = KEYS[e.key], on = e.target as HTMLElement | null;
      if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || on?.closest?.(BUSY) || document.querySelector("[role='dialog'][aria-modal='true']")) return;
      if (scrollY + innerHeight / 2 > bottom) return; // in the footer: a normal page again
      const next = stops[Math.round(at()) + step];
      if (!next) return;
      e.preventDefault(); goToStop(STOPS[Math.round(at()) + step].id);
    };
    const flat = () => { space?.dispose(); space = null; delete el.dataset.live; el.dataset.flat = ""; move(); };

    async function start() {
      const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      const force = new URLSearchParams(location.search).get("3d") === "on";
      if ((saver && !force) || !canDraw(force)) return flat();
      try {
        const [{ createSpace }, { studyLights }] = await Promise.all([import("~/system/space"), import("~/content/study-lights")]);
        if (gone) return;
        let first = true;
        space = createSpace(canvas, {
          studies: studyLights, still, force, onLost: flat,
          onPoint: (i) => { if (i >= 0) tip.textContent = `Day ${studyLights[i].day}. ${studyLights[i].name}`; tip.toggleAttribute("data-on", i >= 0); },
          onOpen: (i) => navigate(`/research/${studyLights[i].day}`),
          onFrame: (now) => {
            const o = Math.max(0, 1 - Math.min(now, LAST - now) * 4);
            if (o || names.style.opacity !== "0") { names.style.opacity = o ? o.toFixed(2) : "0"; names.toggleAttribute("data-off", o < 0.3); }
            if (o && space) tags.forEach((tag, i) => { const s = space!.spot(i, half[i]), x = Math.min(Math.max(s.x, half[i]), wide - half[i] - 22); tag.style.transform = `translate(${x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, 0)`; });
          },
        });
        (window as Window & { __space?: Space }).__space = space;
        space.go(still ? Math.round(at()) : at(), true);
        // the first pictures of the sun and the planets, then the scene takes the place of the still
        await space.ready;
        if (gone || !first || !space) return;
        first = false; el.dataset.live = ""; again();
      } catch (e) {
        if (gone) return;
        if (import.meta.env.DEV) console.warn(e);
        flat();
      }
    }

    measure(); move();
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    let wait = 0;
    const later = () => { wait = window.setTimeout(() => idle(() => { if (!gone) void start(); }), 60); };
    if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });
    const ro = new ResizeObserver(again); ro.observe(el);
    addEventListener("scroll", soon, { passive: true }); addEventListener("resize", again); addEventListener("keydown", onKey);
    return () => {
      gone = true; clearTimeout(wait); clearTimeout(fade); cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener("load", later); removeEventListener("scroll", soon); removeEventListener("resize", again); removeEventListener("keydown", onKey);
      space?.dispose(); space = null;
      delete (window as Window & { __space?: Space }).__space;
    };
  }, [root, navigate]);
}
