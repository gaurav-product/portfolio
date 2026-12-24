import { useMemo, type ReactNode } from "react";
import { Link } from "react-router";
import { projects, workNotes, IDEAS_NOT_BUILT } from "~/content/projects";
import { PROJECT_GROUPS, type Project, type ProjectGroup, type WorkNote } from "~/content/types";
import { FRAMES } from "~/content/frames";
import { profile } from "~/content/profile";
import { asset } from "~/lib/meta";
import { norm } from "~/lib/text";
import { useHydratedSearchParams } from "~/lib/useHydratedSearchParams";
import { Portrait } from "~/components/Portrait";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";

/** Two directions shown at STOP 1. Same structure; they differ in scale and how much paper they use. */
export type Look = "calm" | "bold";

/** "OPEN SOURCE · v0.1 · NOT MEDICALLY VALIDATED" -> "Open source · v0.1 · not medically validated" */
export const statusText = (s: string) =>
  s.toLowerCase().replace(/\bmvp\b/g, "MVP").replace(/\bai\b/g, "AI").replace(/^./, (c) => c.toUpperCase());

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
export function TextCover({ slug, className, paper }: { slug: string; className?: string; paper?: boolean }) {
  const w = [...projects, ...workNotes].find((x) => x.slug === slug)!;
  const why = slug === "evamastu" ? "Employer work: screens stay private."
    : slug === "aaroh" ? "Prototype screens are not public yet."
    : "linkNote" in w && w.linkNote ? w.linkNote.split(":")[0] + "."
    : "No product screen to show.";
  return (
    <div className={cx("relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-[14px] p-5 sm:p-7",
      paper ? "paper" : "border border-line bg-surface", className)}>
      <p className={cx("mono-label", paper ? "text-paper-muted" : "text-muted")}>Text cover · {why}</p>
      <p className="font-display text-[clamp(28px,5vw,52px)] font-bold leading-[.95] tracking-tight">{w.name}</p>
    </div>
  );
}

/** A research note on paper, with the one highlighted phrase of the view. */
export function PaperNote({ label, children, className, big }: { label: string; children: ReactNode; className?: string; big?: boolean }) {
  return (
    <aside className={cx("paper rounded-[6px] p-5 sm:p-6", className)}>
      <p className="mono-label text-paper-muted">{label}</p>
      <p className={cx("mt-3 font-display font-medium leading-[1.15] tracking-tight", big ? "text-[clamp(26px,3.4vw,44px)]" : "text-[22px] sm:text-[24px]")}>{children}</p>
    </aside>
  );
}

/* -------------------------------------------------------------------- hero */

const NOTE = (
  <>Finding an attendant was not the problem. <span className="hl">Proving the day's care happened</span> was.</>
);
const NOTE_LABEL = "Research note · CareConnect, decision D-01";

export function PremiumHero({ look }: { look: Look }) {
  const bold = look === "bold";
  const actions = (
    <div className="mt-9 flex flex-wrap gap-3">
      <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-bg transition-transform active:scale-[.97]">See my work <Icon name="arrow" size={16} /></Link>
      <a href={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-[15px] text-ink transition-transform hover:bg-raise active:scale-[.97]"><Icon name="download" size={16} />Download CV</a>
    </div>
  );
  const byline = (
    <div className="flex items-center gap-4">
      <Portrait size={bold ? 88 : 60} className="!mx-0" />
      <p className="mono-label text-muted">{profile.availability}<br />{profile.location}</p>
    </div>
  );
  const visual = (
    <div className="relative">
      <ScreenFrame slug="careconnect" label="careconnect · demo data" eager className={bold ? "lg:ml-24" : "ml-6 sm:ml-16"} />
      <PaperNote label={NOTE_LABEL} big={bold}
        className={cx("relative -mt-16 w-[88%] -rotate-[1.5deg] sm:-mt-24 sm:w-[70%]", bold && "lg:absolute lg:-left-10 lg:-top-10 lg:mt-0 lg:w-[62%]")}>{NOTE}</PaperNote>
    </div>
  );

  if (!bold) return (
    <section id="p-hero" aria-labelledby="p-hero-t" className="grid-faint">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-6">
          {byline}
          <h1 id="p-hero-t" className="mt-10 font-display text-[44px] font-bold leading-[1.02] tracking-tight sm:text-[64px] xl:text-[76px]">
            <span className="block text-muted">{profile.name}.</span>
            <span className="block">{profile.tagline}</span>
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted">{profile.heroSupport}</p>
          {actions}
        </div>
        <div className="lg:col-span-6 lg:pl-6">{visual}</div>
      </div>
    </section>
  );

  return (
    <section id="p-hero" aria-labelledby="p-hero-t" className="grid-faint overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-12 sm:px-6 lg:px-10 lg:pb-32 lg:pt-16">
        {byline}
        <h1 id="p-hero-t" className="mt-8 font-display font-bold leading-[.9] tracking-[-.035em]">
          <span className="block text-[22px] tracking-tight text-muted sm:text-[28px]">{profile.name}</span>
          <span className="mt-3 block text-[56px] sm:text-[96px] xl:text-[136px]">{profile.tagline}</span>
        </h1>
        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:pt-24">
            <p className="max-w-[40ch] text-lg leading-relaxed text-muted">{profile.heroSupport}</p>
            {actions}
          </div>
          <div className="lg:col-span-8">{visual}</div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- case file */

const ROWS = [["Problem", "problem"], ["What I did", "did"], ["Result", "result"]] as const;

export function CaseFile({ p, look, flip }: { p: Project; look: Look; flip?: boolean }) {
  const bold = look === "bold";
  const to = `/projects/${p.slug}`;
  const facts = (paper: boolean) => (
    <dl className={cx("mt-6 divide-y", paper ? "divide-paper-rule border-y border-paper-rule" : "divide-line-soft border-y border-line-soft")}>
      {ROWS.map(([label, k]) => (
        <div key={k} className="grid gap-1 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-6">
          <dt className={cx("mono-label pt-1", paper ? "text-paper-muted" : "text-muted")}>{label}</dt>
          <dd className={cx("text-[16px] leading-relaxed", paper ? "text-paper-ink" : "text-[#D7DEDA]")}>{p.brief![k]}</dd>
        </div>
      ))}
    </dl>
  );
  const meta = (paper: boolean) => (
    <p className={cx("mono-label", paper ? "text-paper-muted" : "text-muted")}>{statusText(p.status)} · {p.period}</p>
  );
  const more = (paper: boolean) => (
    <Link to={to} className={cx("mt-6 inline-flex items-center gap-2 text-[15px] font-semibold underline decoration-1 underline-offset-[6px] transition-[text-decoration-color] hover:decoration-2",
      paper ? "text-paper-ink" : "text-ink")}>Read the case study<span className="sr-only">: {p.name}</span> <Icon name="arrow" size={16} /></Link>
  );

  if (!bold) return (
    <article id={`cf-${p.slug}`} aria-labelledby={`cf-${p.slug}-t`} className="grid gap-8 py-14 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div className={cx("lg:col-span-7", flip && "lg:order-2")}><ScreenFrame slug={p.slug} label={`${p.slug} · ${FRAMES[p.slug]?.from.includes("demo") ? "demo data" : "repository"}`} /></div>
      <div className="lg:col-span-5">
        {meta(false)}
        <h3 id={`cf-${p.slug}-t`} className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{p.name}</h3>
        <p className="mt-2 text-lg text-muted">{p.subtitle}</p>
        {facts(false)}
        {more(false)}
      </div>
    </article>
  );

  return (
    <article id={`cf-${p.slug}`} aria-labelledby={`cf-${p.slug}-t`} className="relative py-10 lg:py-16">
      <div className="paper flex flex-col rounded-[8px] px-5 pb-8 pt-6 sm:px-10 lg:grid lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pb-12 lg:pt-12">
        <div className={cx("lg:col-span-5", flip && "lg:order-2")}>
          {meta(true)}
          <h3 id={`cf-${p.slug}-t`} className="mt-3 font-display text-[44px] font-bold leading-[.95] tracking-[-.03em] sm:text-[72px]">{p.name}</h3>
          <p className="mt-3 text-lg text-paper-muted">{p.subtitle}</p>
          {facts(true)}
          {more(true)}
        </div>
        <div className="mb-8 max-lg:order-first lg:col-span-7 lg:-mr-20 lg:mt-0 lg:self-center"><ScreenFrame slug={p.slug} label={`${p.slug} · demo data`} /></div>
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
const hrefOf = (w: Item) => (isProject(w) ? (w.slug === "90-day-case-studies" ? "/research" : `/projects/${w.slug}`) : w.href);
const sub = (w: Item) => (isProject(w) ? w.subtitle : w.oneLine.split(". ")[0] + ".");

export function WorkIndex({ look }: { look: Look }) {
  const bold = look === "bold";
  const [params, setParams] = useHydratedSearchParams();
  const group = (PROJECT_GROUPS.some((g) => g.id === params.get("group")) ? params.get("group") : null) as ProjectGroup | null;
  const q = params.get("q") ?? "";
  const shown = useMemo(() => ALL.filter((w) => (!group || w.group === group) && (!q || norm([w.name, w.oneLine, sub(w)].join(" ")).includes(norm(q)))), [group, q]);
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true, preventScrollReset: true }); };

  const chip = (id: string | null, label: string, n: number) => (
    <button key={label} type="button" aria-pressed={group === id} onClick={() => set("group", id)}
      className={cx("min-h-10 shrink-0 rounded-full border px-3.5 text-[13.5px] transition-colors active:scale-[.97]",
        group === id ? "border-ink bg-ink font-semibold text-bg" : "border-line text-muted hover:border-ink/40 hover:text-ink")}>
      {label} <span className="mono-label opacity-70">{n}</span>
    </button>
  );

  return (
    <section id="p-work" aria-labelledby="p-work-t">
      <div className={cx(bold ? "paper" : "grid-faint")}>
        <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-12 sm:px-6 lg:px-10 lg:pt-16">
          <h1 id="p-work-t" className={cx("font-display font-bold tracking-[-.03em]", bold ? "text-[64px] leading-[.9] sm:text-[120px]" : "text-5xl sm:text-6xl")}>Work</h1>
          <p className={cx("mt-4 max-w-[60ch] text-lg leading-relaxed", bold ? "text-paper-muted" : "text-muted")}>
            {ALL.length} pieces in seven groups. Each says what it is: paid work, a product I'm building, a take-home assignment, a workshop or a private tool. <span className={bold ? "" : "hl"}>Screenshots are real</span>; where there is none, the cover says why.
          </p>
        </div>
      </div>

      <div className={cx("sticky top-[64px] z-20 border-b backdrop-blur-xl", bold ? "border-line-soft bg-bg/90" : "border-line-soft bg-bg/85")}>
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div role="group" aria-label="Show one group" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:pb-0">
            {chip(null, "All", ALL.length)}
            {PROJECT_GROUPS.map((g) => chip(g.id, g.label, ALL.filter((w) => w.group === g.id).length))}
          </div>
          <label className="relative block lg:ml-auto lg:w-56">
            <span className="sr-only">Search work</span>
            <input type="search" value={q} onChange={(e) => set("q", e.target.value || null)} placeholder="Search work" className="field" />
          </label>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <p role="status" className="sr-only">{shown.length} of {ALL.length} shown</p>
        {PROJECT_GROUPS.map((g) => {
          const items = shown.filter((w) => w.group === g.id);
          if (!items.length) return null;
          const leads = items.filter((w) => LEAD[g.id].includes(w.slug));
          const rows = items.filter((w) => !LEAD[g.id].includes(w.slug));
          return (
            <section key={g.id} aria-labelledby={`g-${g.id}`} className="border-b border-line-soft py-12 last:border-b-0 lg:py-16">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id={`g-${g.id}`} className={cx("font-display font-bold tracking-tight", bold ? "text-[34px] sm:text-[52px]" : "text-[28px] sm:text-[36px]")}>{g.label}</h2>
                <p className="mono-label shrink-0 text-muted">{items.length}</p>
              </div>
              {leads.length > 0 && (
                <ul className={cx("mt-8 grid gap-8", leads.length > 1 && "md:grid-cols-2", leads.length === 1 && "lg:grid-cols-12")}>
                  {leads.map((w) => <LeadCard key={w.slug} w={w} bold={bold} wide={leads.length === 1} />)}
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
          Ideas, not built: {IDEAS_NOT_BUILT.map((i, n) => <span key={i.name}>{n > 0 && " and "}<Link to={i.href} className="text-ink underline underline-offset-4">{i.name}</Link></span>)}. Written up as concepts; no product exists.
        </p>
      </div>
    </section>
  );
}

function LeadCard({ w, bold, wide }: { w: Item; bold: boolean; wide: boolean }) {
  const href = hrefOf(w);
  const ext = href?.startsWith("http");
  const title = href
    ? ext ? <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">{w.name}</a> : <Link to={href} className="hover:underline">{w.name}</Link>
    : w.name;
  const visual = FRAMES[w.slug] ? <ScreenFrame slug={w.slug} /> : <TextCover slug={w.slug} paper={bold} />;
  return (
    <li className={cx(wide && "lg:col-span-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10")}>
      <div className={cx(wide && (bold ? "lg:col-span-7" : "lg:col-span-6"))}>{visual}</div>
      <div className={cx("mt-5", wide && (bold ? "lg:col-span-5 lg:mt-0" : "lg:col-span-5 lg:col-start-8 lg:mt-0"))}>
        <p className="mono-label text-muted">{statusText(w.status)} · {w.period}</p>
        <h3 className={cx("mt-2 font-display font-bold tracking-tight", bold ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl")}>{title}</h3>
        <p className="mt-2 max-w-[60ch] leading-relaxed text-[#D7DEDA]">{w.oneLine}</p>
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
    <li className="grid gap-1 py-4 sm:grid-cols-[minmax(10rem,14rem)_1fr_auto] sm:items-baseline sm:gap-6">
      <p className="text-[17px]">{name}</p>
      <p className="text-[15px] leading-relaxed text-muted">{sub(w)}{!isProject(w) && w.linkNote && <span className="block text-[13.5px]">{w.linkNote}</span>}</p>
      <p className="mono-label text-muted sm:text-right">{statusText(w.status)} · {w.period}</p>
    </li>
  );
}
