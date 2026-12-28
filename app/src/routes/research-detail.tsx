import { useEffect, useRef, useState } from "react";
import { Link, useLoaderData, useParams } from "react-router";
import { corpus, studyByDay } from "~/content/corpus";
import { projects } from "~/content/projects";
import { Container, Pill, evidenceTone, ButtonLink, cx } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";
import { studyTitle } from "~/lib/study-title";
import { readingTime } from "~/lib/text";
import type { Route } from "./+types/research-detail";

interface StudyText {
  day: number; html: string; toc: { id: string; text: string; level: number }[]; words: number; mermaid: number;
  assumptions: { html: string; toc: { id: string; text: string; level: number }[]; url: string } | null;
  source: { repo: string; commit: string; readme_url: string; path: string };
}

/** Runs at prerender time only: the study text is written into the HTML and a
 *  .data file, never into a JavaScript bundle. */
export async function loader({ params }: Route.LoaderArgs): Promise<StudyText> {
  const { readFile } = await import("node:fs/promises");
  const day = Number(params.day);
  if (!Number.isInteger(day) || day < 1 || day > 90) throw new Response("Not found", { status: 404 });
  return JSON.parse(await readFile(`src/data/generated/studies/${day}.json`, "utf8"));
}

export const meta = ({ params }: Route.MetaArgs) => {
  const s = studyByDay(Number(params.day));
  // a summary that is only the study's list of labels says nothing in a search result
  const about = s?.summary.startsWith("`") ? `${s.company}: one of my 90 product case studies, written one a day from July to September 2026.` : s?.summary ?? "";
  return s ? seo(`Day ${s.day} · ${s.company}`, about, `/research/${s.day}`) : seo("Not found", "Study not found", "/case-studies");
};

export default function Study() {
  const { day } = useParams();
  const text = useLoaderData<typeof loader>();
  const s = studyByDay(Number(day));
  if (!s) throw new Response("Not found", { status: 404 });
  const i = corpus.studies.indexOf(s);
  const prev = corpus.studies[i - 1], next = corpus.studies[i + 1];
  const [tab, setTab] = useState<"study" | "assumptions">("study");
  const body = useRef<HTMLDivElement>(null);
  const toc = (tab === "study" ? text.toc : text.assumptions?.toc ?? []).filter((t) => t.level >= 2);
  const related = projects.filter((p) => p.categories.some((c) => c.toLowerCase() === s.category.toLowerCase())).slice(0, 3);

  useMermaid(body, `${day}-${tab}`);
  useMissingImages(body, `${day}-${tab}`);

  return (
    <article>
      <header className="border-b border-line-soft">
        <Container wide className="py-10">
          <Link to="/case-studies" className="inline-flex min-h-8 items-center gap-2 text-small text-muted hover:text-ink"><Icon name="back" size={16} />All case studies</Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="tabular-nums text-ink">Day {s.day}</span>
            <Pill tone={evidenceTone(s.evidence_level)}>{s.evidence_level}</Pill>
          </div>
          <h1 className="mt-3 max-w-4xl text-title">{s.company}</h1>
          {studyTitle(s) && <p className="mt-2 max-w-4xl text-lead text-muted">{studyTitle(s)}</p>}
          <p className="mt-4 text-small text-muted" data-testid="study-facts">{s.category} · {readingTime(s.words)}</p>
          <p className="mt-4 text-small text-dim">
            The study as I wrote it, without its cover. The <a href={text.source.readme_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">full original</a> is on GitHub.
          </p>
        </Container>
      </header>

      <Container wide className="grid gap-10 py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          {text.assumptions && (
            <div role="tablist" aria-label="Document" className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-line p-1">
              {(["study", "assumptions"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} aria-controls="study-body" onClick={() => { setTab(t); window.scrollTo({ top: 0 }); }}
                  className={cx("min-h-9 rounded-lg text-small", tab === t ? "bg-green font-semibold text-green-ink" : "text-muted hover:text-ink")}>{t === "study" ? "Case study" : "Assumptions"}</button>
              ))}
            </div>
          )}
          <details className="card lg:hidden"><summary className="cursor-pointer px-4 py-3 font-semibold">Contents ({toc.length})</summary>
            <ol className="grid gap-0.5 px-2 pb-3">{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className={cx("block rounded px-2 py-1.5 text-small text-muted hover:text-ink", t.level === 3 && "pl-5")}>{t.text}</a></li>)}</ol>
          </details>
          <nav aria-label="Contents" className="hidden lg:block">
            <p className="label mb-2">Contents</p>
            <ol className="grid gap-0.5 border-l border-line">{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className={cx("-ml-px block border-l-2 border-transparent py-1 text-small text-dim hover:border-green hover:text-ink", t.level === 3 ? "pl-7" : "pl-4")}>{t.text}</a></li>)}</ol>
          </nav>
        </aside>

        <div className="min-w-0">
          <div id="study-body" ref={body} role="tabpanel" className="md max-w-[78ch]" data-testid="study-text"
            dangerouslySetInnerHTML={{ __html: tab === "study" || !text.assumptions ? text.html : text.assumptions.html }} />
          <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-6">
            <ButtonLink to={text.source.readme_url} external icon="github">View source on GitHub</ButtonLink>
            {text.assumptions && <ButtonLink to={text.assumptions.url} external variant="ghost">Assumptions on GitHub</ButtonLink>}
            <ButtonLink to={`/atlas?day=${s.day}`} variant="ghost">Show on the map</ButtonLink>
          </div>
          <p className="mt-3 text-small text-dim">The source is {text.source.path} at commit {text.source.commit.slice(0, 7)}. The cover, badges and contents list are left out here, and day numbers follow this site.</p>
          {related.length > 0 && <section className="mt-10"><h2 className="label mb-3">Related projects</h2><ul className="flex flex-wrap gap-2">{related.map((p) => <li key={p.slug}><Link to={`/projects/${p.slug}`} className="inline-block rounded-lg border border-line px-3 py-1.5 text-small hover:border-green/60">{p.name}</Link></li>)}</ul></section>}
          <nav aria-label="Adjacent studies" className="mt-10 grid gap-3 sm:grid-cols-2">
            {prev ? <Link to={`/research/${prev.day}`} className="card card-link p-4"><span className="label">Previous</span><span className="mt-1 block">Day {prev.day} · {prev.company}</span></Link> : <span />}
            {next && <Link to={`/research/${next.day}`} className="card card-link p-4 sm:text-right"><span className="label">Next</span><span className="mt-1 block">Day {next.day} · {next.company}</span></Link>}
          </nav>
        </div>
      </Container>
    </article>
  );
}

/** Study text can reference images its source has since deleted (Day 1's cover now
 *  returns 404 on GitHub). Instead of a broken-image icon, say plainly that the image is unavailable. */
function useMissingImages(ref: React.RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const imgs = Array.from(ref.current?.querySelectorAll<HTMLImageElement>("img") ?? []);
    const replace = (img: HTMLImageElement) => {
      if (!img.isConnected) return;
      const note = document.createElement("span");
      note.className = "my-2 inline-block rounded-md border border-line-soft px-2.5 py-1 text-small text-dim";
      note.dataset.missingImage = "";
      note.textContent = `Image unavailable at its source${img.alt ? `: ${img.alt}` : ""}`;
      img.replaceWith(note);
    };
    const handlers = imgs.map((img) => {
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) { replace(img); return null; }
      const h = () => replace(img);
      img.addEventListener("error", h, { once: true });
      return [img, h] as const;
    });
    return () => handlers.forEach((x) => x && x[0].removeEventListener("error", x[1]));
  }, [ref, key]);
}

/** Mermaid is loaded only when a study contains diagrams. The source stays in
 *  the page (and remains readable) if rendering fails or JavaScript is off. Drawn in the page's own colours, and drawn again
 *  when the light changes. */
function useMermaid(ref: React.RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const blocks = Array.from(ref.current?.querySelectorAll<HTMLElement>("figure.mermaid-block") ?? []);
    if (!blocks.length) return;
    const sources = blocks.map((fig) => fig.querySelector("code")?.textContent ?? "");
    let run = 0;
    const draw = async () => {
      const mine = ++run;
      const { default: mermaid } = await import("mermaid");
      if (mine !== run) return;
      mermaid.initialize({ startOnLoad: false, theme: "base", securityLevel: "strict", fontFamily: "Hanken Grotesk, sans-serif", themeVariables: diagramColors() });
      for (const [n, fig] of blocks.entries()) {
        if (mine !== run) return;
        const src = sources[n];
        try {
          const id = `mmd-${key.replace(/\W/g, "")}-${n}`;
          const { svg: raw } = await mermaid.render(id, readableFills(src));
          if (mine !== run) return;
          // Mermaid reuses internal ids (arrowheads, edges) across diagrams; namespace them per diagram
          const inner = [...new Set([...raw.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))].filter((x) => x !== id);
          let svg = raw;
          for (const x of inner) svg = svg.split(`id="${x}"`).join(`id="${id}-${x}"`).split(`#${x})`).join(`#${id}-${x})`).split(`#${x}"`).join(`#${id}-${x}"`);
          // Mermaid can also repeat an id inside one diagram ("node-undefined"); suffix the repeats
          const seen = new Map<string, number>();
          svg = svg.replace(/\sid="([^"]+)"/g, (all, x) => { const k = seen.get(x) ?? 0; seen.set(x, k + 1); return k ? ` id="${x}-${k}"` : all; });
          fig.dataset.done = "1";
          fig.tabIndex = 0; // wide diagrams scroll sideways
          fig.innerHTML = `${svg}<details class="mermaid-source"><summary>Diagram source</summary><pre><code></code></pre></details>`;
          fig.querySelector("details code")!.textContent = src;
        } catch { if (!fig.dataset.done) fig.dataset.done = "failed"; }
      }
    };
    void draw();
    addEventListener("gos:theme", draw);
    return () => { run = -1; removeEventListener("gos:theme", draw); };
  }, [ref, key]);
}

/** The site's own colours for diagrams, read from the page so they follow the light. */
function diagramColors() {
  const css = getComputedStyle(document.documentElement), v = (n: string) => css.getPropertyValue(n).trim();
  const ink = v("--color-ink"), line = v("--color-muted"), sheet = v("--color-surface"), raise = v("--color-raise");
  const cards = ["--card-sage", "--card-mist", "--card-sand", "--card-lilac", "--card-stone"].map(v);
  const many = (name: string, n: number, pick: (i: number) => string) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${name}${i}`, pick(i)]));
  return {
    darkMode: document.documentElement.dataset.theme === "dark", background: sheet, textColor: ink, titleColor: ink, lineColor: line,
    primaryColor: cards[0], primaryTextColor: ink, primaryBorderColor: line, secondaryColor: cards[1], secondaryTextColor: ink, secondaryBorderColor: line,
    tertiaryColor: cards[2], tertiaryTextColor: ink, tertiaryBorderColor: line, noteBkgColor: cards[2], noteTextColor: ink, noteBorderColor: line, edgeLabelBackground: raise, clusterBkg: raise, clusterBorder: line,
    quadrant1Fill: cards[0], quadrant2Fill: cards[1], quadrant3Fill: cards[2], quadrant4Fill: cards[3], quadrantPointFill: ink, quadrantPointTextFill: ink, quadrantTitleFill: ink,
    quadrant1TextFill: ink, quadrant2TextFill: ink, quadrant3TextFill: ink, quadrant4TextFill: ink, quadrantXAxisTextFill: ink, quadrantYAxisTextFill: ink,
    quadrantInternalBorderStrokeFill: line, quadrantExternalBorderStrokeFill: line,
    pieTitleTextColor: ink, pieSectionTextColor: ink, pieLegendTextColor: ink, pieStrokeColor: sheet, pieOuterStrokeColor: line, pieOpacity: "1", ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`pie${i + 1}`, cards[i % 5]])),
    ...many("cScale", 12, (i) => cards[i % 5]), ...many("cScaleLabel", 12, () => ink), ...many("fillType", 8, (i) => cards[i % 5]),
    taskBkgColor: cards[0], taskTextColor: ink, taskTextOutsideColor: ink, taskTextLightColor: ink, taskTextDarkColor: ink, taskBorderColor: line, activeTaskBkgColor: cards[1], activeTaskBorderColor: line, doneTaskBkgColor: cards[4], doneTaskBorderColor: line,
    critBkgColor: cards[2], critBorderColor: line, sectionBkgColor: raise, altSectionBkgColor: sheet, sectionBkgColor2: raise, gridColor: line, todayLineColor: line,
    xyChart: { backgroundColor: sheet, titleColor: ink, xAxisLabelColor: ink, xAxisTitleColor: ink, xAxisTickColor: line, xAxisLineColor: line, yAxisLabelColor: ink, yAxisTitleColor: ink, yAxisTickColor: line, yAxisLineColor: line, plotColorPalette: [line, ink].join(",") },
  };
}
/** A few diagrams set a box colour and no text colour. Give those boxes dark or light text, whichever can be read. */
const readableFills = (src: string) => src.replace(/^(\s*style\s+\S+\s+fill:#([0-9a-f]{6})(?!.*color:#).*)$/gim, (_all, line: string, hex: string) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `${line},color:${r * 0.3 + g * 0.59 + b * 0.11 > 140 ? "#121613" : "#ffffff"}`;
});
