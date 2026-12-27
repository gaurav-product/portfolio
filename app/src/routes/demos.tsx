import { Link } from "react-router";
import { DEMOS, type Demo } from "~/content/demos";
import { projects } from "~/content/projects";
import { ScreenFrame } from "~/components/premium";
import { ProofMark } from "~/components/Proof";
import { seo } from "~/lib/meta";

const COUNT = ["Six", "Seven", "Eight", "Nine", "Ten"][DEMOS.length - 6];

export const meta = () => seo("Try my products", `${COUNT} products and prototypes you can open now, with no sign-up. Each one says what to try and what isn't proven yet.`, "/demos");

const BUTTON = "inline-flex min-h-11 items-center rounded-lg bg-green px-5 text-small font-semibold text-green-ink transition-opacity hover:opacity-90";

function DemoCard({ d, first }: { d: Demo; first: boolean }) {
  const label = `Open ${d.name}`;
  return (
    <li className="grid gap-6 border-t border-line pt-10 lg:grid-cols-12 lg:gap-10" data-testid="demo">
      <div className="lg:col-span-7"><ScreenFrame slug={d.slug} label={d.external ? new URL(d.to).host : "on this site"} eager={first} /></div>
      <div className="lg:col-span-5">
        <p className="text-small text-muted">{d.kind}<ProofMark id={`project:${d.slug}`} /></p>
        <h2 className="mt-2 font-display text-section">{d.name}</h2>
        <dl className="mt-5 grid gap-4">
          <div><dt className="text-small text-muted">Try this</dt><dd className="mt-1 text-lead">{d.try}</dd></div>
          <div><dt className="text-small text-muted">Takes about</dt><dd className="mt-1">{d.minutes} minutes</dd></div>
          <div><dt className="text-small text-muted">What I haven't proven</dt><dd className="mt-1 text-muted" data-testid="demo-limit">{d.limit}</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {d.external
            ? <a href={d.to} target="_blank" rel="noopener noreferrer" className={BUTTON}>{label}<span className="sr-only"> (opens in a new tab)</span></a>
            : <Link to={d.to} className={BUTTON}>{label}</Link>}
          {projects.some((p) => p.slug === d.slug) && <Link to={`/projects/${d.slug}`} className="text-small underline underline-offset-4">Read the case study</Link>}
        </div>
      </div>
    </li>
  );
}

export default function Demos() {
  return (
    <section aria-labelledby="demos-h" className="mx-auto max-w-[1280px] px-4 pb-20 pt-12 sm:px-6 lg:px-10 lg:pt-16">
      <h1 id="demos-h" className="font-display text-title">Try my products</h1>
      <p className="mt-4 max-w-[60ch] text-lead text-muted">{COUNT} you can open now, with no sign-up. Each one tells you what to try, how long it takes and what I haven't proven yet.</p>
      <ul className="mt-12 grid gap-14">{DEMOS.map((d, i) => <DemoCard key={d.slug} d={d} first={i === 0} />)}</ul>
    </section>
  );
}
