import { newsletter } from "~/content/newsletter";
import { PageHero, Container, ButtonLink } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { cardColor } from "~/content/project-color";
import { seo } from "~/lib/meta";

export const meta = () => seo(newsletter.name, `${newsletter.name}: ${newsletter.description} ${newsletter.snapshot.subscribers} subscribers on ${newsletter.snapshot.asOf}.`, "/writing/the-teardown");

/** /writing/the-teardown: Subscribe, the latest edition, the count with its date, three to start with.
 *  Every figure comes from content/newsletter.ts (Gaurav's own reading of his LinkedIn page). */
export default function Teardown() {
  const s = newsletter.snapshot;
  const subscribe = newsletter.url ?? newsletter.page;
  return (
    <>
      <PageHero note={`My newsletter · ${newsletter.cadence.toLowerCase()} on ${newsletter.platform}`} title={newsletter.name} intro={newsletter.description} figure={<Latest />}>
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink to={subscribe} external variant="primary">Subscribe on {newsletter.platform}</ButtonLink>
          <ButtonLink to={newsletter.page} external>All editions</ButtonLink>
        </div>
      </PageHero>
      <Container className="grid gap-16 py-14">
        <section aria-labelledby="count-h" data-testid="teardown-count">
          <h2 id="count-h" className="sr-only">Subscribers and editions</h2>
          <p className="text-section">{s.subscribers} subscribers and {s.editions} editions, on {s.asOf}.</p>
          <p className="mt-2 text-muted">{s.verification}: read from my {newsletter.platform} newsletter page on {s.asOf}. {newsletter.platform} has no public count, so this is updated by hand.</p>
        </section>

        <section aria-labelledby="start-h" data-testid="teardown-start">
          <h2 id="start-h" className="text-card">Three to start with</h2>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {newsletter.startHere.map((e) => (
              <li key={e.url}>
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="group grid gap-1 py-4">
                  <span className="text-lead font-semibold text-ink group-hover:underline underline-offset-4">{e.title}</span>
                  <span className="text-muted">{e.about}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </>
  );
}

/** The page's picture: the latest title, with the marker line drawn under it. */
function Latest() {
  const { latest } = newsletter.snapshot;
  return (
    <section aria-labelledby="latest-h" data-testid="teardown-latest" className="color-card" data-color={cardColor("the-teardown")}>
      <a href={latest.url} target="_blank" rel="noopener noreferrer" className="group grid gap-6 p-6 sm:p-8">
        <h2 id="latest-h" className="text-small">Latest edition, {latest.date}</h2>
        <span className="text-section"><span className="hl hl-now">{latest.title}</span></span>
        <span className="inline-flex items-center gap-1.5 text-small font-semibold underline-offset-4 group-hover:underline">Read it on {newsletter.platform} <Icon name="external" size={14} /></span>
      </a>
    </section>
  );
}
