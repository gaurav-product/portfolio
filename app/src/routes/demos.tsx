import { Link } from "react-router";
import { DEMOS } from "~/content/demos";
import { projects } from "~/content/projects";
import { CardStack, StackCard } from "~/components/CardStack";
import { ButtonLink } from "~/components/ui";
import { Rise } from "~/motion/effects";
import { ProofMark } from "~/components/Proof";
import { seo } from "~/lib/meta";

const COUNT = ["Six", "Seven", "Eight", "Nine", "Ten"][DEMOS.length - 6];

export const meta = () => seo("Try my products", `${COUNT} products and prototypes you can open now, with no sign-up. Each one says what to try and what isn't proven yet.`, "/demos");

export default function Demos() {
  return (
    <section aria-labelledby="demos-h" className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 sm:px-6 lg:px-10 lg:pt-16">
      <Rise as="h1" first id="demos-h" className="text-title">Try my products</Rise>
      <p className="mb-10 mt-4 max-w-[60ch] text-lead text-muted">{COUNT} you can open now, with no sign-up. Each one tells you what to try, how long it takes and what I haven't proven yet.</p>
      <CardStack>
        {DEMOS.map((d, i) => (
          <StackCard key={d.slug} slug={d.slug} testId="demo" eager={i === 0}>
            <div>
              <p className="text-small text-muted">{d.kind}<ProofMark id={`project:${d.slug}`} /></p>
              <h2 className="mt-1 text-section">{d.name}</h2>
              <dl className="mt-4 grid gap-3">
                <div><dt className="text-small text-muted">Try this</dt><dd className="text-ink-soft">{d.try}</dd></div>
                <div><dt className="text-small text-muted">Takes about</dt><dd className="text-ink-soft">{d.minutes} minutes</dd></div>
                <div><dt className="text-small text-muted">What I haven't proven</dt><dd className="text-small text-ink-soft" data-testid="demo-limit">{d.limit}</dd></div>
              </dl>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <ButtonLink to={d.to} variant="primary" newTab={d.external}>Open {d.name}</ButtonLink>
              {projects.some((p) => p.slug === d.slug) && <Link to={`/projects/${d.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label={`Read the case study: ${d.name}`}>Read the case study</Link>}
            </div>
          </StackCard>
        ))}
      </CardStack>
    </section>
  );
}
