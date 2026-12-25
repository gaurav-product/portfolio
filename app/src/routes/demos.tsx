import { Link } from "react-router";
import { DEMOS, NEXT_DEMOS, NOT_READY, type Demo } from "~/content/demos";
import { projects } from "~/content/projects";
import { ScreenFrame } from "~/components/premium";
import { seo } from "~/lib/meta";

export const meta = () => seo("Try my products", "Five things you can open now, without a login: SehatBench, ProofFlow, OAuth Setup Navigator, Composio app research and VetReady. Each says what to try, how long it takes and one honest limit.", "/demos");

const BUTTON = "inline-flex min-h-11 items-center rounded-lg bg-green px-5 text-sm font-semibold text-green-ink transition-opacity hover:opacity-90";

function DemoCard({ d, first }: { d: Demo; first: boolean }) {
  const label = `Open ${d.name}`;
  return (
    <li className="grid gap-6 border-t border-line pt-10 lg:grid-cols-12 lg:gap-10" data-testid="demo">
      <div className="lg:col-span-7"><ScreenFrame slug={d.slug} label={d.external ? new URL(d.to).host : "on this site"} eager={first} /></div>
      <div className="lg:col-span-5">
        <p className="text-sm text-muted">{d.kind}</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-.02em]">{d.name}</h2>
        <dl className="mt-5 grid gap-4">
          <div><dt className="text-sm text-muted">Try this</dt><dd className="mt-1 text-lg leading-relaxed">{d.try}</dd></div>
          <div><dt className="text-sm text-muted">Takes about</dt><dd className="mt-1">{d.minutes} minutes</dd></div>
          <div><dt className="text-sm text-muted">Honest limit</dt><dd className="mt-1 text-muted" data-testid="demo-limit">{d.limit}</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {d.external
            ? <a href={d.to} target="_blank" rel="noopener noreferrer" className={BUTTON}>{label}<span className="sr-only"> (opens in a new tab)</span></a>
            : <Link to={d.to} className={BUTTON}>{label}</Link>}
          {projects.some((p) => p.slug === d.slug) && <Link to={`/projects/${d.slug}`} className="text-sm underline underline-offset-4">Read the case study</Link>}
        </div>
      </div>
    </li>
  );
}

export default function Demos() {
  return (
    <section aria-labelledby="demos-h" className="mx-auto max-w-[1280px] px-4 pb-20 pt-12 sm:px-6 lg:px-10 lg:pt-16">
      <h1 id="demos-h" className="font-display text-5xl font-bold tracking-[-.03em] sm:text-6xl">Try my products</h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">{DEMOS.length} things you can open now, without a login. Each one says what to try, roughly how long it takes, and what it does not show.</p>
      <ul className="mt-12 grid gap-14">{DEMOS.map((d, i) => <DemoCard key={d.slug} d={d} first={i === 0} />)}</ul>

      <section aria-labelledby="next-h" className="mt-20 border-t border-line pt-10">
        <h2 id="next-h" className="font-display text-3xl font-bold tracking-[-.02em]">Coming next</h2>
        <p className="mt-3 max-w-[60ch] text-muted">These have real screens and code, but no live demo yet. They will open here in this order.</p>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {NEXT_DEMOS.map((slug) => {
            const p = projects.find((x) => x.slug === slug)!;
            return (
              <li key={slug} data-testid="next-demo">
                <ScreenFrame slug={slug} />
                <h3 className="mt-4 text-xl font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-muted">{NOT_READY}</p>
                <Link to={`/projects/${slug}`} className="mt-2 inline-block text-sm underline underline-offset-4">See the screens and case study</Link>
              </li>
            );
          })}
        </ul>
      </section>
    </section>
  );
}
