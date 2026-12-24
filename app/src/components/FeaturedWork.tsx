import { Link } from "react-router";
import type { Project } from "~/content/types";
import { Pill, statusTone, cx } from "./ui";
import { Icon } from "./Icon";
import { asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

/** Real screenshots where they exist (CareConnect's repository demo); a typographic cover everywhere else.
 *  No illustrations stand in for a product. */
const SHOT: Record<string, { src: string; w: number; h: number; note: string }> = {
  careconnect: { src: "/screenshots/careconnect--02-family-dashboard-panel.webp", w: 1280, h: 800, note: "Screenshot · repository demo data" },
};

function Cover({ p, wide }: { p: Project; wide: boolean }) {
  const shot = SHOT[p.slug];
  if (shot) return (
    <figure className="relative overflow-hidden border-b border-line-soft bg-raise">
      <img src={asset(shot.src)} alt={`${p.name}: the family dashboard`} width={shot.w} height={shot.h} loading="lazy" decoding="async"
        className="aspect-[16/10] w-full object-cover object-top" />
      <figcaption className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] text-white/85">{shot.note}</figcaption>
    </figure>
  );
  return (
    <div aria-hidden className={cx("relative flex aspect-[16/10] flex-col justify-between overflow-hidden border-b border-line-soft bg-surface p-6", wide && "lg:aspect-auto lg:min-h-[260px]")}>
      <span className="font-mono text-[11px] uppercase tracking-[.14em] text-dim">{p.kindLabel}</span>
      <span>
        <span className="block max-w-[16ch] font-display text-[34px] font-bold leading-[1.05] tracking-tight text-ink sm:text-[40px]">{p.subtitle}</span>
      </span>
    </div>
  );
}

/** One featured project: problem, what I did, the result or honest status. */
export function FeaturedCard({ p, wide = false }: { p: Project; wide?: boolean }) {
  const b = p.brief;
  return (
    <article className={cx("card card-link group relative flex flex-col overflow-hidden", wide && "lg:col-span-2 lg:grid lg:grid-cols-[1fr_1.1fr]")} data-testid="featured-card">
      <Cover p={p} wide={wide} />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2"><Pill tone={statusTone(p.status)}>{p.status}</Pill></div>
        <h3 className="text-2xl font-bold" style={{ viewTransitionName: `project-${p.slug}` }}>
          <Link to={`/projects/${p.slug}`} viewTransition onClick={() => track("project_opened", { slug: p.slug, from: "home" })}
            className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </h3>
        <p className="text-sm text-muted">{p.role} · {p.period}</p>
        {b ? (
          <dl className="mt-5 grid gap-4 text-[15px] leading-relaxed">
            <div><dt className="label">Problem</dt><dd className="mt-1 text-[#C9D2CD]">{b.problem}</dd></div>
            <div><dt className="label">What I did</dt><dd className="mt-1 text-[#C9D2CD]">{b.did}</dd></div>
            <div><dt className="label">Result</dt><dd className="mt-1 text-[#C9D2CD]">{b.result}</dd></div>
          </dl>
        ) : <p className="mt-4 text-[15px] text-[#C9D2CD]">{p.oneLine}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-ink">Read the case study <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" /></span>
      </div>
    </article>
  );
}
