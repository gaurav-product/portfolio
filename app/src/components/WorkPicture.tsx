import { projects } from "~/content/projects";
import { FUNNEL, SHOTS } from "~/content/shots";
import { asset } from "~/lib/meta";
import { Icon } from "./Icon";

/** The real screen of one piece of work: laid out for a wide card, or for a phone and a narrow card. */
export function Shot({ slug, eager, narrow }: { slug: string; eager?: boolean; narrow?: boolean }) {
  const s = SHOTS[slug], file = `/screenshots/home/${s.file ?? slug}`;
  return (
    <picture>
      <source media={narrow ? "all" : "(max-width: 820px)"} srcSet={asset(`${file}-small.webp`)} width={s.small[0]} height={s.small[1]} />
      <img data-whole={s.whole || undefined} src={asset(`${file}-wide.webp`)} alt={s.alt} width={s.wide[0]} height={s.wide[1]} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    </picture>
  );
}

/** Work with no public screen: a few words from the project itself, drawn as a map or as one decision. */
export function CoverStory({ slug }: { slug: string }) {
  const c = projects.find((p) => p.slug === slug)?.coverStory;
  if (!c) return null;
  const map = c.steps.length > 1;
  return (
    <figure className="cover-story" data-testid={`cover-${slug}`} data-proof-skip>
      <ol className={map ? "cover-map" : undefined}>
        {c.steps.map((step, i) => <li key={step} className={map ? "text-card" : "text-section"}>{i > 0 && <Icon name="arrow" />}<span>{step}</span></li>)}
      </ol>
      <figcaption className="text-small text-muted">{c.note}</figcaption>
    </figure>
  );
}

/** The case funnel: five steps, each bar as long as its number. */
export function Funnel() {
  const top = FUNNEL.steps[0][1];
  return (
    <figure className="cover-story" data-testid="funnel" data-proof-skip>
      <figcaption className="text-small text-muted">Case data</figcaption>
      <ol className="funnel">
        {FUNNEL.steps.map(([name, n]) => <li key={name}><span>{name}</span><b className="font-semibold">{n.toLocaleString("en-US")}</b><i style={{ width: `${(n / top) * 100}%` }} /></li>)}
      </ol>
    </figure>
  );
}

export const WorkPicture = ({ slug, eager, narrow }: { slug: string; eager?: boolean; narrow?: boolean }) =>
  SHOTS[slug] ? <Shot slug={slug} eager={eager} narrow={narrow} /> : slug === FUNNEL.slug ? <Funnel /> : <CoverStory slug={slug} />;
