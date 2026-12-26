import { Link } from "react-router";
import { AiUseLine } from "~/components/AiUseLine";
import { ProofMark } from "~/components/Proof";
import { aiUse, aiUseProofId } from "~/content/ai-use";
import { projects } from "~/content/projects";
import { PageHero, Container, Pill, statusTone } from "~/components/ui";
import { StudyLibrary } from "~/components/StudyLibrary";
import { corpus } from "~/content/corpus";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";

export const meta = () => seo("Case studies", `Case studies from my own products, and ${corpus.counts.written} daily product case studies with search, filters and evidence levels.`, "/case-studies");


/** The five most detailed of my own case studies (by number of sections) are featured; the rest are listed under them. */
const FEATURED = 5;

export default function CaseStudies() {
  const own = projects.filter((p) => p.sections.length >= 5).sort((a, b) => b.sections.length - a.sections.length);
  const list = own.slice(0, FEATURED), more = own.slice(FEATURED);
  return (
    <>
      <PageHero scene="research" eyebrow="Case studies" title="Case studies"
        intro={<>My own product case studies first, then {corpus.counts.written} company teardowns: studies of other companies' products, written one a day. Every study keeps its own address.</>} />
      <Container wide>
        <div className="pt-8"><AiUseLine slug="90-day-case-studies" /></div>
        <section aria-labelledby="own-h" className="py-10" data-testid="own-case-studies">
          <h2 id="own-h" className="text-2xl font-semibold">From my own work</h2>
          <p className="mt-3 max-w-2xl text-muted">The five with the most detail. Each shows only the parts it has evidence for. Gaps are left as gaps.</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {list.map((p) => {
              return (
                <li key={p.slug} className="grid gap-3 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-10" data-testid="featured-case-study">
                  <div>
                    <Pill tone={statusTone(p.status)}>{p.status}</Pill>
                    <h3 className="mt-3 text-xl font-semibold"><Link to={`/projects/${p.slug}`} className="underline-offset-4 hover:underline">{p.name}</Link></h3>
                    <p className="text-sm text-muted">{p.kindLabel} · {p.period}</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">{p.oneLine}</p>
                    <p className="mt-2 text-sm text-muted" data-testid="how-ai-helped">How AI helped: {aiUse(p.slug).ai}{aiUseProofId(p.slug) && <ProofMark id={aiUseProofId(p.slug)!} />}</p>
                    <Link to={`/projects/${p.slug}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink">Read the {p.name} case study <Icon name="arrow" size={16} /></Link>
                  </div>
                </li>
              );
            })}
          </ul>
          {more.length > 0 && (
            <p className="mt-5 text-sm text-muted" data-testid="more-case-studies">Also written up: {more.map((p, i) => (
              <span key={p.slug}>{i > 0 && ", "}<Link to={`/projects/${p.slug}`} className="text-ink underline underline-offset-4">{p.name}</Link></span>
            ))}.</p>
          )}
        </section>
        <StudyLibrary headingId="library-h" />
      </Container>
    </>
  );
}
