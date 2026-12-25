import { Link } from "react-router";
import { projects } from "~/content/projects";
import type { CaseSectionKey } from "~/content/types";
import { PageHero, Container, Pill, statusTone } from "~/components/ui";
import { StudyLibrary } from "~/components/StudyLibrary";
import { corpus } from "~/content/corpus";
import { sentenceLabel } from "~/lib/label";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";

export const meta = () => seo("Case studies", `Case studies from my own products, and ${corpus.counts.written} daily product case studies with search, filters and evidence levels.`, "/case-studies");

const TEMPLATE: [CaseSectionKey, string][] = [
  ["summary", "Executive summary"], ["metadata", "Metadata"], ["problem", "Problem"], ["why", "Why it matters"], ["segments", "User segments"],
  ["methodology", "Research methodology"], ["insights", "Insights"], ["jtbd", "Jobs to Be Done"], ["opportunity", "Opportunity"], ["competition", "Competition"],
  ["vision", "Vision"], ["strategy", "Strategy"], ["mvp", "MVP scope"], ["prioritization", "Prioritization"], ["journey", "User journey"], ["ia", "Information architecture"],
  ["flows", "Product flows"], ["prototype", "Prototype"], ["prd", "PRD"], ["execution", "Execution"], ["experimentation", "Experimentation"], ["analytics", "Analytics"],
  ["results", "Results"], ["tradeoffs", "Trade-offs"], ["risks", "Risks"], ["learnings", "Learnings"], ["next", "Next steps"], ["evidence", "Evidence"],
];

export default function CaseStudies() {
  const list = projects.filter((p) => p.sections.length >= 5);
  return (
    <>
      <PageHero scene="research" eyebrow="Case studies" title="Case studies"
        intro={<>Two kinds, on one page: case studies of products I built, and {corpus.counts.written} short studies of other companies' products, written one a day. Every study keeps its own address.</>} />
      <Container wide>
        <section aria-labelledby="own-h" className="py-10" data-testid="own-case-studies">
          <h2 id="own-h" className="text-2xl font-semibold">From my own work</h2>
          <p className="mt-3 max-w-2xl text-muted">Each follows the same {TEMPLATE.length}-part structure and shows only the parts it has evidence for. Gaps are left as gaps.</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {list.map((p) => {
              const have = new Set<string>(p.sections.map((s) => s.key));
              return (
                <li key={p.slug} className="grid gap-3 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-10">
                  <div>
                    <Pill tone={statusTone(p.status)}>{sentenceLabel(p.status)}</Pill>
                    <h3 className="mt-3 text-xl font-semibold"><Link to={`/projects/${p.slug}`} className="underline-offset-4 hover:underline">{p.name}</Link></h3>
                    <p className="text-sm text-muted">{p.kindLabel} · {p.period}</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">{p.oneLine}</p>
                    <details className="group mt-3">
                      <summary className="cursor-pointer text-sm text-muted hover:text-ink">{have.size} of {TEMPLATE.length} template parts evidenced</summary>
                      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`Template coverage for ${p.name}`}>
                        {TEMPLATE.map(([k, label]) => have.has(k)
                          ? <li key={k}><Link to={`/projects/${p.slug}#${k}`} className="inline-flex min-h-8 items-center rounded-md border border-[#080B09]/25 px-2 text-sm text-ink hover:bg-[#080B09]/5">{label}</Link></li>
                          : <li key={k} className="inline-flex min-h-8 items-center rounded-md border border-line-soft px-2 text-sm text-dim"><span className="sr-only">Not evidenced: </span>{label}</li>)}
                      </ul>
                    </details>
                    <Link to={`/projects/${p.slug}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink">Read the {p.name} case study <Icon name="arrow" size={16} /></Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <StudyLibrary headingId="library-h" />
      </Container>
    </>
  );
}
