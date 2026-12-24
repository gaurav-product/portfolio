import { useState } from "react";
import { Link } from "react-router";
import { checkFit, type Match } from "~/lib/fit";
import { Container } from "~/components/ui";
import { seo } from "~/lib/meta";

export const meta = () => seo("Check my fit", "Paste a job description and see which requirements have evidence in my work, with links, and which do not. Runs in your browser; nothing is sent or saved.", "/fit");

const GROUPS: { level: Match["level"]; title: string; note: string }[] = [
  { level: "work", title: "Evidence in my work", note: "Each links to the project or role that shows it." },
  { level: "case-studies", title: "Seen only in my case studies", note: "Analysis of other companies' products, not work I shipped." },
  { level: "none", title: "No evidence on this site", note: "Not shown in my work here. Ask me about these directly." },
];

export default function Fit() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Match[] | null>(null);
  return (
    <Container className="py-14">
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Check my fit</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
        Paste a job description. Each requirement is matched against my skills library and shown with the work that backs it, or marked as not evidenced. There is no score.
      </p>
      <p className="mt-3 max-w-[62ch] text-[15px] text-ink">This runs entirely in your browser. What you paste is not sent anywhere, not saved and not tracked.</p>

      <p className="nojs-only mt-8 max-w-[62ch] rounded-[14px] border border-line p-5 text-[15px] leading-relaxed" data-testid="fit-nojs">
        The matcher runs in your browser, so it needs JavaScript, which is off. The <Link to="/skills" className="underline underline-offset-4">skills library</Link> lists
        every skill with the work that backs it and works without it.
      </p>

      <form className="js-only mt-8" onSubmit={(e) => { e.preventDefault(); setResult(checkFit(text)); }}>
        <label htmlFor="jd" className="mono-label text-muted">Job description</label>
        <textarea id="jd" value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder="Paste the requirements or the whole posting here"
          className="field mt-2 min-h-[220px] w-full resize-y py-3 leading-relaxed" />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="submit" disabled={!text.trim()} data-press className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-[15px] font-semibold text-bg transition-transform active:scale-[.97] disabled:opacity-50">Check requirements</button>
          {result && <button type="button" onClick={() => { setText(""); setResult(null); }} className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-[15px]">Clear</button>}
        </div>
      </form>

      <div aria-live="polite">
        {result && !result.length && <p className="mt-10 text-lg">No requirement lines found. Paste the list of requirements, one per line.</p>}
        {result && result.length > 0 && (
          <div className="mt-12 grid gap-12">
            <p className="text-muted">{result.length} requirements read: {GROUPS.map((g) => `${result.filter((m) => m.level === g.level).length} ${g.title.toLowerCase()}`).join(", ")}.</p>
            {GROUPS.map((g) => {
              const items = result.filter((m) => m.level === g.level);
              if (!items.length) return null;
              return (
                <section key={g.level} aria-labelledby={`fit-${g.level}`}>
                  <h2 id={`fit-${g.level}`} className="font-display text-3xl font-bold">{g.title} <span className="mono-label text-muted">{items.length}</span></h2>
                  <p className="mt-1 text-sm text-muted">{g.note}</p>
                  <ul className="mt-5 divide-y divide-line-soft border-y border-line-soft">
                    {items.map((m) => (
                      <li key={m.requirement} className="py-4">
                        <p className="text-[16px] text-ink">{m.requirement}</p>
                        {m.skills.length > 0 && <p className="mono-label mt-2 text-muted">Matched: {m.skills.map((s) => s.name).join(", ")}</p>}
                        {m.links.length > 0 && (
                          <ul className="mt-2 grid gap-1">
                            {m.links.map((l) => <li key={l.to} className="text-[15px]"><Link to={l.to} className="text-ink underline underline-offset-4">{l.label}</Link> <span className="text-muted">— {l.note}</span></li>)}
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
