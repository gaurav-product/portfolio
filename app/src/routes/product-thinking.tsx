import { useRef, useState } from "react";
import { Link } from "react-router";
import { legacy } from "~/content/data";
import { TOOLS, TOP_TOOLS } from "~/content/nav";
import { PageHero, Container, SectionHeader, cx } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { ProductOrbit } from "~/components/ProductOrbit";
import { LiveFunnel } from "~/components/LiveFunnel";
import { OperatingLoop } from "~/components/OperatingLoop";
import { sentenceLabel } from "~/lib/label";
import { seo } from "~/lib/meta";
import { useStuckRow } from "~/lib/useStuckRow";
import { track } from "~/lib/analytics";

export const meta = () => seo("Product Thinking", "The steps I follow, seven tools you can use, and three product decisions to try.", "/product-thinking");

const SECTIONS: [string, string][] = [["s-tools", "Working tools"], ["s-loop", "Operating loop"], ["s-orbit", "Product Orbit"], ["s-challenges", "Challenges"], ["s-principles", "Principles"]];

export default function ProductThinking() {
  const row = useRef<HTMLElement>(null);
  useStuckRow(row);
  return (
    <>
      <PageHero title="How I think through a product"
        figure={<LiveFunnel />}
        intro="The steps I follow, tools you can use, and three decisions to try." />
      {/* section navigator: the page is long, so every part is one tap away (sticky under the header) */}
      <nav aria-label="On this page" ref={row} data-filter-row="always" className="glass sticky top-[80px] z-20 mx-4 rounded-full sm:mx-6 lg:mx-10" data-testid="pt-nav">
        <Container wide>
          <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 py-2 text-small sm:mx-0 sm:px-0">
            {SECTIONS.map(([id, label]) => (
              <li key={id} className="shrink-0"><a href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-muted hover:bg-raise hover:text-ink">
{label}</a></li>
            ))}
          </ol>
        </Container>
      </nav>
      <Container wide className="grid gap-20 py-14">
        <section aria-labelledby="tools" id="s-tools" className="scroll-mt-32">
          <SectionHeader id="tools" title="Working PM tools" intro="They do the real sums. Your entries stay in this browser tab." />
          <ul className="grid gap-4 md:grid-cols-3" data-testid="top-tools">
            {TOP_TOOLS.map((slug) => TOOLS.find((t) => t.slug === slug)!).map((t) => (
              <li key={t.slug}><Link to={`/product-thinking/${t.slug}`} onClick={() => track("tool_used", { tool: t.slug })} className="card card-link flex h-full flex-col p-6">
                <span className="text-card">{t.name}</span>
                <span className="mt-2 text-ink-soft">{t.question}</span>
                <span className="mt-2 text-small text-muted">{t.blurb}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-small font-semibold text-ink">Open the {t.name} <Icon name="arrow" size={16} /></span>
              </Link></li>
            ))}
          </ul>
          <h3 className="mt-10 text-card">More tools</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line" data-testid="more-tools">
            {TOOLS.filter((t) => !(TOP_TOOLS as readonly string[]).includes(t.slug)).map((t) => (
              <li key={t.slug}><Link to={`/product-thinking/${t.slug}`} onClick={() => track("tool_used", { tool: t.slug })} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <span className="font-semibold text-ink underline-offset-4 hover:underline">{t.name}</span><span className="text-muted">{t.question}</span>
              </Link></li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="loop" id="s-loop" className="scroll-mt-32">
          <SectionHeader id="loop" title="Eight steps, each shown in real work" />
          {/* the ring is the diagram: it lights up the stage being read (the old static picture never changed) */}
          <OperatingLoop />
        </section>

        <section aria-labelledby="orbit" id="s-orbit" className="scroll-mt-32">
          <SectionHeader id="orbit" title="Five domains, one loop" intro="Five subjects I bring together. Choose one, or use the arrow keys." />
          <ProductOrbit />
        </section>


        <section aria-labelledby="challenges" id="s-challenges" className="scroll-mt-32">
          <SectionHeader id="challenges" title="What would you decide?" intro="Pick an answer, then see how I'd think about it. There's no score." />
          <div className="grid gap-6">
            <Challenge c={legacy.challenges[0]} />
            {legacy.challenges.length > 1 && (
              <details className="group" data-testid="more-challenges">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-5 text-small font-semibold hover:border-ink [&::-webkit-details-marker]:hidden">
                  See {legacy.challenges.length - 1} more challenges <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-6 grid gap-6">{legacy.challenges.slice(1).map((c) => <Challenge key={c.id} c={c} />)}</div>
              </details>
            )}
          </div>
        </section>

        <section aria-labelledby="principles" id="s-principles" className="scroll-mt-32">
          <SectionHeader id="principles" title="Seven product principles" />
          {/* principles, not steps: no numbers */}
          <ul className="divide-y divide-line border-y border-line" data-testid="principles">
            {legacy.principles.map(([t, d]) => (
              <li key={t} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
                <h3 className="">{t}</h3>
                <p className="text-ink-soft">{d}</p>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}

function Challenge({ c }: { c: (typeof legacy.challenges)[number] }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <article className="card p-6" aria-labelledby={`${c.id}-h`}>
      <p className="label">Challenge {c.num} · {sentenceLabel(c.tag)}</p>
      <h3 id={`${c.id}-h`} className="mt-2 text-card">{c.scenario}</h3>
      <p className="mt-1 text-muted">{c.ask}</p>
      <fieldset className="mt-4">
        <legend className="sr-only">Your answer</legend>
        <div className="grid gap-2 md:grid-cols-2">
          {c.options.map((o, i) => (
            <label key={o} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border p-3", pick === i ? "border-green bg-green/5" : "border-line hover:border-green/50")}>
              <input type="radio" name={c.id} checked={pick === i} onChange={() => { setPick(i); track("tool_used", { tool: "challenge", id: c.id }); }} className="mt-0.5 size-5 shrink-0 accent-[var(--color-ink)]" />
              <span><span className="tabular-nums text-small text-dim">{"ABCD"[i]}</span> {o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {pick === null ? <p className="mt-4 text-small text-dim">Choose an option to reveal the reasoning.</p> : (
        <div className="mt-6 border-t border-line pt-5" aria-live="polite">
          <p className="label mb-3">You chose {"ABCD"[pick]}. Here is how I would approach it:</p>
          <dl className="grid gap-3">{c.approach.map(([k, v]) => <div key={k} className="grid gap-1 sm:grid-cols-[140px_1fr]"><dt className="label pt-1">{sentenceLabel(k)}</dt><dd className="text-ink-soft">{stripTags(v)}</dd></div>)}</dl>
          <button type="button" onClick={() => setPick(null)} className="mt-4 text-small text-muted underline underline-offset-4 hover:text-ink">Reset this challenge</button>
        </div>
      )}
    </article>
  );
}
const stripTags = (s: string) => s.replace(/<[^>]+>/g, "");
