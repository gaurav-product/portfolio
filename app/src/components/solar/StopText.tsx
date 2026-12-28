import { asset } from "~/lib/meta";
import { SPACE_CREDIT, type Stop } from "~/content/stops";
import { ButtonLink } from "~/components/ui";
import { Link } from "react-router";

/** The still picture of one stop: what the page shows before the 3D has loaded, or when there is none. */
export function StopPicture({ stop, first }: { stop: Stop; first: boolean }) {
  const src = (shape: string) => asset(`/solar/stills/${stop.id}-${shape}.webp`);
  return (
    <picture className="space-still" data-oz-ok="" aria-hidden="true">
      <source media="(max-aspect-ratio: 1/1)" srcSet={src("tall")} width={780} height={1688} />
      <img src={src("wide")} alt="" width={1600} height={1000} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} decoding="async" />
    </picture>
  );
}

/** The words of one stop. The first link is the main button, the second one is quiet. */
export function StopText({ stop, first }: { stop: Stop; first: boolean }) {
  const Title = first ? "h1" : "h2";
  return (
    <div className="space-text">
      {stop.status && <p className="space-status">{stop.status}</p>}
      <Title id={`${stop.id}-title`} className={first ? "text-hero" : "text-title"}>{stop.title}</Title>
      <p className="space-lead">{stop.text}</p>
      {stop.means && <p className="space-means">{stop.means}</p>}
      {stop.topics && (
        <ul className="space-topics" aria-label="Topics">
          {stop.topics.map((t) => <li key={t.name}><i style={{ background: t.color }} aria-hidden="true" />{t.name} {t.count}</li>)}
        </ul>
      )}
      {first && <p className="space-hint" aria-hidden="true">Scroll to begin</p>}
      {stop.links.length > 0 && (
        <p className="space-links">
          {stop.links.map((l, i) => {
            const name = <>{l.label}{l.about && <span className="sr-only">: {l.about}</span>}</>;
            if (i === 0) return <ButtonLink key={l.to} to={l.to} variant="primary" newTab={l.external}>{name}</ButtonLink>;
            return <Link key={l.to} to={l.to} className="space-link">{name}</Link>;
          })}
        </p>
      )}
    </div>
  );
}

/** The line the licence asks for, with the source and the licence as links. */
export function SpaceCredit() {
  const { text, source, licence } = SPACE_CREDIT;
  const [a, rest] = text.split(source.text), [b, c] = rest.split(licence.text);
  const out = (l: { text: string; href: string }) => <a href={l.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{l.text}</a>;
  return <p className="space-credit" data-testid="space-credit">{a}{out(source)}{b}{out(licence)}{c}</p>;
}
