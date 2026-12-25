import { sentenceLabel } from "~/lib/label";
import { Link } from "react-router";
import { now } from "~/content/now";
import { Icon } from "./Icon";
import { Proved } from "./Proof";

/** Build · Learn · Open source. Used on the homepage and on /now. */
export function NowGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-line-soft bg-line-soft md:grid-cols-3" data-testid="now-grid">
      {now.map((n) => (
        <li key={n.id} className="flex flex-col bg-bg p-6 sm:p-7">
          <p className="label">{n.label}</p>
          <H className="mt-3 font-display text-2xl font-bold">{n.name}</H>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-muted"><Proved>{n.text}</Proved></p>
          <p className="mt-5 tabular-nums text-sm text-dim">{sentenceLabel(n.status)}</p>
          <Link to={n.to} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-green">
            Open {n.name}<Icon name="arrow" size={14} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
