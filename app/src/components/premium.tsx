import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Link } from "react-router";
import { projects, workNotes } from "~/content/projects";
import { PROJECT_GROUPS, type Project, type ProjectGroup, type WorkNote } from "~/content/types";
import { cardColor } from "~/content/project-color";
import { useStuckRow } from "~/lib/useStuckRow";
import { SHOTS } from "~/content/shots";
import { norm } from "~/lib/text";
import { useHydratedSearchParams } from "~/lib/useHydratedSearchParams";
import { Button, cx } from "~/components/ui";
import { sentenceLabel } from "~/lib/label";
import { ROLE_VIEWS, lensById, lensScore } from "~/content/lenses";
import { Arrive, Rise } from "~/motion/effects";
import { onScrollFrame, reducedMotion } from "~/motion/scroll";
import { Icon } from "./Icon";
import { ProofMark } from "./Proof";
import { WorkPicture } from "./WorkPicture";

/** "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED" -> "Open source · v0.1.0 · Not medically validated" */
export const statusText = sentenceLabel;

/** Labels in one line, each part said once: "Professional · team product · Professional · Kendra" keeps one "Professional". */
export function labelLine(...labels: string[]) {
  const seen = new Set<string>();
  return labels.filter(Boolean).flatMap((l) => l.split(" · ")).filter((part) => { const k = part.toLowerCase(); return !seen.has(k) && seen.add(k); }).join(" · ");
}

/* ---------------------------------------------------------------- work index */

type Item = Project | WorkNote;
const isProject = (w: Item): w is Project => "kind" in w;
/** What one card of the group is called. The status and the dates follow it. */
const KIND: Record<ProjectGroup, string> = {
  professional: "Professional", building: "My product", challenges: "Challenge", "take-home": "Take-home assignment",
  academic: "Academic case", tools: "Tool for myself", writing: "Research and writing",
};
/** The order on the page: by group, and inside a group the work with the most to open first. */
const FIRST = ["evamastu", "careconnect", "sehatbench", "ghargyaan", "nexus", "aaroh", "proofflow", "rupee-radar"];
const rank = (w: Item) => (FIRST.includes(w.slug) ? FIRST.indexOf(w.slug) : FIRST.length);
const groupAt = (w: Item) => PROJECT_GROUPS.findIndex((g) => g.id === w.group);
const ALL: Item[] = [...projects, ...workNotes].sort((a, b) => groupAt(a) - groupAt(b) || rank(a) - rank(b));

const hrefOf = (w: Item) => (isProject(w) ? (w.slug === "90-day-case-studies" ? "/case-studies" : `/projects/${w.slug}`) : w.href);
const metaLine = (w: Item) => (isProject(w) && w.workLine) || labelLine(KIND[w.group], statusText(w.status), w.period);
/** What the product does, or what I did. */
const line = (w: Item) => (isProject(w) ? w.oneLine : w.card ?? w.oneLine);
/** Work with no public screen is one short card across the page, so it never looks like an empty one. */
const noScreen = (w: Item) => isProject(w) && w.coverStory?.steps.length === 1;

/** Rows of two large and three small cards, in turn; the last rows never leave one card alone. */
export function rows(n: number): number[] {
  const out: number[] = [];
  for (let left = n, want = 2; left > 0; want = 5 - want) {
    const take = left <= 3 ? left : left === 4 ? 2 : want;
    out.push(take); left -= take;
  }
  return out;
}
const SIZE = { 1: "wide", 2: "half", 3: "third" } as const;
type Size = (typeof SIZE)[1 | 2 | 3];
/** The size of each card. `end` marks the odd one out where a tablet shows two in a row. */
function sizes(short: boolean[]): { size: Size | "short"; end: boolean }[] {
  const out: { size: Size | "short"; end: boolean }[] = [];
  const run = (n: number) => rows(n).flatMap((k) => Array<Size>(k).fill(SIZE[k as 1 | 2 | 3])).forEach((size, i) => out.push({ size, end: n % 2 === 1 && i === n - 1 }));
  let n = 0;
  for (const s of short) { if (s) { run(n); n = 0; out.push({ size: "short", end: false }); } else n++; }
  run(n);
  return out;
}

/** On a touch screen the name nearest the middle is the bold one (a mouse does this by pointing). */
function useNearestName(list: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const el = list.current;
    if (!el || reducedMotion() || matchMedia("(hover: hover)").matches) return;
    const names = [...el.querySelectorAll<HTMLElement>(".weigh")];
    el.dataset.near = "";
    const stop = onScrollFrame((_, h) => {
      const gap = names.map((n) => { const b = n.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - h * 0.42); });
      const at = gap.indexOf(Math.min(...gap));
      names.forEach((n, i) => n.toggleAttribute("data-on", i === at));
    });
    return () => { stop(); delete el.dataset.near; };
  }, [list, key]);
}

export function WorkIndex() {
  const [params, setParams] = useHydratedSearchParams();
  const group = (PROJECT_GROUPS.some((g) => g.id === params.get("group")) ? params.get("group") : null) as ProjectGroup | null;
  const q = params.get("q") ?? "";
  const role = (ROLE_VIEWS as readonly string[]).includes(params.get("role") ?? "") ? params.get("role")! : null;
  const lens = lensById(role);
  const shown = useMemo(() => {
    const score = (w: Item) => (role && isProject(w) ? lensScore(role, w.categories) : 0);
    return ALL.filter((w) => (!group || w.group === group) && (!q || norm([w.name, w.oneLine, line(w), isProject(w) ? w.subtitle : ""].join(" ")).includes(norm(q))))
      .map((w, i) => ({ w, i, s: score(w) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.w);
  }, [group, q, role]);
  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true, preventScrollReset: true });
  };
  const list = useRef<HTMLUListElement>(null), view = `${group}|${role}|${q}`, first = useRef(view);
  useNearestName(list, view);
  const bar = useRef<HTMLDivElement>(null);
  useStuckRow(bar);
  const size = sizes(shown.map(noScreen)), on = [group, q, role].filter(Boolean).length;
  const [open, setOpen] = useState(false); // phones only: one button opens the three controls

  return (
    <section id="p-work" aria-labelledby="p-work-t" className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 sm:px-6 lg:px-10 lg:pt-16">
      <Rise as="h1" first id="p-work-t" className="text-title">Work you can open</Rise>
      <p className="mt-4 max-w-[60ch] text-lead text-muted">Paid work, my own products, and challenges. Each one is labelled, so you know what it was.</p>

      <Button className="mt-6 sm:hidden" aria-expanded={open} aria-controls="work-tools" onClick={() => setOpen(!open)}>Filter{on > 0 && <span data-proof-skip> ({on} on)</span>}<Icon name="down" size={16} className={cx("transition-transform", open && "rotate-180")} /></Button>
      <div id="work-tools" className="work-tools" data-open={open || undefined}>
        <label className="work-role">
          <span className="sr-only">Show the work that fits</span>
          <select value={role ?? ""} onChange={(e) => set("role", e.target.value || null)} className="field" data-testid="role-view">
            <option value="">Any role</option>
            {ROLE_VIEWS.map((id) => <option key={id} value={id}>{lensById(id)!.label.replace(" (applying for)", "")}</option>)}
          </select>
        </label>
        <label className="work-search">
          <span className="sr-only">Search work</span>
          <input type="search" value={q} onChange={(e) => set("q", e.target.value || null)} placeholder="Search work" className="field" />
        </label>
      </div>

      {/* one glass row: every group is in sight, or in one list where they do not fit */}
      <div ref={bar} data-filter-row="wide" className="glass work-filter" data-open={open || undefined}>
        <div role="group" aria-label="Show one group" className="work-groups">
          {[{ id: null, label: "All" }, ...PROJECT_GROUPS].map((g) => (
            <button key={g.label} type="button" aria-pressed={group === g.id} onClick={() => set("group", g.id)}>{g.label}</button>
          ))}
        </div>
        <label className="work-group-list">
          <span className="sr-only">Show one group</span>
          <select value={group ?? ""} onChange={(e) => set("group", e.target.value || null)} data-testid="group-view">
            <option value="">All work</option>
            {PROJECT_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </label>
      </div>

      <p role="status" data-proof-skip className="sr-only">{shown.length} of {ALL.length} shown</p>
      {lens && (
        <p className="mt-8 max-w-[62ch] text-ink-soft" data-testid="role-strip">
          The most relevant for {lens.label.replace(" (applying for)", "")} come first. Only the order changes. <Link to={`/recruiter?role=${lens.id}`} className="text-ink underline underline-offset-4">Skills for this role</Link>
        </p>
      )}
      {shown.length > 0
        ? <ul key={view} ref={list} data-oz-avoid className={cx("work-grid", view !== first.current && "work-changed")}>
            {shown.map((w, i) => <WorkCard key={w.slug} w={w} {...size[i]} order={i} />)}
          </ul>
        : <div className="py-20 text-center">
            <p className="text-lead">Nothing matches that yet. Clear the filters to see everything.</p>
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })} className="mt-3 min-h-11 underline underline-offset-4">Clear the filters</button>
          </div>}
    </section>
  );
}

/** One piece of work: its label, its name, one line, and its real picture. The whole card opens it. */
function WorkCard({ w, size, end, order }: { w: Item; size: Size | "short"; end: boolean; order: number }) {
  const href = hrefOf(w), first = order < 2;
  const name = <span className="weigh" data-name={w.name}>{w.name}</span>;
  return (
    <Arrive as="li" order={order % 3} className={cx("color-card work-card", first && "arrive-first")} data-color={cardColor(w.slug)} data-size={size} data-end={end || undefined} data-testid="work-card" data-group={w.group}>
      <div className="work-words" data-proof-scope>
        <p className="text-small text-muted">{metaLine(w)}<ProofMark id={`project:${w.slug}`} /></p>
        <h2 className="mt-1 text-section">
          {!href ? name : href.startsWith("http") ? <a href={href} target="_blank" rel="noopener noreferrer" className="work-open">{name}<span className="sr-only"> (opens in a new tab)</span></a> : <Link to={href} className="work-open">{name}</Link>}
        </h2>
        <p className="mt-2 max-w-[44ch] text-ink-soft">{line(w)}</p>
        {!isProject(w) && w.linkNote && <p className="mt-2 text-small text-muted">{w.linkNote}</p>}
      </div>
      <div className="work-shot" data-shot><WorkPicture slug={w.slug} eager={first} narrow={size === "third"} /></div>
    </Arrive>
  );
}
