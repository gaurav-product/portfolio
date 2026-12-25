import { useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { projects, workNotes, IDEAS_NOT_BUILT } from "~/content/projects";
import { PROJECT_GROUPS, type Project, type ProjectGroup, type WorkNote } from "~/content/types";
import { FRAMES } from "~/content/frames";
import { profile } from "~/content/profile";
import { asset } from "~/lib/meta";
import { norm } from "~/lib/text";
import { useHydratedSearchParams } from "~/lib/useHydratedSearchParams";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import { track } from "~/lib/analytics";
import { sentenceLabel } from "~/lib/label";
import { ROLE_VIEWS, lensById, lensScore } from "~/content/lenses";
import { careconnectTestTotal } from "~/content/test-counts";
import { Proved, ProofMark, ProofHint } from "./Proof";
const careconnectTotalShort = `${careconnectTestTotal} automated tests, all passing`;

/** "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED" -> "Open source · v0.1.0 · Not medically validated" */
export const statusText = sentenceLabel;

/* ------------------------------------------------------------------ pieces */

/** The one frame every product screenshot sits in: same crop (16:10), border, light and caption. */
export function ScreenFrame({ slug, label, eager, className }: { slug: string; label?: string; eager?: boolean; className?: string }) {
  const f = FRAMES[slug];
  if (!f) return <TextCover slug={slug} className={className} />;
  return (
    <figure className={cx("screen", className)}>
      <div className="screen-bar mono-label" aria-hidden><span className="size-1.5 rounded-full bg-[#A3ABA5]/50" />{label ?? slug}</div>
      <img src={asset(f.small)} srcSet={`${asset(f.small)} 800w, ${asset(f.src)} 1600w`} sizes="(min-width: 1024px) 50vw, 100vw"
        alt={f.alt} width={1600} height={1000} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined}
        className="block aspect-[16/10] w-full object-cover object-top" />
    </figure>
  );
}

/** For work with no public screenshot: says so, instead of an empty box or a stand-in image. */
/** Why a piece of work has no screenshot, in one line. */
export function coverReason(slug: string) {
  const w = [...projects, ...workNotes].find((x) => x.slug === slug)!;
  return slug === "evamastu" ? "Employer work: screens stay private."
    : slug === "aaroh" ? "Prototype screens are not public yet."
    : "linkNote" in w && w.linkNote ? w.linkNote.split(":")[0] + "."
    : "No product screen to show.";
}

/** Phones skip the text cover (it would repeat the title below it) and show just the reason. */
function NoShotLine({ slug }: { slug: string }) {
  return <p className="mono-label mt-2 text-muted sm:hidden">No screenshot · {coverReason(slug)}</p>;
}

export function TextCover({ slug, className, paper }: { slug: string; className?: string; paper?: boolean }) {
  const w = [...projects, ...workNotes].find((x) => x.slug === slug)!;
  const why = coverReason(slug);
  const role = "role" in w ? w.role : sentenceLabel(w.status);
  const c = "coverStory" in w ? w.coverStory : undefined;
  const muted = paper ? "text-paper-muted" : "text-muted";
  if (c) return (
    <div className={cx("relative flex min-h-[220px] flex-col overflow-hidden rounded-[14px] p-5 sm:aspect-[16/10] sm:min-h-0 sm:p-7",
      paper ? "paper" : "border border-line bg-surface grid-faint", className)} data-testid={`cover-${slug}`} data-proof-skip>
      <p className={cx("mono-label", muted)}>{why}</p>
      <p className={cx("mono-label mt-auto", muted)}>{c.label}</p>
      <ul className="mt-2 grid gap-1">
        {c.steps.map((step) => (
          <li key={step} className={cx("font-display font-bold leading-[1.05] tracking-tight", c.steps.length > 1 ? "text-xl" : "text-3xl leading-[.95]")}>{step}</li>
        ))}
      </ul>
      <p className={cx("mt-3 max-w-[50ch] text-sm leading-snug", muted)}>{c.note}</p>
      <p className={cx("mono-label mt-3 border-t pt-3", paper ? "border-paper-rule text-paper-muted" : "border-line-soft text-muted")}>{w.name} · {role}</p>
    </div>
  );
  return (
    <div className={cx("relative flex min-h-[220px] flex-col overflow-hidden rounded-[14px] p-5 sm:aspect-[16/10] sm:min-h-0 sm:p-7",
      paper ? "paper" : "border border-line bg-surface grid-faint", className)} data-proof-skip>
      <p className={cx("mono-label", paper ? "text-paper-muted" : "text-muted")}>{why}</p>
      <p className="mt-auto font-display text-3xl font-bold leading-[.95] tracking-tight">{w.name}</p>
      <p className={cx("mt-3 max-w-[46ch] text-sm leading-snug", paper ? "text-paper-muted" : "text-muted")}>{"subtitle" in w ? w.subtitle : w.oneLine.split(". ")[0] + "."}</p>
      <p className={cx("mono-label mt-3 border-t pt-3", paper ? "border-paper-rule text-paper-muted" : "border-line-soft text-muted")}>{role}</p>
    </div>
  );
}

/** A research note on paper, with the one highlighted phrase of the view. */
/** A research note: a white sheet with sharp corners, the text in Newsreader (serif = something found or
 *  decided, on paper), one marked phrase. `foot` is a plain sentence under it; `facts` are numbers on paper. */
export function PaperNote({ label, children, className, marker, foot, facts }:
  { label: string; children: ReactNode; className?: string; big?: boolean; marker?: boolean; foot?: ReactNode; facts?: { n: string; what: string }[] }) {
  const text = "paper-text text-sheet";
  return (
    <aside className={cx("paper p-6 sm:p-8", className)}>
      <p className="text-sm text-paper-muted">{label}</p>
      <div className="relative mt-3">
        <p className={text} data-note-text>{children}</p>
        {/* the highlighter pass: an identical copy whose only visible ink is the marker, revealed with clip-path */}
        {marker && <p aria-hidden="true" className={cx(text, "pointer-events-none absolute inset-0 text-transparent [&_.hl]:text-paper-ink")} data-note-marker>{children}</p>}
      </div>
      {foot && <p className="mt-4 max-w-[52ch] text-base text-paper-muted">{foot}</p>}
      {facts && (
        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-paper-rule pt-5">
          {facts.map((f) => <div key={f.what}><dt className="sr-only">{f.what}</dt><dd className="paper-text text-sheet-num tabular-nums">{f.n}</dd><dd className="mt-1 text-sm text-paper-muted">{f.what}</dd></div>)}
        </dl>
      )}
    </aside>
  );
}

/* -------------------------------------------------------------------- hero */

const NOTE = (
  <>Finding an attendant was not the problem. <span className="hl">Proving the day's care happened</span> was.</>
);
const NOTE_LABEL = "Research note · CareConnect, decision D-01";
const NOTE_FOOT = "So I rejected my own marketplace brief and built a care record for the first 30 days after discharge.";

/** Home's first view: research on paper, then the product on black (design add-on). */
export function PremiumHero() {
  return (
    <>
      <section id="p-hero" aria-labelledby="hero-title" className="border-b border-line-soft" data-hero>
        <div className="mx-auto grid max-w-[1280px] gap-12 px-5 pb-16 pt-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-10 lg:pb-24 lg:pt-16">
          <div className="lg:col-span-7" data-oz-avoid>
            <h1 id="hero-title" className="font-display text-hero font-semibold">
              <span className="mb-4 block text-lg font-normal tracking-normal text-muted">{profile.name}.</span>
              <span className="block" data-split>{profile.tagline}</span>
            </h1>
            <p className="mt-6 max-w-[64ch] text-lg text-muted [@media(max-height:640px)]:mt-3"><Proved>{profile.heroSupport}</Proved></p>
            <ProofHint className="mt-2" />
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 [@media(max-height:640px)]:mt-4">
              <Link to="/projects" data-press onClick={() => track("cta_click", { cta: "try_products" })} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-green px-5 text-sm font-semibold text-green-ink transition-[opacity,translate] duration-[120ms] hover:opacity-90 active:translate-y-px">Try my products</Link>
              <Link to="/fit" onClick={() => track("cta_click", { cta: "job_page" })} className="inline-flex min-h-11 items-center text-sm text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Hiring? Make this page about your job</Link>
            </div>
          </div>
          <div className="lg:col-span-5" data-hero-note>
            <PaperNote marker label={NOTE_LABEL} foot={<Proved>{NOTE_FOOT}</Proved>}>{NOTE}</PaperNote>
          </div>
        </div>
      </section>
      <section aria-labelledby="hero-product" className="tone-dark" data-hero-product>
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-10 lg:py-24">
          <div className="lg:col-span-5">
            <h2 id="hero-product" className="text-section">Then it became a product.</h2>
            <p className="mt-4 max-w-[46ch] text-lg text-muted"><Proved>{`CareConnect: a working MVP with demo data. ${careconnectTotalShort}. No users yet.`}</Proved></p>
            <Link to="/projects/careconnect" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-green px-5 text-sm font-semibold text-green-ink transition-[opacity,translate] duration-[120ms] hover:opacity-90 active:translate-y-px">See CareConnect</Link>
          </div>
          <div className="lg:col-span-7" data-hero-screen>
            <ScreenFrame slug="careconnect" label="CareConnect · demo data" eager />
          </div>
        </div>
      </section>
    </>
  );
}

/* --------------------------------------------------------------- case file */

const ROWS = [["Problem", "problem"], ["What I did", "did"], ["Result", "result"]] as const;

export function CaseFile({ p, flip, i = 0 }: { p: Project; flip?: boolean; i?: number }) {
  const to = `/projects/${p.slug}`;
  const fr = FRAMES[p.slug];
  return (
    <article id={`cf-${p.slug}`} aria-labelledby={`cf-${p.slug}-t`} data-testid="featured-card" data-case-file style={{ "--i": i } as CSSProperties}
      className="grid gap-8 py-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-14">
      <Link to={to} viewTransition tabIndex={-1} aria-hidden="true" data-pointer-light style={{ viewTransitionName: `shot-${p.slug}` }} className={cx("block lg:col-span-7", flip && "lg:order-2", !fr && "max-sm:!hidden")}>
        {fr ? <ScreenFrame slug={p.slug} label={`${p.slug} · ${fr.from.includes("demo") ? "demo data" : "repository"}`} /> : <TextCover slug={p.slug} />}
      </Link>
      <div className="lg:col-span-5">
        <p className="mono-label text-muted">{statusText(p.status)} · {p.period}<ProofMark id={`project:${p.slug}`} /></p>
        <h3 id={`cf-${p.slug}-t`} className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          <Link to={to} viewTransition className="hover:underline decoration-1 underline-offset-[6px]">{p.name}</Link>
        </h3>
        <p className="mt-2 text-lg text-muted"><Proved>{p.subtitle}</Proved></p>
        {!fr && <NoShotLine slug={p.slug} />}
        {/* phones: Result first, Problem and What I did one tap away (nothing removed); wider screens: all three rows */}
        <dl className="mt-6 divide-y divide-line-soft border-y border-line-soft">
          {ROWS.map(([label, k]) => (
            <div key={k} className={cx("grid gap-1 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-6 sm:py-4", k !== "result" && "max-sm:hidden")}>
              <dt className="mono-label pt-1 text-muted">{label}</dt>
              <dd className="text-sm leading-relaxed text-ink-soft"><Proved>{p.brief![k]}</Proved></dd>
            </div>
          ))}
        </dl>
        <details className="group mt-3 sm:hidden" data-testid="case-file-more">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
            Problem and what I did <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
          </summary>
          <dl className="mt-1 grid gap-3">
            {ROWS.filter(([, k]) => k !== "result").map(([label, k]) => (
              <div key={k}><dt className="mono-label text-muted">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-ink-soft"><Proved>{p.brief![k]}</Proved></dd></div>
            ))}
          </dl>
        </details>
        <Link to={to} className="link-draw mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">Read the case study<span className="sr-only">: {p.name}</span> <Icon name="arrow" size={16} /></Link>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- work index */

type Item = (Project | WorkNote) & { group: ProjectGroup };
const ALL: Item[] = [...projects, ...workNotes];
/** The best one or two per group get a large card; the rest are rows. */
const LEAD: Record<ProjectGroup, string[]> = {
  professional: ["evamastu"], building: ["careconnect", "sehatbench"], challenges: ["rupee-radar"],
  "take-home": ["oauth-setup-navigator", "composio-app-research"], academic: ["phonepe-smart-spend-coach"],
  tools: ["gaurav-os"], writing: ["90-day-case-studies"],
};
const isProject = (w: Item): w is Project & { group: ProjectGroup } => "kind" in w;
const hrefOf = (w: Item) => (isProject(w) ? (w.slug === "90-day-case-studies" ? "/case-studies" : `/projects/${w.slug}`) : w.href);
const metaLine = (w: Item) => (isProject(w) && w.workLine) || `${statusText(w.status)} · ${w.period}`;
const sub = (w: Item) => (isProject(w) ? w.subtitle : w.oneLine.split(". ")[0] + ".");

export function WorkIndex() {
  const [params, setParams] = useHydratedSearchParams();
  const group = (PROJECT_GROUPS.some((g) => g.id === params.get("group")) ? params.get("group") : null) as ProjectGroup | null;
  const q = params.get("q") ?? "";
  const role = (ROLE_VIEWS as readonly string[]).includes(params.get("role") ?? "") ? params.get("role")! : null;
  const lens = lensById(role);
  const score = (w: Item) => (role && "categories" in w ? lensScore(role, w.categories) : 0);
  const forRole = useMemo(() => (role ? projects.filter((p) => score(p) > 0).sort((a, b) => score(b) - score(a)).slice(0, 4) : []), [role]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => ALL.filter((w) => (!group || w.group === group) && (!q || norm([w.name, w.oneLine, sub(w)].join(" ")).includes(norm(q)))), [group, q]);
  // filters animate with GSAP Flip (loaded on first use); without it, or with reduced motion, they change instantly
  const listRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<unknown>(null);
  const flipMod = useRef<{ Flip: typeof import("gsap/Flip").Flip; gsap: typeof import("gsap").gsap } | null>(null);
  const preload = () => {
    if (!flipMod.current && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      Promise.all([import("gsap"), import("gsap/Flip")]).then(([{ gsap }, { Flip }]) => { gsap.registerPlugin(Flip); flipMod.current = { gsap, Flip }; });
  };
  const set = (k: string, v: string | null) => {
    const F = flipMod.current?.Flip;
    if (F && listRef.current && k !== "q") flipState.current = F.getState(listRef.current.querySelectorAll("[data-flip-work]"));
    preload();
    const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true, preventScrollReset: true });
  };
  useLayoutEffect(() => {
    const F = flipMod.current?.Flip, gsap = flipMod.current?.gsap, st = flipState.current;
    if (!F || !gsap || !st || !listRef.current) return;
    flipState.current = null;
    F.from(st as ReturnType<typeof F.getState>, { targets: listRef.current.querySelectorAll("[data-flip-work]"), duration: 0.45, ease: "power2.inOut", absolute: true, scale: false,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.3 }) });
  }, [group, role]);

  const chip = (id: string | null, label: string, n: number) => (
    <button key={label} type="button" aria-pressed={group === id} onClick={() => set("group", id)}
      className={cx("min-h-10 shrink-0 rounded-lg border px-3.5 text-sm transition-colors active:scale-[.97]",
        group === id ? "border-ink bg-ink font-semibold text-bg" : "border-line text-muted hover:border-ink/40 hover:text-ink")}>
      {label} <span data-proof-skip className="mono-label opacity-70">{n}</span>
    </button>
  );

  return (
    <section id="p-work" aria-labelledby="p-work-t">
      <div className={"grid-faint"}>
        <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-12 sm:px-6 lg:px-10 lg:pt-16">
          <h1 id="p-work-t" className={cx("font-display font-bold tracking-[-.03em]", "text-5xl sm:text-6xl")}>Work</h1>
          <p className={cx("mt-4 max-w-[60ch] text-lg leading-relaxed", "text-muted")}>
            <span data-proof-skip>{ALL.length} pieces in seven groups.</span> Each says what it is: paid work, a product I'm building, a challenge entry or a take-home assignment. <span className="hl">Screenshots are real</span>; where there is none, the cover says why.
          </p>
        </div>
      </div>

      <div onPointerEnter={preload} onFocusCapture={preload} className="z-20 border-b border-line-soft bg-bg/85 backdrop-blur-xl sm:sticky sm:top-[64px]">
        {/* one row from sm up: the chips scroll sideways in their own strip, so the sticky bar never grows taller and covers the work */}
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <div role="group" aria-label="Show one group" className="-mx-1 flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] sm:pr-8 sm:[mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)]">
            {chip(null, "All", ALL.length)}
            {PROJECT_GROUPS.map((g) => chip(g.id, g.label, ALL.filter((w) => w.group === g.id).length))}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-muted">
            <span className="whitespace-nowrap sm:sr-only xl:not-sr-only">View for</span>
            <select value={role ?? ""} onChange={(e) => set("role", e.target.value || null)} className="field !h-10 !w-auto max-w-[15rem] !py-0" data-testid="role-view">
              <option value="">Any role</option>
              {ROLE_VIEWS.map((id) => <option key={id} value={id}>{lensById(id)!.label.replace(" (applying for)", "")}</option>)}
            </select>
          </label>
          <label className="relative block shrink-0 sm:w-40 xl:w-48">
            <span className="sr-only">Search work</span>
            <input type="search" value={q} onChange={(e) => set("q", e.target.value || null)} placeholder="Search work" className="field" />
          </label>
        </div>
      </div>

      <div ref={listRef} className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <p role="status" data-proof-skip className="sr-only">{shown.length} of {ALL.length} shown</p>
        {lens && (
          <section aria-labelledby="role-h" className="border-b border-line-soft py-10" data-testid="role-strip">
            <h2 id="role-h" className="font-display text-2xl font-bold">Most relevant for {lens.label.replace(" (applying for)", "")}</h2>
            <p className="mt-1 max-w-[62ch] text-sm text-muted">{lens.why} Only the order changes; nothing is added. <Link to={`/recruiter?role=${lens.id}`} className="text-ink underline underline-offset-4">Skills for this role</Link></p>
            <ol data-proof-skip className="mt-5 grid gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
              {forRole.map((p) => (
                <li key={p.slug} className="bg-bg"><Link to={`/projects/${p.slug}`} className="block h-full p-5 hover:bg-raise">
                  <span className="mono-label text-muted">{statusText(p.status)}</span>
                  <span className="mt-2 block font-display text-xl font-bold">{p.name}</span>
                  <span className="mt-1 block text-sm text-muted">{p.subtitle}</span>
                </Link></li>
              ))}
            </ol>
          </section>
        )}
        {PROJECT_GROUPS.map((g) => {
          const items = shown.filter((w) => w.group === g.id).map((w, i) => ({ w, i })).sort((a, b) => score(b.w) - score(a.w) || a.i - b.i).map((x) => x.w);
          if (!items.length) return null;
          const leads = items.filter((w) => LEAD[g.id].includes(w.slug));
          const rows = items.filter((w) => !LEAD[g.id].includes(w.slug));
          return (
            <section key={g.id} data-flip-work data-flip-id={`g-${g.id}`} aria-labelledby={`g-${g.id}`} className="border-b border-line-soft py-12 last:border-b-0 lg:py-16">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id={`g-${g.id}`} className={cx("font-display font-bold tracking-tight", "text-3xl")}>{g.label}</h2>
                <p data-proof-skip className="mono-label shrink-0 text-muted">{items.length}</p>
              </div>
              {leads.length > 0 && (
                <ul className={cx("mt-8 grid gap-8", leads.length > 1 && "md:grid-cols-2", leads.length === 1 && "lg:grid-cols-12")}>
                  {leads.map((w) => <LeadCard key={w.slug} w={w} wide={leads.length === 1} />)}
                </ul>
              )}
              {rows.length > 0 && (
                <ul className="mt-8 divide-y divide-line-soft border-y border-line-soft">
                  {rows.map((w) => <Row key={w.slug} w={w} />)}
                </ul>
              )}
            </section>
          );
        })}
        {!shown.length && (
          <div className="py-20 text-center">
            <p className="text-lg">Nothing matches "{q}".</p>
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="mt-3 underline underline-offset-4">Show all work</button>
          </div>
        )}
        <p className="border-t border-line-soft py-10 text-muted">
          Ideas, not built: {IDEAS_NOT_BUILT.map((i, n) => <span key={i.name}>{n > 0 && " and "}<Link to={i.href} className="text-ink underline underline-offset-4">{i.name}</Link><ProofMark id={`idea:${i.name}`} /></span>)}. Written up as concepts; no product exists.
          {" "}The same work is also laid out as a 3D map: <Link to="/universe" className="text-ink underline underline-offset-4">Explore in 3D</Link>.
        </p>
      </div>
    </section>
  );
}

/** A text cover that shows a fact (flow or decision) rather than repeating the name. */
const hasCover = (w: Item) => isProject(w) && !!w.coverStory;

function LeadCard({ w, wide }: { w: Item; wide: boolean }) {
  const href = hrefOf(w);
  const ext = href?.startsWith("http");
  const title = href
    ? ext ? <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">{w.name}</a> : <Link to={href} className="hover:underline">{w.name}</Link>
    : w.name;
  const visual = FRAMES[w.slug] ? <ScreenFrame slug={w.slug} /> : <TextCover slug={w.slug} />;
  return (
    <li className={cx(wide && "lg:col-span-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10")}>
      {/* content-visibility: Chrome lays out (and so fetches) the screenshot only as the visitor nears it, so
          the images far down the page no longer compete with the first paint on a phone */}
      <div className={cx(wide && "lg:col-span-6", !FRAMES[w.slug] && !hasCover(w) && "max-sm:hidden", "[content-visibility:auto] [contain-intrinsic-size:auto_300px]")}>{visual}</div>
      <div className={cx(FRAMES[w.slug] || hasCover(w) ? "mt-5" : "sm:mt-5", wide && "lg:col-span-5 lg:col-start-8 lg:mt-0")}>
        <p className="mono-label text-muted">{metaLine(w)}<ProofMark id={`project:${w.slug}`} /></p>
        <h3 className={cx("mt-2 font-display font-bold tracking-tight", "text-2xl sm:text-3xl")}>{title}{/\d/.test(w.name) && <ProofMark id={`project:${w.slug}`} />}</h3>
        {!FRAMES[w.slug] && !hasCover(w) && <NoShotLine slug={w.slug} />}
        <p className="mt-2 max-w-[60ch] leading-relaxed text-ink-soft"><Proved>{w.oneLine}</Proved></p>
        {!isProject(w) && w.linkNote && <p className="mt-2 text-sm text-muted">{w.linkNote}</p>}
      </div>
    </li>
  );
}

function Row({ w }: { w: Item }) {
  const href = hrefOf(w);
  const name = href
    ? href.startsWith("http") ? <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink hover:underline">{w.name}</a>
      : <Link to={href} className="font-semibold text-ink hover:underline">{w.name}</Link>
    : <span className="font-semibold text-ink">{w.name}</span>;
  return (
    <li className="grid gap-1 py-4 sm:grid-cols-[minmax(9rem,12rem)_1fr] sm:items-baseline sm:gap-x-6 lg:grid-cols-[minmax(10rem,14rem)_1fr_minmax(0,20rem)]">
      <p className="text-base">{name}{/\d/.test(w.name) && <ProofMark id={`project:${w.slug}`} />}</p>
      <p className="text-sm leading-relaxed text-muted"><Proved>{sub(w)}</Proved>{!isProject(w) && w.linkNote && <span className="block text-sm">{w.linkNote}</span>}</p>
      <p className="mono-label text-muted sm:col-start-2 lg:col-start-auto lg:text-right">{metaLine(w)}<ProofMark id={`project:${w.slug}`} /></p>
    </li>
  );
}

/** Homepage strip: the seven groups and their counts, each opening the Work page on that group. */
export function GroupStrip() {
  return (
    <nav aria-label="All work by group">
      <ul className="grid border-t border-line-soft sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {PROJECT_GROUPS.map((g) => {
          const n = ALL.filter((w) => w.group === g.id).length;
          return (
            <li key={g.id} className="border-b border-line-soft sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0 xl:[&:nth-child(4n)]:border-r xl:last:border-r-0">
              <Link to={`/projects?group=${g.id}`} className="group flex h-full items-baseline justify-between gap-4 px-1 py-5 transition-colors hover:bg-raise sm:flex-col sm:items-start sm:px-5">
                <span className="text-sm text-ink">{g.label}</span>
                <span data-proof-skip className="font-display text-3xl font-bold text-muted transition-colors group-hover:text-ink">{n}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
