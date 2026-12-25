/** Homepage motion (GSAP 3.13, already a dependency; SplitText and Flip ship in the same package).
 *  Rules: transform and opacity only; content is fully visible before this runs and if it fails;
 *  reduced motion runs nothing; no smooth scrolling, no scroll hijack, no loops. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

/** Pointer light on featured visuals: moves a light with transform; desktop pointers only. */
function pointerLight(root: HTMLElement): () => void {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const onMove = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-pointer-light]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", `${e.clientX - r.left}px`);
    el.style.setProperty("--py", `${e.clientY - r.top}px`);
  };
  root.addEventListener("pointermove", onMove, { passive: true });
  return () => root.removeEventListener("pointermove", onMove);
}

/** Hero, once, under 2 s: the note unfolds, the highlighter marks the finding, then the note becomes a screen. */
function heroSequence(root: HTMLElement) {
  const note = root.querySelector<HTMLElement>("[data-hero-note]");
  const screen = root.querySelector<HTMLElement>("[data-hero-screen]");
  const marker = root.querySelector<HTMLElement>("[data-note-marker]");
  const text = root.querySelector<HTMLElement>("[data-note-text]");
  if (!note || !screen) return;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => { text?.classList.remove("hl-off"); gsap.set([note, marker], { clearProps: "clipPath" }); gsap.set(screen, { clearProps: "all" }); } });
  tl.from(note, { clipPath: "inset(0 0 100% 0)", y: -12, duration: 0.55 }, 0.1);           // 0.10 – 0.65 unfold
  if (marker && text) {
    text.classList.add("hl-off");
    tl.fromTo(marker, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.5, ease: "power2.inOut" }, 0.6); // 0.60 – 1.10 mark
  }
  tl.from(screen, { opacity: 0, y: 28, scale: 0.97, duration: 0.6 }, 1.0)                   // 1.00 – 1.60 screen arrives
    .to(note, { x: -10, y: 10, duration: 0.6, ease: "power2.out" }, 1.0);                   // the note settles beneath it
}

export function initHomeMotion(root: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const offLight = pointerLight(root);
  const ctx = gsap.context(() => {
    heroSequence(root);

    /* featured case files: the CSS stack (sticky) gets a recede as the next file slides over it, desktop only */
    gsap.matchMedia().add("(min-width: 1024px) and (min-height: 760px)", () => {
      const files = gsap.utils.toArray<HTMLElement>("[data-case-stack] > [data-case-file]", root);
      files.slice(0, -1).forEach((f, i) => {
        // the file's background stays opaque; only its contents dim, so nothing behind shows through
        const st = { trigger: files[i + 1], start: "top 85%", end: `top ${88 + (i + 1) * 14 + 40}px`, scrub: true };
        gsap.to(f, { scale: 0.96, transformOrigin: "50% 0%", ease: "none", scrollTrigger: st });
        gsap.to(f.children, { opacity: 0.12, ease: "none", scrollTrigger: { ...st } });
      });
    });

    /* hero: the headline's second line rises in word by word */
    const line = root.querySelector<HTMLElement>("[data-split]");
    if (line) {
      const split = SplitText.create(line, { type: "words", mask: "words", aria: "none" }) // whole words read fine; aria-label is not allowed on a plain span;
      gsap.from(split.words, { yPercent: 100, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.05,
        onComplete: () => split.revert() });
    }

    /* signature: research notes → themes → one-page PRD → product screen */
    const list = root.querySelector<HTMLElement>("[data-testid='research-to-product']");
    if (!list) return;
    const steps = gsap.utils.toArray<HTMLElement>("[data-step]", list);
    const mm = gsap.matchMedia();

    // wide screens with all four steps in one row: pinned once, scrubbed by the visitor's own scrolling
    // (no hijack: the page scrolls normally). Only transform, opacity and clip-path change.
    mm.add("(min-width: 1280px) and (min-height: 760px)", () => {
      const section = list.closest("section") ?? list;
      const notes = gsap.utils.toArray<HTMLElement>("[data-note]", list);
      const slots = gsap.utils.toArray<HTMLElement>("[data-slot]", list);
      const rows = gsap.utils.toArray<HTMLElement>("[data-prd-row]", list);
      const screen = list.querySelector<HTMLElement>("[data-screen]");
      // copies travel, so the notes column stays readable: the themes are visibly made of the notes
      const ghosts = notes.map((n) => {
        const g = n.cloneNode(true) as HTMLElement;
        g.removeAttribute("data-note"); g.setAttribute("aria-hidden", "true");
        Object.assign(g.style, { position: "absolute", left: `${n.offsetLeft}px`, top: `${n.offsetTop}px`, width: `${n.offsetWidth}px`, margin: "0", pointerEvents: "none", zIndex: "2", opacity: "0" });
        n.parentElement!.appendChild(g);
        return g;
      });
      // pin just under the 72 px header; if the section is taller than the space left, pin it higher so the
      // four steps' text stays on screen
      const start = () => {
        const over = list.getBoundingClientRect().bottom - section.getBoundingClientRect().top + 24 - (innerHeight - 72);
        return over > 0 ? `top ${Math.round(72 - over)}px` : "top 72px";
      };
      const tl = gsap.timeline({ scrollTrigger: { trigger: section, start, end: "+=1100", pin: section, scrub: 0.6, invalidateOnRefresh: true } });
      // all text stays readable from the start (owner, 25 Dec 2026): only borders and the screen picture animate
      const ink = getComputedStyle(list).getPropertyValue("--color-ink").trim() || "#080B09";
      const shot = screen?.querySelector<HTMLElement>("img, picture") ?? null;
      tl.set(steps[0], { borderColor: ink }).set(slots, { borderStyle: "dashed" });
      // 1 -> 2: each note's copy lifts off and lands on its theme slot (Flip.fit: transforms only), then fades
      ghosts.forEach((g, i) => {
        const slot = slots.find((s) => s.dataset.slot === notes[i].dataset.note);
        if (!slot) return;
        tl.set(g, { opacity: 1 }, i * 0.18)
          .add(Flip.fit(g, slot, { duration: 1, ease: "power2.inOut", scale: true }) as gsap.core.Tween, i * 0.18)
          .to(g, { opacity: 0, duration: 0.25 }, ">-0.15")
          .set(slot, { borderStyle: "solid", borderColor: ink }, "<");
      });
      tl.to(steps[1], { borderColor: ink, duration: 0.4 }, 0.3);
      // 2 -> 3: the PRD fills in, line by line
      tl.to(steps[2], { borderColor: ink, duration: 0.4 }, "+=0.2").from(rows, { x: -10, stagger: 0.12, duration: 0.4 }, "<");
      // 3 -> 4: the screen is revealed from the PRD's side
      tl.to(steps[3], { borderColor: ink, duration: 0.4 }, "+=0.2");
      if (shot) tl.fromTo(shot, { clipPath: "inset(0% 60% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power2.out" }, "<");
      return () => {
        tl.scrollTrigger?.kill(); tl.kill(); ghosts.forEach((g) => g.remove());
        gsap.set([...steps, ...slots, ...rows, ...(shot ? [shot] : [])], { clearProps: "opacity,transform,clipPath,borderColor,borderStyle" });
      };
    });

    // phones and tablets: shorter and unpinned, each step simply rises in once
    mm.add("not all and (min-width: 1280px) and (min-height: 760px)", () => {
      steps.forEach((s) => gsap.from(s, { y: 24, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: s, start: "top 88%", once: true } }));
    });
  }, root);
  return () => { offLight(); ctx.revert(); };
}
