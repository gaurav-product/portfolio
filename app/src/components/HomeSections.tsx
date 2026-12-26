import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { DEMOS } from "~/content/demos";
import { FRAMES } from "~/content/frames";
import { OPEN_NOW } from "~/content/home";
import { track } from "~/lib/analytics";
import { asset } from "~/lib/meta";
import { Rise } from "~/motion/effects";
import { clamp01, onScrollFrame, reducedMotion } from "~/motion/scroll";
import { ButtonLink } from "./ui";
import { ProofMark } from "./Proof";

/** The three AI abilities the CV names first, from the AI page. */
export const HOME_ABILITIES = ["test", "rules", "check"] as const;

/** How I work, in four words as wide as the screen. Only the visitor's scroll moves it. */
export function WideLine() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const line = ref.current!, inner = line.firstElementChild as HTMLElement;
    if (reducedMotion()) return;
    return onScrollFrame((_, h) => {
      const b = line.getBoundingClientRect();
      if (b.top < h && b.bottom > 0) inner.style.transform = `translate3d(${-(inner.offsetWidth - innerWidth) * clamp01((h - b.top) / (h + b.height))}px, 0, 0)`;
    });
  }, []);
  return (
    <div ref={ref} className="wide-line" aria-hidden="true" data-testid="wide-line">
      <span>{["Research", "Decision", "Product", "Proof"].map((w, i) => <span key={w}>{i > 0 && <i>→</i>}{w}</span>)}</span>
    </div>
  );
}

/** Three products to open now: large colour cards that stack as you scroll, each with its real screen. */
export function OpenNow() {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const cards = [...list.current!.children] as HTMLElement[], shots = cards.map((c) => c.querySelector("img")!);
    return onScrollFrame((_, h) => {
      const tops = cards.map((c) => c.getBoundingClientRect());
      if (tops[0].top > h * 1.2 || tops[2].bottom < 0) return;
      cards.forEach((c, i) => {
        const next = tops[i + 1], covered = next ? clamp01(1 - (next.top - tops[i].top) / tops[i].height) : 0;
        c.style.scale = String(1 - covered * 0.055);
        shots[i].style.transform = `translate3d(0, ${(clamp01(tops[i].top / h) * 70).toFixed(1)}px, 0)`;
      });
    });
  }, []);
  return (
    <section aria-labelledby="try-h" className="mx-auto max-w-[1240px] px-5 pb-16 min-[821px]:px-8 min-[821px]:pb-28" data-testid="home-try">
      <Rise id="try-h" className="text-title mb-10">Three you can open now</Rise>
      <ul ref={list} data-oz-avoid>
        {OPEN_NOW.map((c) => {
          const d = DEMOS.find((x) => x.slug === c.slug)!, f = FRAMES[c.slug];
          return (
            <li key={c.slug} className="color-card stack-card" data-color={c.color} data-testid="home-demo" data-slug={c.slug}>
              <div className="flex flex-col justify-between gap-6 p-6 min-[821px]:p-12">
                <div>
                  <h3 className="text-card">{c.name}</h3>
                  <p className="mt-3 text-ink-soft">{c.text}<ProofMark id={`project:${c.slug}`} /></p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <ButtonLink to={d.to} variant="primary" newTab={d.external} aria-label={`${c.button}: ${c.name}`} onClick={() => track("cta_click", { cta: `home_demo_${c.slug}` })}>{c.button}</ButtonLink>
                  <Link to={`/projects/${c.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label={`How I built ${c.name}`}>How I built it</Link>
                </div>
              </div>
              <div className="relative min-h-[230px] overflow-hidden">
                <img src={asset(f.small)} srcSet={`${asset(f.small)} 800w, ${asset(f.src)} 1600w`} sizes="(min-width: 821px) 60vw, 115vw" alt={f.alt} width={1600} height={1000} loading="lazy" decoding="async" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
