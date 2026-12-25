import { asset } from "~/lib/meta";
import { Proved, ProofMark } from "./Proof";

/** "From research to product", told with one real example: CareConnect. Every line comes from the CareConnect
 *  repo (docs/01-problem, 02-research/evidence-index, 03-strategy/opportunity-analysis, 04-product/prd,
 *  06-metrics). The notes are desk research from graded sources, paraphrased: the repo says no interviews have
 *  been run, so there are no user quotes here.
 *  On wide screens homeMotion pins this list once and, as the visitor scrolls, copies of the notes travel onto
 *  their theme slots, the PRD fills in and the screen is revealed. Phones, reduced motion and no JavaScript get
 *  these four still steps. */
export const STEPS = [
  { id: "note", label: "Research notes", title: "Notes, each tied to a source",
    text: "Desk research from 23 sources, each graded by how far it can be trusted. No interviews yet: they are the next step." },
  { id: "theme", label: "Themes", title: "Themes, with a verdict",
    text: "The notes grouped into problems. Finding an attendant was rejected as the core problem; proof of care and continuity were kept." },
  { id: "requirement", label: "One-page PRD", title: "A one-page PRD",
    text: "Problem, user, what must ship, one success metric and what is out of scope." },
  { id: "screen", label: "Product screen", title: "Something to test",
    text: "A working MVP on demo data: the family sees what was expected, what happened and what was missed." },
] as const;

export const R2P = {
  notes: [
    { id: "supply", source: "S14", grade: "C", short: "Supply is fast",
      text: "Supply is fast. Providers, local agencies and the hospital desk can place an attendant within a day." },
    { id: "handover", source: "S16", grade: "C", short: "No handover",
      text: "When the attendant changes there is no written handover, so the care plan starts again from day one." },
    { id: "unseen", source: "S9", grade: "C", short: "Care can't be seen",
      text: "Nobody can see whether the day's care happened. Problems can go unnoticed for months." },
  ],
  themes: [
    { title: "Finding an attendant", verdict: "Rejected as the core problem", kept: false, notes: ["supply"] },
    { title: "Proof of care, and continuity when the attendant changes", verdict: "Accepted, reframed", kept: true, notes: ["unseen", "handover"] },
  ],
  prd: [
    { h: "Problem", v: "Families can find an attendant in a day. They can't see whether the right care happened, or keep the plan when the attendant changes." },
    { h: "User", v: "A family member who is not in the room, in the first 30 days after a hospital discharge." },
    { h: "Must ship", v: "A care plan from a discharge template, a shift log with a reason for anything not done, alerts the family must close, a handover pack." },
    { h: "Success metric", v: "Documented care days per active patient per week." },
    { h: "Out of scope", v: "In-app chat, never. Attendant ratings, later." },
  ],
  screen: { src: "/screenshots/careconnect--02-family-dashboard-panel.webp", alt: "CareConnect family dashboard with repository demo data",
    caption: "CareConnect · working MVP · repository demo data · no users yet" },
} as const;

type StepId = (typeof STEPS)[number]["id"];
const noteById = (id: string) => R2P.notes.find((n) => n.id === id)!;

function Visual({ id }: { id: StepId }) {
  if (id === "note") return (
    <div className="relative grid gap-2.5" data-notes>
      {R2P.notes.map((n) => (
        <div key={n.id} data-flip="item" data-note={n.id} className="paper rounded-none px-3.5 py-3">
          <p className="tabular-nums text-sm text-paper-muted">Source {n.source} · grade {n.grade}</p>
          <p className="mt-1.5 text-sm leading-snug">{n.text}</p>
        </div>
      ))}
    </div>
  );
  if (id === "theme") return (
    <div className="grid gap-3">
      {R2P.themes.map((t) => (
        <div key={t.title} className="rounded-lg border border-line-soft bg-raise/40 p-3.5">
          <p className="font-display text-sm font-bold leading-snug">{t.title}</p>
          <p className="mt-1 text-sm">{t.kept ? <span className="hl">{t.verdict}</span> : <span className="text-muted line-through decoration-dim">{t.verdict}</span>}</p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label={`Notes behind: ${t.title}`}>
            {t.notes.map((nid) => { const n = noteById(nid); return (
              <li key={nid} data-slot={nid} className="rounded-none border border-line px-2 py-1 tabular-nums text-sm text-muted">{n.source} · {n.short}</li>
            ); })}
          </ul>
        </div>
      ))}
    </div>
  );
  if (id === "requirement") return (
    <div className="paper rounded-none p-4" data-proof-scope>
      <p className="tabular-nums text-sm text-paper-muted">One-page PRD · CareConnect<ProofMark id="project:careconnect" /></p>
      <dl className="mt-2.5 grid gap-2">
        {R2P.prd.map((r) => (
          <div key={r.h} data-prd-row className="border-t border-paper-rule pt-2 first:border-0 first:pt-0">
            <dt className="tabular-nums text-sm text-paper-muted">{r.h}</dt>
            <dd className="mt-0.5 text-sm leading-snug">{r.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <figure className="overflow-hidden rounded-lg border border-line-soft" data-screen>
      <img src={asset(R2P.screen.src)} alt={R2P.screen.alt} width={1280} height={800} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
      <figcaption className="border-t border-line-soft px-3 py-1.5 text-sm text-dim">{R2P.screen.caption}</figcaption>
    </figure>
  );
}

export function ResearchToProduct() {
  return (
    <>
      {/* phones: one swipe row (the next step peeks in), so the story stays whole without 2,000 px of scrolling */}
      <p className="mb-3 text-sm text-muted sm:hidden" aria-hidden="true">Swipe sideways to follow the four steps.</p>
      <ol tabIndex={0} aria-label="From research to product, in four steps" data-testid="research-to-product"
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] focus-visible:outline-offset-4 sm:mx-0 sm:grid sm:snap-none sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-2 xl:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.id} data-step={s.id} className="flex w-[84%] shrink-0 snap-start flex-col rounded-2xl border border-line-soft bg-surface/60 p-5 sm:w-auto">
          <p className="flex items-center gap-3 tabular-nums text-sm text-dim"><span data-proof-skip className="text-ink">0{i + 1}</span>{s.label}</p>
          <div className="mt-4"><Visual id={s.id} /></div>
          <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted"><Proved>{s.text}</Proved></p>
        </li>
      ))}
      </ol>
    </>
  );
}
