/** Answers as things: a proof card, two products side by side, and a job matched line by line. */
import { useId, useRef, useState } from "react";
import { Link } from "react-router";
import { LABELS, proof, proofHref } from "~/content/proof";
import { ProofGlyph } from "~/components/Proof";
import { checkFit, type Match } from "~/lib/fit";
import { COMPARABLE } from "./brain/checked";
import { EXAMPLE_JOB, LEVELS } from "./brain/job";
import { useGuide } from "./GuideRoot";
import { LinkChip } from "./ReplyParts";
import type { Compare } from "./brain/types";
import { MAIL_BODY, MAIL_SUBJECT, mailLink } from "./jobs";
import { CopyEmail } from "~/components/CopyEmail";
import { profile } from "~/content/profile";
import { track } from "~/lib/analytics";

const CARD = "mt-3 overflow-hidden rounded-2xl border border-line bg-surface text-body";
const MAIN = "os-chip os-main";

/** One claim: its label, the claim, what the proof does not show, and the way to both. */
export function ProofCard({ id }: { id: string }) {
  const { showProof } = useGuide(), p = proof(id);
  return (
    <div className={`${CARD} p-4`} data-testid="oz-proof">
      <p className="flex items-center gap-2 text-small font-semibold text-ink"><ProofGlyph label={p.label} />{LABELS[p.label].name}</p>
      <p className="mt-1.5 text-ink">{p.claim}</p>
      <p className="mt-1.5 text-small text-muted">What it doesn't show: {p.limit}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={MAIN} onClick={() => showProof(id)}>Show me on the page</button>
        {p.href && <LinkChip link={{ label: "Open the proof", to: proofHref(p.href) }} />}
      </div>
    </div>
  );
}

/** Two products, the same facts. A real table, so a screen reader can say which column it is in. */
export function CompareTable({ c }: { c: Compare }) {
  return (
    <div className={CARD} data-testid="oz-compare">
      <table className="w-full table-fixed border-collapse text-left text-small">
        <caption className="sr-only">{c.names.join(" and ")}, the same facts side by side</caption>
        <thead><tr>{c.names.map((n) => <th key={n} scope="col" className="px-4 pb-1 pt-3 align-top text-lead font-semibold text-ink">{n}</th>)}</tr></thead>
        <tbody>
          {c.rows.map(([fact, ...two]) => (
            <tr key={fact} className="border-t border-line-soft align-top">
              {two.map((x, i) => <td key={i} className="break-words px-4 py-2.5 text-ink"><span className="block text-muted">{fact}</span>{fact === "Try it" && c.tryIt[i] ? <span className="mt-1.5 block"><LinkChip link={c.tryIt[i]!}>Try it<span className="sr-only">: {c.names[i]}</span></LinkChip></span> : x}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ComparePick({ onAsk }: { onAsk: (q: string) => void }) {
  const [a, setA] = useState("CareConnect"), [b, setB] = useState("SehatBench");
  const pick = (label: string, v: string, set: (v: string) => void, other: string) => (
    <label className="min-w-0 flex-1 basis-[200px] text-small text-muted">{label}
      <select value={v} onChange={(e) => set(e.target.value)} className="mt-1 block h-11 w-full rounded-[14px] border border-line bg-surface px-3 text-ink">
        {COMPARABLE.map((n) => <option key={n} disabled={n === other}>{n}</option>)}
      </select>
    </label>
  );
  return (
    <form className="mt-3 flex flex-wrap items-end gap-3" data-testid="oz-pick" onSubmit={(e) => { e.preventDefault(); onAsk(`Compare ${a} and ${b}`); }}>
      {pick("First product", a, setA, b)}{pick("Second product", b, setB, a)}
      <button type="submit" className={MAIN}>Compare</button>
    </form>
  );
}

/** The start of an email. It stays in this box until the visitor opens it in their own email app. */
export function MailForm() {
  const [body, setBody] = useState(MAIL_BODY), id = useId();
  return (
    <div className="mt-3" data-testid="oz-mail">
      <label htmlFor={id} className="text-small text-muted">Your email to {profile.contact.email}</label>
      <textarea id={id} value={body} rows={9} onChange={(e) => setBody(e.target.value)} className="field mt-1 block w-full resize-y rounded-[14px] py-2.5 text-body" />
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <a className={`${MAIN} inline-flex items-center`} href={mailLink(profile.contact.email, MAIL_SUBJECT, body)} onClick={() => track("contact_click", { via: "os" })}>Open in my email app</a>
        <CopyEmail />
      </div>
    </div>
  );
}

/** The pasted job stays in this component: it is matched in the browser, and nothing is sent or saved. */
export function JobForm({ onMatch }: { onMatch: (m: Match[]) => void }) {
  const [text, setText] = useState(""), [empty, setEmpty] = useState(false), box = useRef<HTMLTextAreaElement>(null), id = useId();
  return (
    <form className="mt-3" data-testid="oz-job" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) { setEmpty(true); box.current?.focus(); return; } onMatch(checkFit(text)); }}>
      <label htmlFor={id} className="text-small text-muted">Job description</label>
      <textarea id={id} ref={box} value={text} rows={4} onChange={(e) => { setText(e.target.value); setEmpty(false); }} aria-describedby={`${id}-n`}
        className="field mt-1 block w-full resize-y rounded-[14px] py-2.5 text-body" />
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button type="submit" className={MAIN}>Match this job</button>
        <button type="button" className="os-chip" onClick={() => { setText(EXAMPLE_JOB); setEmpty(false); box.current?.focus(); }}>Use an example</button>
        {empty && <span role="alert" className="text-small text-ink">Paste the job first.</span>}
      </div>
      <p id={`${id}-n`} className="mt-2 text-small text-muted">It stays in your browser. Nothing is sent or saved.</p>
    </form>
  );
}

export function JobResult({ job }: { job: Match[] }) {
  return (
    <div className={CARD} data-testid="oz-match">
      {LEVELS.map(({ level, name }) => {
        const rows = job.filter((m) => m.level === level);
        return rows.length > 0 && (
          <section key={level} aria-label={name} className="border-t border-line-soft px-4 py-3 first:border-0">
            <h3 className="text-small font-semibold text-ink">{name}</h3>
            <ul>{rows.map((m) => (
              <li key={m.requirement} className="mt-2">
                <span className="block text-ink">{m.requirement}</span>
                {m.links.slice(0, 2).map((l) => (
                  <span key={l.to} className="mt-1 block text-small text-muted">
                    <Link to={l.to} className="text-ink underline underline-offset-4">{l.label}</Link>: {l.note} <span className="whitespace-nowrap"><ProofGlyph label={l.proof} /> {l.proof === "word" ? "My word, no document yet" : LABELS[l.proof].name}</span>
                  </span>
                ))}
                {m.note && <span className="mt-1 block text-small text-muted">{m.note}</span>}
                {level === "none" && !m.note && <span className="mt-1 block text-small text-muted">Ask Gaurav about this.</span>}
              </li>
            ))}</ul>
          </section>
        );
      })}
    </div>
  );
}
