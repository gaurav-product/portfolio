import screenshots from "~/data/screenshots.json";
import { Pill } from "./ui";
import { asset } from "~/lib/meta";

interface Shot { id: string; project: string; src: string; panel?: string; width?: number; alt: string; caption: string; data_note: string; source: string }

const SHOWN = 4;

const item = (s: Shot) => (
          // content-visibility keeps these off the first paint's network on a phone: Chrome lays out (and fetches) them only near the viewport
          <li key={s.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_320px]">
            <figure className="card overflow-hidden">
              <a href={asset(s.src)} target="_blank" rel="noopener noreferrer" data-cursor="open"><img src={asset(s.panel ?? s.src)} alt={`${s.alt} (demo data)`} loading="lazy" decoding="async" width={960} height={600} className="aspect-[16/10] w-full object-cover object-top" /></a>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><span>{s.caption} <span className="text-amber">· Demo data</span></span><a href={s.source} target="_blank" rel="noopener noreferrer" className="text-dim underline underline-offset-4 hover:text-ink">Original</a></figcaption>
            </figure>
          </li>
);

/** Real product screenshots, rendered only once approved in brand/screenshot-review/approvals.json.
 *  Always labelled as demo data. The first four show; the rest open with one tap (works without JS). */
export function Screenshots({ project }: { project: string }) {
  const list = (screenshots as Shot[]).filter((s) => s.project === project);
  if (!list.length) return null;
  return (
    <section aria-labelledby="shots-h" className="mb-12">
      <div className="mb-4 flex flex-wrap items-center gap-2"><h2 id="shots-h" className="text-2xl font-bold">Screens from the build</h2><Pill tone="amber">Demo data</Pill></div>
      <p className="mb-4 text-sm text-muted">{list[0].data_note}</p>
      <ul className="grid gap-4 sm:grid-cols-2">{list.slice(0, SHOWN).map(item)}</ul>
      {list.length > SHOWN && (
        <details className="mt-4">
          <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-line px-5 text-sm hover:border-ink/40" data-proof-skip>Show all {list.length} screens</summary>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">{list.slice(SHOWN).map(item)}</ul>
        </details>
      )}
    </section>
  );
}
