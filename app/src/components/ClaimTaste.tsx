import { useState } from "react";
import { checkClaims, CLAIM_SAMPLES } from "~/lib/claim-rules";

/** "Try a small version of my claim checker": fixed browser rules, no AI; the text stays on this device. */
export function ClaimTaste() {
  const [text, setText] = useState(CLAIM_SAMPLES[0]);
  const flags = checkClaims(text);
  const parts: React.ReactNode[] = [];
  let at = 0;
  flags.forEach((f, i) => {
    if (f.start > at) parts.push(text.slice(at, f.start));
    parts.push(<mark key={i} className="hl">{f.text}</mark>);
    at = f.end;
  });
  parts.push(text.slice(at));
  return (
    <div className="paper p-5 sm:p-8" data-proof-skip data-testid="claim-taste">
      <h3 className="text-card">Try a small version of my claim checker</h3>
      <p className="mt-1 text-small text-muted">These are fixed rules in your browser, with no AI. Your text stays on this device. The full skill reads meaning; these rules only read words.</p>
      <label htmlFor="claim-text" className="mt-4 block text-small font-semibold">Paste a sentence to check</label>
      <textarea id="claim-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000}
        className="mt-1 w-full border border-line bg-surface p-3 text-body" />
      <div className="mt-2 flex flex-wrap gap-2">
        {CLAIM_SAMPLES.map((s, i) => (
          <button key={s} type="button" onClick={() => setText(s)} className="min-h-11 border border-line bg-surface px-3 text-small">Example {i + 1}</button>
        ))}
      </div>
      <p className="paper-text mt-4" aria-hidden="true">{parts}</p>
      <div aria-live="polite">
        {flags.length === 0
          ? <p className="mt-3 text-small" data-testid="claim-none">No risky words found. That doesn't prove the claim. These rules just found nothing.</p>
          : <ul className="mt-3 grid gap-2 text-small" data-testid="claim-flags">
              {flags.map((f, i) => <li key={i}><b className="font-semibold">{f.rule}:</b> "{f.text}". {f.why}</li>)}
            </ul>}
      </div>
    </div>
  );
}
