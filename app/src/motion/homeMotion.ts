/** Homepage motion (GSAP 3.13, already a dependency; SplitText and Flip ship in the same package).
 *  Rules: transform and opacity only; content is fully visible before this runs and if it fails;
 *  reduced motion runs nothing; no smooth scrolling, no scroll hijack, no loops. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

export function initHomeMotion(root: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const ctx = gsap.context(() => {
    /* hero: the headline's second line rises in word by word */
    const line = root.querySelector<HTMLElement>("[data-split]");
    if (line) {
      const split = SplitText.create(line, { type: "words", mask: "words" });
      gsap.from(split.words, { yPercent: 100, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.05,
        onComplete: () => split.revert() });
    }

    /* signature: research notes → themes → one-page PRD → product screen */
    const list = root.querySelector<HTMLElement>("[data-testid='research-to-product']");
    if (!list) return;
    const steps = gsap.utils.toArray<HTMLElement>("[data-step]", list);
    const mm = gsap.matchMedia();

    // wide screens: pinned once, scrubbed by the visitor's own scrolling (no hijack: the page scrolls normally)
    mm.add("(min-width: 1024px)", () => {
      const notes = gsap.utils.toArray<HTMLElement>("[data-step='note'] [data-flip='item']", list);
      const chips = gsap.utils.toArray<HTMLElement>("[data-step='theme'] [data-flip='item']", list);
      const section = list.closest("section") ?? list;
      // pinned just under the 72 px sticky header, so the section title stays in view
      const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: "top 72px", end: "+=1000", pin: section, scrub: 0.6 } });
      tl.set(steps.slice(1), { opacity: 0.25 });
      // 1 → 2: each interview note travels onto a theme slot (Flip.fit moves it with transforms only)
      notes.forEach((n, i) => { const c = chips[i]; if (c) tl.add(Flip.fit(n, c, { duration: 1, ease: "power2.inOut", scale: true }) as gsap.core.Tween, i * 0.15); });
      // the notes stay where they landed: the themes are now visibly made of them
      tl.to(steps[1], { opacity: 1, duration: 0.4 }, ">-0.3");
      // 2 → 3 → 4: the PRD, then the screen
      tl.to(steps[2], { opacity: 1, duration: 0.6 }, "+=0.2").from(steps[2].querySelectorAll("span span"), { opacity: 0, x: -8, stagger: 0.05, duration: 0.4 }, "<");
      tl.to(steps[3], { opacity: 1, duration: 0.6 }, "+=0.2").from(steps[3].querySelector("figure"), { y: 24, opacity: 0, duration: 0.6 }, "<");
      return () => { tl.scrollTrigger?.kill(); tl.kill(); gsap.set([...notes, ...steps], { clearProps: "all" }); };
    });

    // phones and tablets: shorter and unpinned, each step simply rises in once
    mm.add("(max-width: 1023px)", () => {
      steps.forEach((s) => gsap.from(s, { y: 24, opacity: 0, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: s, start: "top 88%", once: true } }));
    });
  }, root);
  return () => ctx.revert();
}
