import { useState } from "react";
import { Link } from "react-router";
import { checkFit, mine, type Match } from "~/lib/fit";
import { Container } from "~/components/ui";
import { seo } from "~/lib/meta";

export const meta = () => seo("Check my fit", "Paste a job description. See which requirements my work supports, and which it doesn't. Nothing is sent or saved.", "/fit");

const GROUPS: { level: Match["level"]; title: string; note: string }[] = [
  { level: "work", title: "Evidence in my work", note: "Each links to the project or role that shows it." },
  { level: "part", title: "Partly", note: "Each line says what I have and what I don't." },
  { level: "cv", title: "On my CV, no level given", note: "My CV lists these. No project here shows how well I know them, so ask me." },
  { level: "case-studies", title: "Seen only in my case studies", note: "I studied these in other companies' products. I didn't ship them." },
  { level: "none", title: "No evidence on this site", note: "My work here doesn't show these. Ask me about them." },
];

export default function Fit() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Match[] | null>(null);
  return (
    <Container className="py-14">
      <h1 className="font-display text-title">Check my fit</h1>
      <p className="mt-4 max-w-[62ch] text-lead text-muted">
        Paste a job description. You'll see which requirements my work supports, with links, and which it doesn't. There's no score.
      </p>
      <p className="mt-3 max-w-[62ch] text-small text-ink">This runs in your browser. What you paste isn't sent, saved or tracked.</p>

      <p className="nojs-only mt-8 max-w-[62ch] rounded-[14px] border border-line p-5 text-small" data-testid="fit-nojs">
        This tool needs JavaScript, and it's off. The <Link to="/skills" className="underline underline-offset-4">Skills page</Link> shows the same work without it.
      </p>

      <form className="js-only mt-8" onSubmit={(e) => { e.preventDefault(); setResult(checkFit(text)); }}>
        <label htmlFor="jd" className="mono-label text-muted">Job description</label>
        <textarea id="jd" value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder="Paste the requirements or the whole posting here"
          className="field mt-2 min-h-[220px] w-full resize-y py-3" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!text.trim()} data-press className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 text-small font-semibold text-bg transition-transform active:scale-[.97] disabled:opacity-50">Check requirements</button>
          {!text.trim() && <span className="text-small text-muted" data-testid="fit-hint">Paste some text first.</span>}
          {result && <button type="button" onClick={() => { setText(""); setResult(null); }} className="inline-flex min-h-11 items-center rounded-lg border border-line px-5 text-small">Clear</button>}
        </div>
      </form>

      <div aria-live="polite">
        {result && !result.length && <p className="mt-10 text-lead">No requirement lines found. Paste the list of requirements, one per line.</p>}
        {result && result.length > 0 && (
          <div className="mt-12 grid gap-12">
            <p className="text-muted">{result.length} requirements read: {GROUPS.map((g) => `${result.filter((m) => m.level === g.level).length} ${g.title[0].toLowerCase()}${g.title.slice(1)}`).filter((x) => !x.startsWith("0 ")).join("; ")}.</p>
            {GROUPS.map((g) => {
              const items = result.filter((m) => m.level === g.level);
              if (!items.length) return null;
              return (
                <section key={g.level} aria-labelledby={`fit-${g.level}`}>
                  <h2 id={`fit-${g.level}`} className="font-display text-section">{g.title} <span className="mono-label text-muted">{items.length}</span></h2>
                  <p className="mt-1 text-small text-muted">{g.note}</p>
                  <ul className="mt-5 divide-y divide-line-soft border-y border-line-soft">
                    {items.map((m) => (
                      <li key={m.requirement} className="py-4">
                        <p className="text-small text-ink">{m.requirement}</p>
                        {m.skills.length > 0 && <p className="mono-label mt-2 text-muted">Matched: {m.skills.map((s) => s.name).join(", ")}</p>}
                        {m.note && <p className="mt-2 text-small text-muted">{mine(m.note)}</p>}
                        {m.links.length > 0 && (
                          <ul className="mt-2 grid gap-1">
                            {m.links.map((l) => <li key={l.to} className="text-small"><Link to={l.to} className="text-ink underline underline-offset-4">{l.label}</Link> <span className="text-muted">{mine(l.note)}</span></li>)}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </Container>
  );
}
