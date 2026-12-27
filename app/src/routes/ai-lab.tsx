import { Link } from "react-router";
import { legacy } from "~/content/data";
import { projectBySlug } from "~/content/projects";
import { PageHero, Container, SectionHeader, Pill, Blocks, ButtonLink } from "~/components/ui";
import { AskLater } from "~/guide/AskLater";
import { Icon } from "~/components/Icon";
import { Arrive, Fill } from "~/motion/effects";
import { Proved, ProofMark } from "~/components/Proof";
import { FAILURES, NOT_PROVEN } from "~/content/ai-failures";
import { asset, seo } from "~/lib/meta";
import { SkillCards } from "~/components/SkillCards";
import { ClaimTaste } from "~/components/ClaimTaste";
import { AiField } from "~/components/ai-field/AiField";
import { ABILITIES, KEPT_BACK, HOW_I_BUILD, LEARNED_USED, LEARNING_NOTE } from "~/content/ai-page";

/** The first picture is the largest thing on a phone's first screen, so it starts loading with the page. */
export const links = () => (["light", "dark"] as const).map((t) => ({ rel: "preload", as: "image", href: asset(`/scenes/ai-lab-${t}.webp`), media: `(prefers-color-scheme: ${t})`, fetchPriority: "high" as const }));

export const meta = () => seo("How I work with AI", "How I use AI, test it and set its limits. Six examples, each with its source.", "/ai-lab");

const PRINCIPLES: [string, string][] = [
  ["Guardrails before models", "GharGyaan's fixed safety check runs before the search and before any AI."],
  ["The model never writes the advice", "In GharGyaan, steps and warnings come from a set of written guides. The model only helps match your question to a guide."],
  ["Refuse before you match", "The guide checks for questions it can't support first. It's the same idea as a safety check."],
  ["Humans stay in charge", "In Aaroh, practitioners stay in charge. Nexus shows the evidence and lets you decide."],
  ["No fake AI", "Where no model is connected, the screen says so. The Nexus demo and this site's guide both do."],
];

export default function AiLab() {
  const g = projectBySlug("ghargyaan")!;
  const flows = g.sections.find((s) => s.key === "flows")!;
  const evals = g.sections.find((s) => s.key === "experimentation")!;
  return (
    <>
      <PageHero scene="ai-lab" title="How I work with AI" intro="I use it, test it, and set its limits. None of these systems has real users yet." />
      <Container wide className="py-10 lg:py-16">
        <section aria-labelledby="abilities-h" data-testid="ai-abilities">
          <h2 id="abilities-h" className="text-section">Six things I do with AI</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ABILITIES.map((a, i) => (
              <Arrive as="li" key={a.id} order={i % 3} className="color-card flex flex-col p-6 sm:p-8" data-color={a.color} data-testid="ai-ability">
                <h3 className="text-card">{a.title}</h3>
                <p className="mt-3"><Proved ids={a.proof}>{a.text}</Proved></p>
                <p className="mt-auto pt-5">
                  {a.href.startsWith("/") ? <Link to={a.href} className="card-more">{a.link}</Link>
                    : <a href={a.href} className="card-more" {...(a.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{a.link}</a>}
                </p>
              </Arrive>
            ))}
          </ul>
        </section>

      </Container>

      <AiField />

      <Container wide className="grid gap-20 py-12 lg:gap-28">
        <section aria-labelledby="skills-h" id="skills">
          <SectionHeader id="skills-h" title="The methods I hand to Claude" />
          <div className="grid gap-6">
            <SkillCards />
            <ClaimTaste />
          </div>
        </section>

        <section aria-labelledby="failed-h" id="what-failed" data-testid="ai-failed">
          <h2 id="failed-h" className="text-section">What failed, and what I changed</h2>
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {FAILURES.map((f) => (
              <li key={f.id} className="grid gap-2 py-6 md:grid-cols-[18rem_1fr] md:gap-8" data-testid="ai-failure">
                <h3 className="text-card"><Proved>{f.title}</Proved></h3>
                <div>
                  <p className="text-lead text-ink-soft"><Proved>{f.text}</Proved></p>
                  <p className="mt-2 text-small text-muted">Source: {f.sources.map((x, i) => <span key={x.href}>{i > 0 && " and "}<a href={x.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">{x.label}</a></span>)}</p>
                </div>
              </li>
            ))}
            <li className="grid gap-2 py-6 md:grid-cols-[18rem_1fr] md:gap-8" data-testid="ai-not-proven">
              <h3 className="text-card">What is still not proven</h3>
              <p className="text-lead text-ink-soft"><Proved>{NOT_PROVEN}</Proved></p>
            </li>
          </ol>
          <div className="mt-16 lg:mt-24" data-proof-scope>
            <Fill className="max-w-[21em]">{KEPT_BACK}</Fill>
            <p className="mt-5 text-small text-muted">GharGyaan's own test rounds<ProofMark id="gg-heldout" /></p>
          </div>
        </section>

        <section aria-labelledby="build-h" data-testid="ai-how">
          <h2 id="build-h" className="text-section">How I build with AI</h2>
          <blockquote className="paper mt-6 p-6 text-lead sm:p-8"><Proved ids={["corpus"]}>{HOW_I_BUILD}</Proved></blockquote>
          <p className="mt-3 text-small text-muted">Each project page has a line on what AI did and what I did, taken from that project's own files.</p>
        </section>

        <section aria-labelledby="learn-h" data-testid="ai-learning">
          <h2 id="learn-h" className="text-section">What I learned, and where I used it</h2>
          <ul className="mt-6 grid gap-3">
            {LEARNED_USED.map((l) => (
              <li key={l.course} className="paper p-5"><b className="font-semibold">{l.course}</b> <span className="text-muted">({l.issuer}, {l.date})</span> <Icon name="arrow" size={16} className="inline align-[-2px]" /><span className="sr-only">used in</span> <a href={l.href} className="underline underline-offset-4">{l.usedIn}</a></li>
            ))}
          </ul>
          <p className="mt-3 text-small text-muted">{LEARNING_NOTE} <Link to="/about#certifications" className="underline underline-offset-4">All certificates</Link></p>
        </section>

        <details className="group border-t border-line pt-6" data-testid="ai-more">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-lead font-semibold text-ink [&::-webkit-details-marker]:hidden">
            See more: GharGyaan's design and tests, Aaroh and Nexus, the rules the builds follow, and the experiments <Icon name="down" size={18} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-10 grid gap-20">
        <section aria-labelledby="gg">
          <SectionHeader id="gg" eyebrow="GharGyaan · prototype in demo mode" title="A safety-first architecture" action={<ButtonLink to="/projects/ghargyaan" icon="arrow">Full case study</ButtonLink>} />
          <div className="grid gap-6">
            <div className="card p-6" data-proof-scope><p className="mb-4 text-small text-muted">From the GharGyaan code and README<ProofMark id="gg-rules" /></p><Blocks blocks={flows.blocks} /></div>
          </div>
        </section>

        <section aria-labelledby="other">
          <SectionHeader id="other" eyebrow="Other AI work" title="Boundaries and grounding" />
          <div className="grid gap-4 md:grid-cols-2">
            {(["aaroh", "nexus"] as const).map((s) => { const p = projectBySlug(s)!; return (
              <div key={s} className="card p-6"><Pill tone={s === "aaroh" ? "amber" : "cyan"}>{p.status}</Pill><h3 className="mt-3 text-card"><Link to={`/projects/${s}`} className="hover:underline underline-offset-4">{p.name}</Link></h3><p className="mt-2 text-ink-soft"><Proved ids={[`project:${s}`]}>{p.oneLine}</Proved></p></div>
            ); })}
          </div>
        </section>

            <section aria-labelledby="eval-h">
              <h2 id="eval-h" className="text-card">GharGyaan evaluation</h2>
              <div className="mt-6 max-w-3xl" data-proof-scope><p className="mb-4 text-small text-muted">Results as the GharGyaan README reports them<ProofMark id="gg-tests" /></p><Blocks blocks={evals.blocks} /></div>
            </section>
          <section aria-labelledby="pr">
            <SectionHeader id="pr" title="Five rules the builds follow" />
            {/* rules, not steps: a thin-line list without numbers */}
            <ul className="divide-y divide-line border-y border-line" data-testid="ai-rules">{PRINCIPLES.map(([t, d]) => <li key={t} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6"><h3 className="">{t}</h3><p className="text-ink-soft">{d}</p></li>)}</ul>
          </section>

          <section aria-labelledby="exp">
            <SectionHeader id="exp" title="AI product experiments" intro="Each label is the real status. A concept has no result yet." />
            <ul className="grid gap-3 md:grid-cols-2">
              {legacy.experiments.map((e) => (
                <li key={e.id} className="card p-5">
                  <div className="flex items-center justify-between gap-2"><span className="tabular-nums text-small text-dim"><span data-proof-skip>EXP {e.num}</span><ProofMark id={`experiment:${e.num}`} /></span><Pill tone={e.status === "RUNNING" ? "green" : e.status === "IN PROGRESS" ? "amber" : "dim"}>{e.status}</Pill></div>
                  <h3 className="mt-2 text-card">{e.name}</h3>
                  <p className="mt-1 text-ink-soft">{e.question}</p>
                  <dl className="mt-3 grid gap-2 text-small"><div><dt className="label">Evidence</dt><dd className="text-muted">{e.evidence}</dd></div><div><dt className="label">Next</dt><dd className="text-muted">{e.next}</dd></div></dl>
                </li>
              ))}
            </ul>
          </section>

          </div>
        </details>

        <section aria-labelledby="try">
          <SectionHeader id="try" eyebrow="Experiment 001 · running" title="Try Ask Gaurav" intro="The guide picks from answers I have checked. No AI model is connected." />
          <AskLater />
        </section>
      </Container>
    </>
  );
}
