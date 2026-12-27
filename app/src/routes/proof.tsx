import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { PROOF, LABELS, counts, anchorOf, type ProofLabel, type ProofTopic } from "~/content/proof";
import { Button, PageHero, Container, cx } from "~/components/ui";
import { ProofGlyph, ProofLink } from "~/components/Proof";
import { ProofDots } from "~/components/ProofDots";
import { seo } from "~/lib/meta";

const ORDER: ProofLabel[] = ["public", "request", "word", "unproven"];
const TOPICS: { id: ProofTopic; name: string }[] = [
  { id: "ai", name: "AI" }, { id: "product", name: "Product" }, { id: "research", name: "Research" }, { id: "learning", name: "Learning" },
];
const ALL = counts();
const FIRST = 12; // what the list shows before "Show all"; the rest is in the page, so a link to a claim still works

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
  const { hash } = useLocation();
  const [all, setAll] = useState(false);
  useEffect(() => { if (hash.startsWith("#p-")) setAll(true); }, [hash]);
  useEffect(() => { if (all && hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [all, hash]);
  const short = !all && rows.length > FIRST;
  const chip = (k: "label" | "topic", id: string, text: string, on: boolean) => (
    <button key={id} type="button" aria-pressed={on} onClick={() => set(k, id)}
      className={cx("min-h-11 rounded-full border px-4 text-small transition-colors",
        on ? "border-ink bg-ink font-semibold text-bg" : "border-line text-ink hover:border-ink/50")}>
      {text}
    </button>
  );

  return (
    <>
      <PageHero title="Check my claims"
        intro="Every claim on this site has a label. Where I can't prove something, I say so. My CV doesn't count as proof." />
      <Container wide className="pb-20 pt-6">
        <section aria-labelledby="count-h" data-proof-skip>
          <h2 id="count-h" className="sr-only">How many claims have each label</h2>
          <ProofDots order={ORDER} all={ALL} />
          <p className="mt-4 text-small text-muted">{PROOF.length} claims in all, checked {PROOF[0].checked}. A weekly check opens every link and reports the broken ones.</p>
        </section>

        <section aria-labelledby="list-h" className="mt-16 lg:mt-24" data-proof-skip>
          <h2 id="list-h" className="text-section">All claims</h2>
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
          <p role="status" className="mt-4 text-small text-muted">{short ? FIRST : rows.length} of {PROOF.length} claims shown</p>

          <div className="card mt-4 overflow-x-auto">
            <table className="claims w-full border-collapse text-left text-small" data-short={short || undefined} data-testid="proof-table">
              <caption className="sr-only">Every claim, its label, its proof and what this doesn't prove</caption>
              <thead>
                <tr className="border-b border-line-soft">
                  <th scope="col" className="w-[34%] p-3 font-semibold">Claim</th>
                  <th scope="col" className="w-[14%] p-3 font-semibold">Label</th>
                  <th scope="col" className="w-[20%] p-3 font-semibold">Proof</th>
                  <th scope="col" className="p-3 font-semibold">What this doesn't prove</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} id={anchorOf(p.id)} className="scroll-mt-24 border-b border-line-soft align-top last:border-0 target:bg-raise">
                    <th scope="row" className="px-3 py-3 max-[900px]:py-1 font-normal text-ink">{p.claim}</th>
                    <td data-name="Label" className="px-3 py-3 max-[900px]:py-1"><span className="inline-flex items-center gap-2"><ProofGlyph label={p.label} />{LABELS[p.label].name}</span></td>
                    <td data-name="Proof" className="px-3 py-3 max-[900px]:py-1">
                      {p.href
                        ? <ProofLink href={p.href}>{p.source ?? "Open"}</ProofLink>
                        : <span className="text-muted">{p.source ?? "Nothing to open yet"}</span>}
                      {p.also && <span className="mt-1 block"><ProofLink href={p.also.href}>{p.also.text}</ProofLink></span>}
                    </td>
                    <td data-name="What this doesn't prove" className="px-3 py-3 max-[900px]:py-1 text-muted">{p.limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {short && <Button className="js-only mt-6" icon="down" onClick={() => setAll(true)}>Show all {rows.length} claims</Button>}
        </section>
      </Container>
    </>
  );
}
