import { Link } from "react-router";
import type { Project } from "~/content/types";
import { Pill, statusTone, cx } from "./ui";
import { Icon } from "./Icon";
import { THIRD_PARTY_MARK } from "~/content/cinematic";
import { track } from "~/lib/analytics";

export function ProjectCard({ p, headingLevel = 3 }: { p: Project; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="card card-link group relative flex flex-col overflow-hidden" data-cursor="view">
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Pill tone={statusTone(p.status)}>{p.status}</Pill>
          <span className="label">{p.kindLabel}</span>
        </div>
        <H className="text-card" style={{ viewTransitionName: `project-${p.slug}` }}>
          <Link to={`/projects/${p.slug}`} onClick={() => track("project_opened", { slug: p.slug })} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </H>
        <p className="text-small text-muted">{p.subtitle} · {p.period}</p>
        <p className="mt-3 text-small text-ink-soft">{p.oneLine}</p>
        {THIRD_PARTY_MARK[p.slug] && <p className="mt-2 text-small text-dim">{THIRD_PARTY_MARK[p.slug]}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-small font-semibold text-ink">View case study <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" /></span>
      </div>
    </article>
  );
}

export function StatCard({ value, label, definition, className = "" }: { value: string; label: string; definition: string; className?: string }) {
  return (
    <div className={cx("card p-5", className)}>
      <p className="font-display text-section text-ink">{value}</p>
      <p className="mt-1 font-semibold text-ink">{label}</p>
      <p className="mt-2 text-small text-dim">{definition}</p>
    </div>
  );
}
