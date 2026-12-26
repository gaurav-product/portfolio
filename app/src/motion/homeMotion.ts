/** Homepage motion (GSAP 3.13, already a dependency). One moment: the headline's second line rises in word by word.
 *  Rules: transform and opacity only; content is fully visible before this runs and if it fails;
 *  reduced motion runs nothing; no smooth scrolling, no scroll hijack, no loops. */
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export function initHomeMotion(root: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const ctx = gsap.context(() => {
    const line = root.querySelector<HTMLElement>("[data-split]");
    if (!line) return;
    const split = SplitText.create(line, { type: "words", mask: "words", aria: "none" }); // whole words read fine; aria-label is not allowed on a plain span
    gsap.from(split.words, { yPercent: 100, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.05,
      onComplete: () => split.revert() });
  }, root);
  return () => ctx.revert();
}
