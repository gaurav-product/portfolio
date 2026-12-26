import { Link } from "react-router";
import { experience, learningByBuilding } from "~/content/experience";
import { Pill } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { Proved } from "~/components/Proof";

/** The three roles, newest first, after the "Learning product by building"
 *  block, which is marked as independent work, not a job. */
export function ExperienceList({ compact = false }: { compact?: boolean }) {
  if (compact) return <ExperienceBrief />;
  return (
    <ol className="relative grid gap-5 border-l border-line pl-6 sm:pl-10" data-testid="experience-list">
      <li className="relative">
        <span className="absolute -left-[31px] top-7 size-3 rounded-full border-2 border-muted bg-bg sm:-left-[47px]" aria-hidden />
        <article className="rounded-2xl border border-dashed border-line p-6" data-testid="learning-block">
          <div className="flex flex-wrap items-center gap-2"><span className="label"><Proved>{learningByBuilding.period}</Proved></span><Pill>{learningByBuilding.label}</Pill></div>
          <h3 className="mt-3 font-display text-2xl font-bold">{learningByBuilding.title}</h3>
          <p className="mt-2 text-ink-soft">{learningByBuilding.summary}</p>
        </article>
      </li>
      {experience.map((r) => (
        <li key={r.id} className="relative">
          <span className="absolute -left-[31px] top-7 size-3 rounded-full bg-ink ring-4 ring-bg sm:-left-[47px]" aria-hidden />
          <article className="card p-6" data-testid="role">
            <div className="flex flex-wrap items-center gap-2"><span className="label"><Proved>{r.period}</Proved></span>{r.type && <Pill tone="green">{r.type}</Pill>}</div>
            <h3 className="mt-3 font-display text-2xl font-bold"><Link to={`/experience/${r.id}`} className="hover:text-ink">{r.role}</Link></h3>
            {r.focus && <p className="mt-1 text-ink/85">{r.focus}</p>}
            <p className="text-muted">{r.employer} · {r.location}</p>
            {r.work.length > 0 && <ul className="mt-4 grid list-disc gap-1.5 pl-5 text-ink-soft marker:text-muted">{r.work.map((w) => <li key={w}><Proved>{w}</Proved></li>)}</ul>}
            {r.outcomes.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{r.outcomes.map((o) => <li key={o.label}><span className="inline-flex items-baseline gap-1.5 rounded-lg border border-line-soft bg-raise/60 px-3 py-1 text-sm text-muted"><b className="font-semibold text-ink">{o.value}</b><Proved>{o.label}</Proved></span></li>)}</ul>}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link to={`/experience/${r.id}`} className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-ink">Role details <Icon name="arrow" size={16} /></Link>
              {r.related.map((s) => <Link key={s} to={`/projects/${s}`} className="min-h-6 text-sm text-muted underline underline-offset-4 hover:text-ink">Evamastu</Link>)}
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

/** Home: one short row per role, newest first. The work, outcomes and links are on /experience. */
function ExperienceBrief() {
  const rows = [
    { key: "building", period: learningByBuilding.period, title: learningByBuilding.title, sub: learningByBuilding.label, to: "/experience" },
    ...experience.map((r) => ({ key: r.id, period: r.period, title: r.role, sub: `${r.employer} · ${r.location}`, to: `/experience/${r.id}` })),
  ];
  return (
    <ol className="divide-y divide-line border-y border-line" data-testid="experience-list">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6" data-testid="role-brief">
          <span className="label"><Proved>{r.period}</Proved></span>
          <div>
            <h3 className="font-semibold"><Link to={r.to} className="hover:underline">{r.title}</Link></h3>
            <p className="text-sm text-muted">{r.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
