/** The parts of one reply: the project card, the evidence, and the link buttons. */
import { Link } from "react-router";
import { FRAMES } from "~/content/frames";
import { asset } from "~/lib/meta";
import { track } from "~/lib/analytics";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import type { GuideLink, GuideReply, ProjectCard } from "./brain/types";

/**
 * Short answer first. A project answer opens with one line (name, dates, status) and the card;
 * the problem, his part, the decision and the result are the evidence, one tap away.
 * Every other answer is already short, and its links are the evidence.
 */
export function splitReply(r: GuideReply): { short: string; more: string } {
  if (r.compare) return { short: r.text.split("\n")[0], more: "" };
  if (r.kind !== "answer" || !r.card) return { short: r.text, more: "" };
  const [first, ...rest] = r.text.split("\n");
  // the card under it says the status: once is enough
  const at = first.search(/ (Status|स्थिति): /);
  return at < 0 ? { short: first, more: rest.join("\n").trim() } : { short: first.slice(0, at), more: [first.slice(at + 1), ...rest].join("\n").trim() };
}

const CHIP = "os-chip inline-flex items-center gap-1.5";

export function LinkChip({ link, primary, main, children }: { link: GuideLink; primary?: boolean; main?: boolean; children?: React.ReactNode }) {
  const cls = cx(CHIP, primary && "font-semibold", main && "os-main");
  const label = children ?? link.label;
  return /^https?:/.test(link.to)
    ? <a data-turn-link href={link.to} target="_blank" rel="noopener noreferrer" onClick={() => track("guide_navigate")} className={cls}>{label}<Icon name="external" size={12} /><span className="sr-only"> (opens in a new tab)</span></a>
    : <Link data-turn-link to={link.to} onClick={() => track("guide_navigate")} className={cls}>{label}<Icon name="arrow" size={12} /></Link>;
}

/** A project answer as a small card: a real screenshot when one exists, the status, "Try it" when a live demo exists.
 *  On a wide screen the picture is small and on the left, so both buttons show without scrolling. */
export function ProjectCardView({ card }: { card: ProjectCard }) {
  const f = FRAMES[card.slug];
  return (
    <div className="os-card mt-3 overflow-hidden rounded-2xl border border-line bg-surface" data-testid="oz-card">
      {f
        ? <img src={asset(f.small)} alt={f.alt} width={800} height={500} decoding="async" className="os-card-shot block w-full object-cover object-top" />
        : <p className="border-b border-line-soft px-4 py-2 text-small text-muted">No public screenshot</p>}
      <div className="os-card-words p-4">
        <p className="text-card text-ink">{card.name}</p>
        <p className="mt-0.5 text-small text-muted">{card.status.replace(/^./, (c) => c.toUpperCase())}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {card.tryIt && <LinkChip link={card.tryIt} main>Try it</LinkChip>}
          <LinkChip link={{ label: "Open project", to: card.to }} main={!card.tryIt}>Open project</LinkChip>
        </div>
      </div>
    </div>
  );
}

/** "Show me the evidence": the details and the links behind a short answer. */
export function Evidence({ more, links, proof, children }: { more: string; links: GuideLink[]; proof?: React.ReactNode; children: (text: string) => React.ReactNode }) {
  if (!more && !links.length && !proof) return null;
  return (
    <details className="group mt-2.5" data-testid="oz-evidence">
      <summary data-turn-link className={cx(CHIP, "w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
        <Icon name="evidence" size={13} />
        <span className="group-open:hidden">Show me the evidence</span>
        <span className="hidden group-open:inline">Hide the evidence</span>
        <Icon name="down" size={12} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="mt-2 border-l-2 border-line pl-3">
        {more && children(more)}
        {proof}
        {!!links.length && <div className={cx("flex flex-wrap gap-1.5", !!(more || proof) && "mt-2.5")}>{links.map((l) => <LinkChip key={l.to} link={l} />)}</div>}
      </div>
    </details>
  );
}
