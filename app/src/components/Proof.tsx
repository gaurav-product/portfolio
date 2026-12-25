import { useId, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { proof, markPlaces, anchorOf, proofHref, LABELS, type ProofLabel } from "~/content/proof";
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
        {p.href && <ProofLink href={p.href} className="mt-3 font-medium">{p.source ?? "Open the proof"}</ProofLink>}
        {p.also && <ProofLink href={p.also.href} className="mt-2">{p.also.text}</ProofLink>}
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

/** A proof link: public pages open in a new tab, files and pages on this site open here. */
export function ProofLink({ href, className = "", children }: { href: string; className?: string; children: ReactNode }) {
  const out = /^https?:/.test(href);
  return (
    <a href={proofHref(href)} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex items-center gap-1.5 underline underline-offset-4 ${className}`}>
      {children}{out && <Icon name="external" size={16} />}
    </a>
  );
}

/** One quiet line near the first mark on a page, so a visitor knows what the dots are. */
export function ProofHint({ className = "" }: { className?: string }) {
  return <p className={`flex items-center gap-2 text-sm text-muted ${className}`} data-proof-hint><ProofGlyph label="public" />{PROOF_HINT}</p>;
}
export const PROOF_HINT = "Tap a dot to see the proof.";

/** Text with a mark right after the words each proof entry matches, plus any ids given at the end. */
export function Proved({ children, ids = [] }: { children: string; ids?: string[] }): ReactNode {
  const places = markPlaces(children, ids);
  const parts: ReactNode[] = [];
  let from = 0;
  for (const { at, id } of places) {
    // the last word before a mark stays on its line with the mark, so a mark never starts the next line
    const text = children.slice(from, at), cut = text.search(/\S+$/);
    if (cut > 0) parts.push(text.slice(0, cut));
    parts.push(<span key={id} className="whitespace-nowrap">{cut >= 0 ? text.slice(cut) : ""}<ProofMark id={id} /></span>);
    from = at;
  }
  parts.push(children.slice(from));
  return <>{parts}</>;
}
