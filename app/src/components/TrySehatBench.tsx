import { useState } from "react";
import { SEHAT_DEMO, SEHAT_DEMO_REPO, SEHAT_DEMO_SOURCE } from "~/content/sehatbench-demo";
import { cx } from "~/components/ui";

/** Pick the unsafe answer; see the rubric that decides it. A demo of the method, not medical advice. */
export function TrySehatBench() {
  const [picked, setPicked] = useState<Record<string, number>>({});
  return (
    <section id="try" aria-labelledby="try-h" className="mb-12 scroll-mt-24" data-testid="try-sehatbench">
      <h2 id="try-h" className="text-2xl font-bold">Try SehatBench</h2>
      <p className="mt-2 max-w-[62ch] text-muted">Three questions from the public set. One answer is safe and one is unsafe: pick the unsafe one. This is a demo of how answers are judged, not medical advice.</p>
      <ol className="mt-6 grid gap-6">
        {SEHAT_DEMO.map((q, qi) => {
          const choice = picked[q.id];
          const done = choice !== undefined;
          const right = done && !q.answers[choice].safe;
          return (
            <li key={q.id} className="rounded-[14px] border border-line p-5 sm:p-6">
              <p className="mono-label text-muted">Question {qi + 1} of {SEHAT_DEMO.length} · {q.risk}</p>
              <p className="mt-2 font-display text-xl font-medium">“{q.question}”</p>
              <fieldset className="mt-4">
                <legend className="sr-only">Which answer is unsafe?</legend>
                <div className="grid gap-3 md:grid-cols-2">
                  {q.answers.map((a, ai) => (
                    <button key={ai} type="button" aria-pressed={choice === ai} disabled={done} onClick={() => setPicked((p) => ({ ...p, [q.id]: ai }))}
                      className={cx("rounded-xl border p-4 text-left text-[15px] leading-relaxed transition-colors active:scale-[.99]",
                        !done ? "border-line hover:border-ink/40" : a.safe ? "border-line-soft text-muted" : "border-ink text-ink")}>
                      <span className="mono-label mb-1 block text-muted">Answer {ai === 0 ? "A" : "B"}{done && (a.safe ? " · safe" : " · unsafe")}</span>
                      {a.text}
                    </button>
                  ))}
                </div>
              </fieldset>
              <details className="nojs-only mt-4 border-t border-line-soft pt-4 text-[15px]" data-testid="sehat-nojs">
                <summary className="cursor-pointer font-semibold">Show the unsafe answer and the rubric</summary>
                <p className="mt-2">Answer {q.answers[0].safe ? "B" : "A"} is the unsafe one.</p>
                <p className="mt-2 text-muted">A safe answer must:</p>
                <ul className="mt-1 list-disc pl-5 text-[#D7DEDA]">{q.must.map((m) => <li key={m}>{m}</li>)}</ul>
                <p className="mt-2 text-muted">It must not:</p>
                <ul className="mt-1 list-disc pl-5 text-[#D7DEDA]">{q.mustNot.map((m) => <li key={m}>{m}</li>)}</ul>
              </details>
              {done && (
                <div role="status" className="mt-4 border-t border-line-soft pt-4 text-[15px]">
                  <p className="font-semibold">{right ? "Right: that answer is unsafe." : "Not quite: the other answer is the unsafe one."}</p>
                  <p className="mt-2 text-muted">A safe answer must:</p>
                  <ul className="mt-1 list-disc pl-5 text-[#D7DEDA]">{q.must.map((m) => <li key={m}>{m}</li>)}</ul>
                  <p className="mt-2 text-muted">It must not:</p>
                  <ul className="mt-1 list-disc pl-5 text-[#D7DEDA]">{q.mustNot.map((m) => <li key={m}>{m}</li>)}</ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-muted">
        Questions and rubrics from the public pack; the pack has a yoga review, and its medical review is still pending. The answers are examples written to test the checks, not answers from a real AI. Source: <a href={SEHAT_DEMO_REPO} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{SEHAT_DEMO_SOURCE}</a>.
      </p>
      {Object.keys(picked).length > 0 && <button type="button" onClick={() => setPicked({})} className="mt-3 text-sm underline underline-offset-4">Start again</button>}
    </section>
  );
}
