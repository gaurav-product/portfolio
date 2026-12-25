import { useSearchParams } from "react-router";
import { PROOF, LABELS, counts, anchorOf, type ProofLabel, type ProofTopic } from "~/content/proof";
import { PageHero, Container, cx } from "~/components/ui";
import { ProofGlyph } from "~/components/Proof";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";

const ORDER: ProofLabel[] = ["public", "request", "word", "unproven"];
const TOPICS: { id: ProofTopic; name: string }[] = [
  { id: "ai", name: "AI" }, { id: "product", name: "Product" }, { id: "research", name: "Research" }, { id: "learning", name: "Learning" },
];
const ALL = counts();

export const meta = () => seo("Proof",
  `Every claim on this site and its proof: ${ALL.public} with public proof, ${ALL.request} on request, ${ALL.word} on my word and ${ALL.unproven} not proven.`, "/proof");

/** /proof: every claim in one table, filtered by label and topic. The weak ones stay in the count and the list. */
export default function ProofPage() {
  const [q, setQ] = useSearchParams();
  const label = ORDER.find((l) => l === q.get("label")) ?? null;
  const topic = TOPICS.find((t) => t.id === q.get("topic"))?.id ?? null;
  const set = (k: "label" | "topic", v: string | null) => {
    const next = new URLSearchParams(q);
    if (v && q.get(k) !== v) next.set(k, v); else next.delete(k);
    setQ(next, { replace: true, preventScrollReset: true });
  };
  const rows = PROOF.filter((p) => (!label || p.label === label) && (!topic || p.topic === topic));
  const chip = (k: "label" | "topic", id: string, text: string, on: boolean) => (
    <button key={id} type="button" aria-pressed={on} onClick={() => set(k, id)}
      className={cx("min-h-11 rounded-[10px] border px-3.5 text-sm transition-colors",
        on ? "border-ink bg-ink font-semibold text-bg" : "border-line text-ink hover:border-ink/50")}>
      {text}
    </button>
  );

  return (
    <>
      <PageHero eyebrow="Proof" title="Every claim and its proof"
        intro="Open the proof next to any claim. If I can't prove it, the label says so. My CV is not proof: a claim needs something you can open, or it says it is my word." />
      <Container wide className="pb-20">
        <section aria-labelledby="count-h" data-proof-skip>
          <h2 id="count-h" className="sr-only">How many claims have each label</h2>
          <dl className="grid gap-px overflow-hidden border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4" data-testid="proof-counts">
            {ORDER.map((l) => (
              <div key={l} className="bg-white p-5">
                <dt className="flex items-center gap-2 font-medium"><ProofGlyph label={l} />{LABELS[l].name}</dt>
                <dd className="mt-2 font-display text-5xl font-bold tabular-nums" data-label-count={l}>{ALL[l]}</dd>
                <dd className="mt-2 text-sm text-muted">{LABELS[l].meaning}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">{PROOF.length} claims in all, checked {PROOF[0].checked}. A weekly check opens every link and reports the broken ones.</p>
        </section>

        <section aria-labelledby="list-h" className="mt-12" data-proof-skip>
          <h2 id="list-h" className="text-2xl font-semibold">All claims</h2>
          <div className="mt-4 grid gap-3">
            <div role="group" aria-label="Filter by label" className="flex flex-wrap gap-2">
              {chip("label", "all", "Every label", !label)}
              {ORDER.map((l) => chip("label", l, `${LABELS[l].name} (${ALL[l]})`, label === l))}
            </div>
            <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
              {chip("topic", "all", "Every topic", !topic)}
              {TOPICS.map((t) => chip("topic", t.id, t.name, topic === t.id))}
            </div>
          </div>
          <p role="status" className="mt-4 text-sm text-muted">{rows.length} of {PROOF.length} claims shown</p>

          <div className="mt-3 overflow-x-auto border border-line-soft bg-white">
            <table className="w-full min-w-[44rem] border-collapse text-left text-sm" data-testid="proof-table">
              <caption className="sr-only">Every claim, its label, its proof and what the proof does not show</caption>
              <thead>
                <tr className="border-b border-line-soft">
                  <th scope="col" className="w-[34%] p-3 font-semibold">Claim</th>
                  <th scope="col" className="w-[14%] p-3 font-semibold">Label</th>
                  <th scope="col" className="w-[20%] p-3 font-semibold">Proof</th>
                  <th scope="col" className="p-3 font-semibold">What it does not show</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} id={anchorOf(p.id)} className="scroll-mt-24 border-b border-line-soft align-top last:border-0 target:bg-[#B7FF35]/40">
                    <th scope="row" className="p-3 font-normal text-ink">{p.claim}</th>
                    <td className="p-3"><span className="inline-flex items-center gap-2"><ProofGlyph label={p.label} />{LABELS[p.label].name}</span></td>
                    <td className="p-3">
                      {p.href
                        ? <a href={p.href} {...(p.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="inline-flex items-center gap-1 underline underline-offset-4">{p.source ?? "Open"}{p.href.startsWith("http") && <Icon name="external" size={14} />}</a>
                        : <span className="text-muted">{p.source ?? "Nothing to open yet"}</span>}
                    </td>
                    <td className="p-3 text-muted">{p.limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </Container>
    </>
  );
}
