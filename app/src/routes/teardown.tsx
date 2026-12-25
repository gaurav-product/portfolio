import { Link } from "react-router";
import { newsletter } from "~/content/newsletter";
import { PageHero, Container, ButtonLink } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";

export const meta = () => seo(newsletter.name, `${newsletter.name}: ${newsletter.description} ${newsletter.snapshot.subscribers} subscribers on ${newsletter.snapshot.asOf}.`, "/writing/the-teardown");

/** /writing/the-teardown: the newsletter on paper. Count with its date, the latest edition, three to start with, Subscribe.
 *  Every figure comes from content/newsletter.ts (Gaurav's own reading of his LinkedIn page). The 3D workshop is at /3d. */
export default function Teardown() {
  const s = newsletter.snapshot;
  const subscribe = newsletter.url ?? newsletter.page;
  return (
    <>
      <PageHero eyebrow={`My newsletter · ${newsletter.cadence.toLowerCase()} on ${newsletter.platform}`} title={newsletter.name} intro={newsletter.description}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ButtonLink to={subscribe} external variant="primary">Subscribe on {newsletter.platform}</ButtonLink>
          <ButtonLink to={newsletter.page} external>All editions</ButtonLink>
        </div>
      </PageHero>
      <Container className="grid gap-16 py-14">
        <section aria-labelledby="count-h" data-testid="teardown-count">
          <h2 id="count-h" className="sr-only">Subscribers and editions</h2>
          <p className="text-2xl font-semibold sm:text-3xl">{s.subscribers} subscribers and {s.editions} editions, on {s.asOf}.</p>
          <p className="mt-2 text-muted">{s.verification}: read from my {newsletter.platform} newsletter page on {s.asOf}. {newsletter.platform} has no public count, so this is updated by hand.</p>
        </section>

        <section aria-labelledby="latest-h" data-testid="teardown-latest">
          <h2 id="latest-h" className="text-lg font-semibold">Latest edition</h2>
          <a href={s.latest.url} target="_blank" rel="noopener noreferrer" className="group mt-3 block border-y border-line py-5">
            <span className="block text-2xl font-semibold leading-snug group-hover:underline underline-offset-4"><span className="hl">{s.latest.title}</span></span>
            <span className="mt-2 inline-flex items-center gap-1.5 text-muted">{s.latest.date} · read on {newsletter.platform} <Icon name="external" size={14} /></span>
          </a>
        </section>

        <section aria-labelledby="start-h" data-testid="teardown-start">
          <h2 id="start-h" className="text-lg font-semibold">Three to start with</h2>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {newsletter.startHere.map((e) => (
              <li key={e.url}>
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="group grid gap-1 py-4">
                  <span className="text-lg font-medium text-ink group-hover:underline underline-offset-4">{e.title}</span>
                  <span className="text-muted">{e.about}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="more-h" className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <h2 id="more-h" className="sr-only">More</h2>
          <ButtonLink to={subscribe} external variant="primary">Subscribe to {newsletter.name}</ButtonLink>
          <Link to="/writing/the-teardown/3d" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline-offset-4 hover:underline">See the workshop in 3D <Icon name="arrow" size={16} /></Link>
        </section>
      </Container>
    </>
  );
}
