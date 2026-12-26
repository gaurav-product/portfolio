import { useState } from "react";
import { PUBLIC_SKILLS, SKILL_INTRO, SKILL_MADE, CREDITED_SKILLS, type PublicSkill } from "~/content/skills-public";
import { ProofMark } from "~/components/Proof";
import { Icon } from "~/components/Icon";

/** Five paper cards. Opening one shows my rule, what Claude produces and a real result, then the full skill text. */
export function SkillCards() {
  return (
    <div className="paper p-5 sm:p-8" data-proof-scope data-testid="skill-cards">
      <p className="paper-text max-w-2xl text-lg leading-relaxed">{SKILL_INTRO}<ProofMark id="skills" /></p>
      <p className="mt-2 text-sm text-muted">{SKILL_MADE}</p>
      <ul className="mt-6 grid gap-3">
        {PUBLIC_SKILLS.map((s) => <SkillCard key={s.id} s={s} />)}
      </ul>
      <p className="mt-6 text-sm text-muted">
        I also use {CREDITED_SKILLS.map((c, i) => <span key={c.name}>{i > 0 && " and "}<b className="font-semibold text-ink">{c.name}</b>, {c.credit}</span>)}. Those are not mine to publish.
      </p>
    </div>
  );
}

function SkillCard({ s }: { s: PublicSkill }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(s.text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <li>
      <details className="group border border-line bg-surface" data-testid="skill-card">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 sm:p-5">
          <span>
            <span className="block text-lg font-semibold text-ink">{s.name}</span>
            <span className="mt-1 block text-sm text-muted">{s.does}</span>
          </span>
          <Icon name="down" className="mt-1 h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line p-4 sm:p-5">
          <dl className="grid gap-4 md:grid-cols-3">
            <div><dt className="text-sm font-semibold text-ink">My rule</dt><dd className="paper-text mt-1 leading-relaxed">{s.rule}</dd></div>
            <div><dt className="text-sm font-semibold text-ink">What Claude produces</dt><dd className="paper-text mt-1 leading-relaxed">{s.produces}</dd></div>
            <div>
              <dt className="text-sm font-semibold text-ink">A real result</dt>
              <dd className="paper-text mt-1 leading-relaxed" data-testid="skill-result">
                {s.result}
                {s.resultHref && <> <a href={s.resultHref} target="_blank" rel="noopener noreferrer" className="font-sans text-sm underline underline-offset-2">{s.resultSource}</a></>}
              </dd>
            </div>
          </dl>
          <details className="mt-5" data-proof-skip>
            <summary className="cursor-pointer text-sm font-semibold underline underline-offset-2">Read the full skill</summary>
            <pre tabIndex={0} aria-label={`Full text of ${s.file}`} className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words border border-line bg-paper p-4 text-[15px] leading-relaxed" data-testid="skill-text">{s.text}</pre>
          </details>
          <button type="button" onClick={copy} className="mt-4 inline-flex min-h-11 items-center gap-2 bg-ink px-4 text-sm font-semibold text-white" data-testid="skill-copy">
            <Icon name="copy" className="h-4 w-4" />{copied ? "Copied" : `Copy ${s.file}`}
          </button>
        </div>
      </details>
    </li>
  );
}
