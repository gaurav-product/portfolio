import { heroArt } from "~/components/CinematicImage";
import { useState } from "react";
import { Link } from "react-router";
import { legacy } from "~/content/data";
import { TOOLS, TOP_TOOLS } from "~/content/nav";
import { PageHero, Container, SectionHeader, cx } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { ProductOrbit } from "~/components/ProductOrbit";
import { OperatingLoop } from "~/components/OperatingLoop";
import { seo } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => seo("Product Thinking", "The operating loop, principles, product challenges with reasoning revealed after you answer, and seven working PM tools.", "/product-thinking");

const SECTIONS: [string, string][] = [["s-tools", "Working tools"], ["s-loop", "Operating loop"], ["s-orbit", "Product Orbit"], ["s-challenges", "Challenges"], ["s-principles", "Principles"]];

export default function ProductThinking() {
  return (
    <>
      <PageHero {...heroArt("render-product-thinking")} eyebrow="Product Thinking" title="Discover → define → decide → measure → learn."
        intro="How the work gets done, with the evidence for each step — then tools you can use and challenges you can answer." />
      {/* section navigator: the page is long, so every part is one tap away (sticky under the header) */}
      <nav aria-label="On this page" className="sticky top-[72px] z-20 border-y border-line-soft bg-bg/85 backdrop-blur-md" data-testid="pt-nav">
        <Container wide>
          <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 py-2 text-sm sm:mx-0 sm:px-0">
            {SECTIONS.map(([id, label], n) => (
              <li key={id} className="shrink-0"><a href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-muted hover:bg-raise hover:text-ink">
                <span className="tabular-nums text-sm text-green">{String(n + 1).padStart(2, "0")}</span>{label}</a></li>
            ))}
          </ol>
        </Container>
      </nav>
      <Container wide className="grid gap-20 py-14">
        <section aria-labelledby="tools" id="s-tools" className="scroll-mt-32">
          <SectionHeader id="tools" eyebrow="Interactive tools" title="Working PM tools" intro="They calculate for real and keep your entries in this browser tab only. Nothing is sent anywhere." />
          <ul className="grid gap-4 md:grid-cols-3" data-testid="top-tools">
            {TOP_TOOLS.map((slug) => TOOLS.find((t) => t.slug === slug)!).map((t) => (
              <li key={t.slug}><Link to={`/product-thinking/${t.slug}`} onClick={() => track("tool_used", { tool: t.slug })} className="card card-link flex h-full flex-col p-6">
                <span className="text-xl font-semibold">{t.name}</span>
                <span className="mt-2 text-ink-soft">{t.question}</span>
                <span className="mt-2 text-sm text-muted">{t.blurb}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-ink">Open the {t.name} <Icon name="arrow" size={16} /></span>
              </Link></li>
            ))}
          </ul>
          <h3 className="mt-10 text-lg font-semibold">More tools</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line" data-testid="more-tools">
            {TOOLS.filter((t) => !(TOP_TOOLS as readonly string[]).includes(t.slug)).map((t) => (
              <li key={t.slug}><Link to={`/product-thinking/${t.slug}`} onClick={() => track("tool_used", { tool: t.slug })} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <span className="font-medium text-ink underline-offset-4 hover:underline">{t.name}</span><span className="text-muted">{t.question}</span>
              </Link></li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="loop" id="s-loop" className="scroll-mt-32">
          <SectionHeader id="loop" eyebrow="Operating loop" title="Eight stages, each backed by real work" />
          {/* the ring is the diagram: it lights up the stage being read (the old static picture never changed) */}
          <OperatingLoop />
        </section>

        <section aria-labelledby="orbit" id="s-orbit" className="scroll-mt-32">
          <SectionHeader id="orbit" eyebrow="Product Orbit" title="Five domains, one loop" intro="The frame the work runs on — use the arrow keys or select a domain." />
          <ProductOrbit />
        </section>


        <section aria-labelledby="challenges" id="s-challenges" className="scroll-mt-32">
          <SectionHeader id="challenges" eyebrow="Challenge Gaurav" title="Commit to an answer, then see the reasoning" intro="Three real product scenarios. The approach is drawn from documented work — no answer is graded as right or wrong." />
          <div className="grid gap-6">
            <Challenge c={legacy.challenges[0]} />
            {legacy.challenges.length > 1 && (
              <details className="group" data-testid="more-challenges">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-5 text-sm font-medium hover:border-ink [&::-webkit-details-marker]:hidden">
                  See {legacy.challenges.length - 1} more challenges <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-6 grid gap-6">{legacy.challenges.slice(1).map((c) => <Challenge key={c.id} c={c} />)}</div>
              </details>
            )}
          </div>
        </section>

        <section aria-labelledby="principles" id="s-principles" className="scroll-mt-32">
          <SectionHeader id="principles" eyebrow="Principles" title="Seven product principles" />
          <ol className="divide-y divide-line border-y border-line" data-testid="principles">
            {legacy.principles.map(([t, d], i) => (
              <li key={t} className="grid gap-1 py-4 sm:grid-cols-[2.5rem_16rem_1fr] sm:gap-6">
                <span className="tabular-nums text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-semibold">{t}</h3>
                <p className="text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </>
  );
}

function Challenge({ c }: { c: (typeof legacy.challenges)[number] }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <article className="card p-6" aria-labelledby={`${c.id}-h`}>
      <p className="label">Challenge {c.num} · {c.tag}</p>
      <h3 id={`${c.id}-h`} className="mt-2 text-xl font-bold">{c.scenario}</h3>
      <p className="mt-1 text-muted">{c.ask}</p>
      <fieldset className="mt-4">
        <legend className="sr-only">Your answer</legend>
        <div className="grid gap-2 md:grid-cols-2">
          {c.options.map((o, i) => (
            <label key={o} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border p-3", pick === i ? "border-green bg-green/5" : "border-line hover:border-green/50")}>
              <input type="radio" name={c.id} checked={pick === i} onChange={() => { setPick(i); track("tool_used", { tool: "challenge", id: c.id }); }} className="mt-0.5 size-5 shrink-0 accent-[#B7FF35]" />
              <span><span className="tabular-nums text-xs text-dim">{"ABCD"[i]}</span> {o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {pick === null ? <p className="mt-4 text-sm text-dim">Choose an option to reveal the reasoning.</p> : (
        <div className="mt-6 border-t border-line pt-5" aria-live="polite">
          <p className="label mb-3">You chose {"ABCD"[pick]}. Here is how I would approach it:</p>
          <dl className="grid gap-3">{c.approach.map(([k, v]) => <div key={k} className="grid gap-1 sm:grid-cols-[140px_1fr]"><dt className="label pt-1 !text-green">{k}</dt><dd className="text-ink-soft">{stripTags(v)}</dd></div>)}</dl>
          <button type="button" onClick={() => setPick(null)} className="mt-4 text-sm text-muted underline underline-offset-4 hover:text-ink">Reset this challenge</button>
        </div>
      )}
    </article>
  );
}
const stripTags = (s: string) => s.replace(/<[^>]+>/g, "");
