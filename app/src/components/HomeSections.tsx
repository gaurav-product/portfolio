import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { DEMOS } from "~/content/demos";
import { OPEN_NOW, REJECTED } from "~/content/home";
import { track } from "~/lib/analytics";
import { asset } from "~/lib/meta";
import { Rise } from "~/motion/effects";
import { clamp01, onScrollNear, reducedMotion } from "~/motion/scroll";
import { Icon } from "./Icon";
import { ButtonLink } from "./ui";
import { ABILITIES } from "~/content/ai-page";
import { ProofMark } from "./Proof";

/** The three AI abilities the CV names first, from the AI page. */
export const HOME_ABILITIES = ["test", "rules", "check"] as const;

/** How I work, in four words as wide as the screen. Only the visitor's scroll moves it. */
export function WideLine() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const line = ref.current!, inner = line.firstElementChild as HTMLElement;
    if (reducedMotion()) return;
    return onScrollNear(line, (_, h) => {
      const b = line.getBoundingClientRect();
      if (b.top < h && b.bottom > 0) inner.style.transform = `translate3d(${-(inner.offsetWidth - innerWidth) * clamp01((h - b.top) / (h + b.height))}px, 0, 0)`;
    });
  }, []);
  return (
    <div ref={ref} className="wide-line" aria-hidden="true" data-oz-avoid data-testid="wide-line">
      <span>{["Research", "Decision", "Product", "Proof"].map((w, i) => <span key={w}>{i > 0 && <Icon name="arrow" />}{w}</span>)}</span>
    </div>
  );
}

/** Three products to open now: large colour cards that stack as you scroll, each with its real screen. */
export function OpenNow() {
  const list = useRef<HTMLUListElement>(null);
  // the cards stack, so a later card can lie over a link that gets the keyboard focus: bring its own card back
  const uncover = ({ target }: React.FocusEvent) => requestAnimationFrame(() => { // after the browser's own scroll to the link
    const card = target.closest<HTMLElement>(".stack-card"), b = target.getBoundingClientRect();
    if (!card || card.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) return;
    let y = list.current!.getBoundingClientRect().top + scrollY;
    for (let c = card.previousElementSibling as HTMLElement | null; c; c = c.previousElementSibling as HTMLElement | null) y += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom);
    scrollTo(0, y - 100);
  });
  useEffect(() => {
    if (reducedMotion()) return;
    const cards = [...list.current!.children] as HTMLElement[], shots = cards.map((c) => c.querySelector("img")!);
    return onScrollNear(list.current!, (_, h) => {
      const small = innerWidth <= 820;
      const tops = cards.map((c) => c.getBoundingClientRect());
      if (tops[0].top > h * 1.2 || tops[2].bottom < 0) return;
      cards.forEach((c, i) => {
        const next = tops[i + 1], covered = next ? clamp01(1 - (next.top - tops[i].top) / tops[i].height) : 0;
        c.style.scale = String(1 - covered * 0.055);
        shots[i].style.transform = small ? "" : `translate3d(0, ${(clamp01(tops[i].top / h) * 70).toFixed(1)}px, 0)`;
      });
    });
  }, []);
  return (
    <section aria-labelledby="try-h" className="mx-auto max-w-[1240px] px-5 pb-16 min-[821px]:px-8 min-[821px]:pb-28" data-testid="home-try">
      <Rise id="try-h" className="text-title">Three you can open now</Rise>
      <p className="mb-10 mt-4 max-w-[60ch] text-lead text-muted">No sign-up. Each one tells you what to try and what I haven't proven yet.</p>
      <ul ref={list} data-oz-avoid onFocus={uncover}>
        {OPEN_NOW.map((c) => {
          const d = DEMOS.find((x) => x.slug === c.slug)!;
          return (
            <li key={c.slug} className="color-card stack-card" data-color={c.color} data-testid="home-demo" data-slug={c.slug}>
              <div className="flex flex-col justify-between gap-6 p-6 min-[821px]:p-12">
                <div>
                  <h3 className="text-card">{c.name}</h3>
                  <p className="mt-3 text-ink-soft">{c.text}<ProofMark id={`project:${c.slug}`} /></p>
                  <p className="mt-3 text-small text-muted">{c.limit}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <ButtonLink to={d.to} variant="primary" newTab={d.external} aria-label={`Open the demo: ${c.name}`} onClick={() => track("cta_click", { cta: `home_demo_${c.slug}` })}>Open the demo</ButtonLink>
                  {c.page !== false && <Link to={`/projects/${c.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label={`How I built it: ${c.name}`}>How I built it</Link>}
                </div>
              </div>
              <div className="stack-shot">
                <picture>
                  <source media="(max-width: 820px)" srcSet={asset(`/screenshots/home/${c.slug}-small.webp`)} width={960} height={c.phoneHeight} />
                  <img src={asset(`/screenshots/home/${c.slug}-wide.webp`)} alt={c.alt} width={1520} height={c.height} loading="lazy" decoding="async" />
                </picture>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Three of the AI page's abilities, each with its source beside it. */
export function AiInCheck() {
  return (
    <section aria-labelledby="ai-h" data-testid="home-ai">
      <Rise id="ai-h" className="text-title">How I keep AI in check</Rise>
      <p className="mt-4 text-lead text-muted">Three examples. Open the source beside each one.</p>
      <ul className="mt-8 divide-y divide-[var(--hair)] border-y border-[var(--hair)] min-[821px]:mt-12">
        {HOME_ABILITIES.map((id) => ABILITIES.find((a) => a.id === id)!).map((a) => (
          <li key={a.id} className="grid gap-x-10 gap-y-2 py-6 min-[821px]:grid-cols-[1fr_1.6fr_10rem] min-[821px]:py-9">
            <h3 className="text-card">{a.title}</h3>
            <p className="text-ink-soft">{a.text}{a.proof.map((p) => <ProofMark key={p} id={p} />)}</p>
            <Link to={a.href} className="inline-flex min-h-11 items-center self-start underline underline-offset-4 min-[821px]:min-h-0 min-[821px]:justify-self-end">{a.link}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RejectedBrief() {
  return (
    <section aria-labelledby="brief-h" className="grid gap-x-16 gap-y-5 min-[821px]:grid-cols-[1fr_1.3fr] min-[821px]:items-baseline" data-testid="home-brief">
      <Rise id="brief-h" className="text-title">{REJECTED.title}</Rise>
      <div>
        <p className="text-lead text-ink-soft">{REJECTED.text}<ProofMark id="cc-pivot" /></p>
        <Link to="/projects/careconnect" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4">Read the CareConnect story</Link>
      </div>
    </section>
  );
}
