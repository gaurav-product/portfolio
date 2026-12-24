import { asset } from "~/lib/meta";

/** "From research to product": four still steps. Phase 4 animates them (GSAP ScrollTrigger + Flip) on wide
 *  screens; with reduced motion, without JavaScript and on phones they stay as these four steps.
 *  Neutral labels and placeholder lines only: no invented interview quotes. */
export const STEPS = [
  { id: "note", label: "Interview note", title: "Research notes",
    text: "What people did and said, written down as it happened. 30+ structured interviews at Live Your Best Life; 20+ for Aaroh." },
  { id: "theme", label: "Theme", title: "Themes",
    text: "Notes grouped into patterns, each one labelled with how strong its evidence is." },
  { id: "requirement", label: "Requirement", title: "One-page PRD",
    text: "Problem, users, requirements, a success metric, and what is out of scope." },
  { id: "screen", label: "Product screen", title: "Something to test",
    text: "A screen people can try: Aaroh's 37-screen prototype, CareConnect's working MVP." },
] as const;

const Lines = ({ n, w = ["92%", "78%", "86%", "64%"] }: { n: number; w?: string[] }) => (
  <span className="grid gap-2">{Array.from({ length: n }, (_, i) => <span key={i} className="h-1.5 rounded-full bg-line" style={{ width: w[i % w.length] }} />)}</span>
);

function Visual({ id }: { id: (typeof STEPS)[number]["id"] }) {
  if (id === "note") return (
    <span className="grid gap-3">
      {[0, 1, 2].map((i) => <span key={i} data-flip="item" className="block rounded-lg border border-line-soft bg-raise p-3"><span className="mb-2 block font-mono text-[10px] uppercase tracking-[.12em] text-dim">Interview note {i + 1}</span><Lines n={2} /></span>)}
    </span>
  );
  if (id === "theme") return (
    <span className="grid gap-3">
      {[0, 1].map((t) => (
        <span key={t} className="block rounded-lg border border-line-soft p-3">
          <span className="mb-2 block font-mono text-[10px] uppercase tracking-[.12em] text-dim">Theme {String.fromCharCode(65 + t)}</span>
          <span className="flex gap-2">{[0, 1, 2].slice(0, 3 - t).map((i) => <span key={i} data-flip="item" className="h-6 flex-1 rounded-md bg-raise" />)}</span>
        </span>
      ))}
    </span>
  );
  if (id === "requirement") return (
    <span className="block rounded-lg border border-line-soft bg-raise p-4">
      {["Problem", "Users", "Requirement", "Success metric", "Out of scope"].map((h, i) => (
        <span key={h} className="mb-2.5 block last:mb-0"><span className="block font-mono text-[10px] uppercase tracking-[.12em] text-dim">{h}</span>{i < 3 && <span className="mt-1.5 block"><Lines n={1} w={["70%", "55%", "80%"].slice(i)} /></span>}</span>
      ))}
    </span>
  );
  return (
    <figure className="overflow-hidden rounded-lg border border-line-soft">
      <img src={asset("/screenshots/careconnect--02-family-dashboard-panel.webp")} alt="CareConnect family dashboard, repository demo data" width={1280} height={800} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
      <figcaption className="border-t border-line-soft px-3 py-1.5 text-[11px] text-dim">CareConnect · repository demo data</figcaption>
    </figure>
  );
}

export function ResearchToProduct() {
  return (
    <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" data-testid="research-to-product">
      {STEPS.map((s, i) => (
        <li key={s.id} data-step={s.id} className="flex flex-col rounded-2xl border border-line-soft bg-surface/60 p-5">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[.14em] text-dim"><span className="text-ink">0{i + 1}</span>{s.label}</p>
          <div className="mt-4 min-h-[180px]"><Visual id={s.id} /></div>
          <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
