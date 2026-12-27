import { useRef, type FocusEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { AI_FIELD } from "~/content/ai-page";
import { cx } from "~/lib/cx";
import { currentTheme } from "~/lib/theme";
import { Rise, useBeforePaint } from "~/motion/effects";
import { ByLight } from "../PaperScene";
import { onScrollNear, part, reducedMotion } from "~/motion/scroll";
import type { Field, Quiet } from "./field";

/** "1": this device could not draw the scene well, remembered until the tab closes. "0": draw it however slow it is (tests). */
const SLOW = "gos-ai-pictures";
const remembered = () => { try { return sessionStorage.getItem(SLOW); } catch { return null; } };
/** Where each step's words come and go. Between the last two the camera starts to leave, for a short moment. */
const STEPS = [[0, 0.26], [0.26, 0.55], [0.59, 1]] as const;
/** The field makes room before new words come, and closes only after the old words have gone (look.css: .16 s each). */
const ROOM = { open: 140, wait: 200, close: 320 };
const stepAt = (p: number, moving: boolean) => (p < STEPS[0][1] ? 0 : p < STEPS[1][1] ? 1 : p >= STEPS[2][0] || !moving ? 2 : -1);

/** Who gets the still pictures: no WebGL, very little memory, data saving, or a screen too low for the pinned scene. */
function weak(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (remembered() === "1" || matchMedia("(max-height: 34.99em)").matches) return true;
  if ((n.deviceMemory ?? 8) <= 2 || (n.hardwareConcurrency || 8) <= 2 || n.connection?.saveData) return true;
  const probe = document.createElement("canvas").getContext("webgl2");
  probe?.getExtension("WEBGL_lose_context")?.loseContext();
  return !probe;
}

function Picture({ step }: { step: number }) {
  return (
    <div className="vast-picture" aria-hidden="true">
      <ByLight src={(t) => `/scenes/ai-field-${step + 1}-${t}.webp`} width={900} height={675} />
    </div>
  );
}

function Step({ i, title, children }: { i: number; title: ReactNode; children: ReactNode }) {
  return <div className={cx("vast-step", i === 2 && "vast-last")} data-step={i}><div className="vast-words">{title}{children}</div><Picture step={i} /></div>;
}

/** "AI is a vast field": three steps moved only by the visitor's scroll. The words are normal text in the page. With
 *  reduced motion, without scripts or on a weak device the three texts stand one under the other, each with a picture. */
export function AiField() {
  const stage = useRef<HTMLElement>(null);

  useBeforePaint(() => {
    const root = stage.current!, pin = root.querySelector<HTMLElement>(".vast-pin")!, steps = [...root.querySelectorAll<HTMLElement>(".vast-step")];
    if (reducedMotion() || weak()) { root.dataset.still = ""; return; }
    let field: Field | null = null, canvas: HTMLCanvasElement | null = null, asked = false, gone = false, shown = -2, drawn = -1, seen = 0, before = 0, moving = 0, open = -1;
    const quiet: Quiet[] = steps.map(() => ({ x: 0, y: 0, w: 0, h: 0, on: 0 })), left = steps.map(() => 0);
    const times: number[] = [];

    const measure = () => {
      const o = pin.getBoundingClientRect();
      steps.forEach((s, i) => { const b = s.querySelector(".vast-words")!.getBoundingClientRect(); Object.assign(quiet[i], { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height }); });
      field?.size();
    };
    /** The still pictures are needed after all: no scene, or too slow a one. */
    const stop = () => { root.dataset.pictures = "all"; field?.dispose(); field = null; canvas?.remove(); canvas = null; delete root.dataset.live; };
    /** Under 45 pictures a second: the still pictures take over, here and for the rest of the visit. A picture's time is
     *  from its drawing to the next chance to draw, so slow scrolling is not taken for a slow device. */
    const time = (start: number) => requestAnimationFrame(() => {
      if (++seen < 6 || !field || remembered() === "0") return; // the first pictures prepare the scene
      times.push(performance.now() - start);
      if (times.length < 40 || times.splice(0).sort((a, b) => a - b)[20] <= 1000 / 45) return;
      try { sessionStorage.setItem(SLOW, "1"); } catch { /* private mode */ }
      stop(); frame();
    });
    /** Move each step's calm area towards open or closed. True while one of them is still moving. */
    const makeRoom = (step: number) => {
      const t = performance.now(), dt = Math.min(50, t - before); before = t;
      if (step !== open) { if (open >= 0) left[open] = t; open = step; }
      quiet.forEach((q, i) => {
        if (i === step) q.on = Math.min(1, q.on + dt / ROOM.open); else if (t - left[i] > ROOM.wait) q.on = Math.max(0, q.on - dt / ROOM.close);
      });
      return quiet.some((q, i) => q.on !== (i === step ? 1 : 0));
    };
    const load = async () => {
      asked = true; root.dataset.pictures = "first"; // something to look at while the scene loads
      try {
        const { createField } = await import("./field");
        if (gone) return;
        canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        canvas.addEventListener("webglcontextlost", stop);
        pin.prepend(canvas);
        field = createField(canvas);
        field.theme(currentTheme() === "dark");
        root.dataset.live = ""; // first: the words stand elsewhere without the pictures
        measure(); drawn = -1; frame();
      } catch { stop(); } // the pictures are already there
    };
    const frame = () => {
      const start = performance.now();
      const b = root.getBoundingClientRect(), p = part(-b.top, 0, b.height - innerHeight), step = stepAt(p, !!field);
      if (!asked && (scrollY > 0 || b.top < innerHeight)) load(); // never before the first scroll, unless it is on screen
      if (step !== shown) { shown = step; steps.forEach((s, i) => s.toggleAttribute("data-on", i === step)); if (step === 2) root.dataset.calm = ""; }
      if (!field || b.top > innerHeight || b.bottom < 0) return;
      const more = makeRoom(step);
      if (p === drawn && !more && !moving) return;
      cancelAnimationFrame(moving); moving = more ? requestAnimationFrame(frame) : 0;
      drawn = p;
      field.draw(p, quiet);
      time(start);
    };
    const theme = (e: Event) => field?.theme((e as CustomEvent<string>).detail === "dark");
    addEventListener("gos:theme", theme); addEventListener("resize", measure);
    const off = onScrollNear(root, frame);
    return () => { gone = true; cancelAnimationFrame(moving); off(); removeEventListener("gos:theme", theme); removeEventListener("resize", measure); canvas?.removeEventListener("webglcontextlost", stop); stop(); };
  }, []);

  // the keyboard reaches a link in another step: go to that step
  const goTo = ({ target }: FocusEvent) => {
    const root = stage.current!, step = target.closest<HTMLElement>(".vast-step");
    if (root.hasAttribute("data-still") || reducedMotion() || !step || step.hasAttribute("data-on")) return;
    const [from, to] = STEPS[Number(step.dataset.step)], top = root.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + (root.offsetHeight - innerHeight) * (from + (to - from) / 2));
  };

  const { show, learning, vast } = AI_FIELD;
  return (
    <section ref={stage} className="vast" aria-label={vast.name} onFocus={goTo} data-proof-skip data-testid="ai-field">
      <div className="vast-pin">
        <Step i={0} title={<h2 className="text-section">{show.title}</h2>}>
          <p className="mt-4 text-lead text-muted">{show.text}</p>
          <ul className="mt-6 grid sm:gap-2">
            {show.lines.map((l) => <li key={l.to}><Link to={l.to} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{l.text}</Link></li>)}
          </ul>
        </Step>
        <Step i={1} title={<h2 className="text-section">{learning.title}</h2>}>
          <p className="mt-4 text-lead text-muted">{learning.text}</p>
          <p className="mt-6"><Link to={learning.to} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{learning.link}</Link></p>
        </Step>
        <Step i={2} title={<Rise held className="text-section">{vast.title}</Rise>}>
          <p className="mt-4 text-lead"><span className="light-pass">{vast.light}</span> {vast.text}</p>
          <p className="vast-small mt-4 text-small text-muted">{vast.small}</p>
        </Step>
      </div>
    </section>
  );
}
