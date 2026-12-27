import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";
import { cardColor } from "~/content/project-color";
import { clamp01, onScrollNear, reducedMotion } from "~/motion/scroll";
import { WorkPicture } from "./WorkPicture";

const HEAD = 96, FOOT = 100; // the header, and on phones the menu at the bottom

/** Large product cards that stack over each other as you scroll, only when every whole card fits on the screen: a card
 *  that is taller would be covered before its picture was seen. Otherwise they simply follow each other. */
export function CardStack({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  // a later card can lie over a link that gets the keyboard focus: bring its own card back
  const uncover = ({ target }: FocusEvent) => requestAnimationFrame(() => { // after the browser's own scroll to the link
    const card = target.closest<HTMLElement>(".stack-card"), b = target.getBoundingClientRect();
    if (!card || card.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) return;
    let y = list.current!.getBoundingClientRect().top + scrollY;
    for (let c = card.previousElementSibling as HTMLElement | null; c; c = c.previousElementSibling as HTMLElement | null) y += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom);
    scrollTo(0, y - 100);
  });
  useEffect(() => {
    if (reducedMotion()) return;
    const cards = [...list.current!.children] as HTMLElement[], shots = cards.map((c) => c.querySelector<HTMLElement>(".stack-shot img"));
    const ul = list.current!, stacks = () => ul.hasAttribute("data-stack");
    const fit = () => {
      ul.toggleAttribute("data-stack", Math.max(...cards.map((c) => c.offsetHeight)) <= innerHeight - HEAD - (innerWidth <= 820 ? FOOT : 24));
      if (!stacks()) cards.forEach((c, i) => { c.style.scale = ""; if (shots[i]) shots[i]!.style.transform = ""; });
    };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(ul); addEventListener("resize", fit);
    const stop = onScrollNear(ul, (_, h) => {
      if (!stacks()) return;
      const small = innerWidth <= 820;
      const tops = cards.map((c) => c.getBoundingClientRect());
      if (tops[0].top > h * 1.2 || tops.at(-1)!.bottom < 0) return;
      cards.forEach((c, i) => {
        const next = tops[i + 1], covered = next ? clamp01(1 - (next.top - tops[i].top) / tops[i].height) : 0;
        c.style.scale = String(1 - covered * 0.055);
        if (shots[i]) shots[i]!.style.transform = small ? "" : `translate3d(0, ${(clamp01(tops[i].top / h) * 70).toFixed(1)}px, 0)`;
      });
    });
    return () => { stop(); watch.disconnect(); removeEventListener("resize", fit); };
  }, []);
  return <ul ref={list} data-oz-avoid onFocus={uncover}>{children}</ul>;
}

/** One card: words and one main button on the left, the real screen on the right (below the words on phones). */
export function StackCard({ slug, testId, eager, children }: { slug: string; testId: string; eager?: boolean; children: ReactNode }) {
  return (
    <li className="color-card stack-card" data-color={cardColor(slug)} data-testid={testId} data-slug={slug}>
      <div className="flex flex-col justify-between gap-6 p-6 min-[821px]:p-12">{children}</div>
      <div className="stack-shot" data-shot><WorkPicture slug={slug} eager={eager} /></div>
    </li>
  );
}
