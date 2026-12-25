import { useId, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { proof, proofsIn, anchorOf, LABELS, type ProofLabel } from "~/content/proof";
import { Icon } from "./Icon";

/** The label's glyph: filled for Public proof, half for On request, a ring for My word, dashed for Not proven. */
export function ProofGlyph({ label, className = "" }: { label: ProofLabel; className?: string }) {
  return <span aria-hidden="true" className={`proof-glyph proof-glyph--${label} ${className}`} />;
}

/** A small quiet mark beside a claim. Tapping it (or Enter, Space) opens a paper slip with the proof link, the
 *  date it was checked and what it does not show. The browser's popover handles Esc, tapping outside and focus
 *  order. Phrasing content only, so it can sit inside a sentence, a heading or a list item. */
export function ProofMark({ id }: { id: string }) {
  const p = proof(id);
  const slip = `proof-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const name = LABELS[p.label].name;
  const anchor = { anchorName: `--${slip}` } as CSSProperties;
  const anchored = { positionAnchor: `--${slip}` } as CSSProperties;
  return (
    <>
      <button type="button" popoverTarget={slip} data-proof={id} className="proof-mark" style={anchor}
        aria-label={`Proof: ${name}`} title={name}>
        <ProofGlyph label={p.label} />
      </button>
      <span popover="auto" id={slip} data-proof-slip role="dialog" aria-label={`Proof for: ${p.claim}`} className="proof-slip" style={anchored}>
        <span className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-medium"><ProofGlyph label={p.label} />{name}</span>
          <button type="button" popoverTarget={slip} popoverTargetAction="hide" className="proof-close" aria-label="Close">
            <Icon name="close" size={18} />
          </button>
        </span>
        <span className="mt-2 block">{p.claim}</span>
        {p.href && (
          <a href={p.href} {...(p.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-3 inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
            {p.source ?? "Open the proof"}{p.href.startsWith("http") && <Icon name="external" size={16} />}
          </a>
        )}
        {!p.href && p.source && <span className="mt-3 block">{p.source}</span>}
        <span className="proof-muted mt-3 block">What it does not show: {p.limit}</span>
        <span className="proof-muted mt-2 flex flex-wrap items-center justify-between gap-2">
          <span>Checked {p.checked}</span>
          <Link to={`/proof#${anchorOf(p.id)}`} className="underline underline-offset-4">Every claim and its proof</Link>
        </span>
      </span>
    </>
  );
}

/** Text followed by a mark for each proof entry whose words it contains, plus any ids given. */
export function Proved({ children, ids = [] }: { children: string; ids?: string[] }): ReactNode {
  const all = [...new Set([...proofsIn(children).map((p) => p.id), ...ids])];
  return <>{children}{all.map((id) => <ProofMark key={id} id={id} />)}</>;
}
