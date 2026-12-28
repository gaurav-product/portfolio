import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { OLD_ROLE_REDIRECTS } from "~/content/roles";
import { BASE, SITE_URL, pagePath } from "~/lib/meta";
import { experience } from "~/content/experience";
import { projects } from "~/content/projects";
import { Container, Pill, SourceLinks, ButtonLink } from "~/components/ui";
import { ProjectCard } from "~/components/cards";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";
import type { Route } from "./+types/experience-detail";

export const meta = ({ params }: Route.MetaArgs) => {
  const moved = OLD_ROLE_REDIRECTS[params.id ?? ""];
  if (moved) return [
    { title: "Moved · Gaurav.OS" }, { name: "robots", content: "noindex" },
    { httpEquiv: "refresh", content: `0; url=${BASE}/experience/${moved}` },
    ...(SITE_URL ? [{ tagName: "link", rel: "canonical", href: SITE_URL + pagePath(`/experience/${moved}`) }] : []),
  ];
  const r = experience.find((x) => x.id === params.id);
  return r ? seo(`${r.role} · ${r.employer}`, r.scope, `/experience/${r.id}`) : seo("Not found", "Role not found", "/experience");
};

/** An old role address (the role was retitled): move on to the new one. */
function Moved({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace: true }); }, [to, navigate]);
  return <Container className="py-24 text-center" data-testid="moved"><h1 className="text-section">This page has moved. Here's the new one.</h1><p className="mt-3 text-muted"><Link to={to} className="underline underline-offset-4">Continue to the new page</Link></p></Container>;
}

/** A long job title goes onto two lines on a phone. */
const WRAP = "max-w-full max-sm:whitespace-normal! py-2 text-center";

export default function RoleDetail() {
  const { id } = useParams();
  const moved = OLD_ROLE_REDIRECTS[id ?? ""];
  if (moved) return <Moved to={`/experience/${moved}`} />;
  const i = experience.findIndex((x) => x.id === id);
  const r = experience[i];
  if (!r) throw new Response("Not found", { status: 404 });
  const prev = experience[i - 1], next = experience[i + 1];
  return (
    <Container className="py-12">
      <Link to="/experience" className="inline-flex min-h-8 items-center gap-2 text-small text-muted hover:text-ink"><Icon name="back" size={16} />All experience</Link>
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2"><span className="label">{r.period}</span>{r.type && <Pill tone="green">{r.type}</Pill>}<Pill>Employment</Pill></div>
        <h1 className="mt-3 text-title">{r.role}</h1>
        {r.focus && <p className="mt-2 text-lead text-ink/80">{r.focus}</p>}
        <p className="mt-2 text-lead text-muted">{r.employer} · {r.location}</p>
      </header>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-10">
          <section aria-labelledby="scope"><h2 id="scope" className="label mb-3">Scope</h2><p className="text-lead text-ink-soft">{r.scope}</p></section>
          {r.work.length > 0 && <section aria-labelledby="work"><h2 id="work" className="label mb-3">Key work</h2>
            <div className="prose-os"><ul>{r.work.map((w) => <li key={w}>{w}</li>)}</ul></div></section>}
          {r.outcomes.length > 0 && <section aria-labelledby="outcomes"><h2 id="outcomes" className="label mb-3">Evidence-supported outcomes</h2>
            <ul className="grid gap-3 sm:grid-cols-2">{r.outcomes.map((o) => <li key={o.label} className="card p-4"><p className="font-display text-card">{o.value}</p><p className="text-small text-muted">{o.label}</p></li>)}</ul>
          </section>}
          <SourceLinks ids={r.sources} />
        </div>
        <aside className="grid content-start gap-6">
          {r.tools.length > 0 && <div className="card p-5"><h2 className="label mb-3">Tools and methods</h2><ul className="flex flex-wrap gap-1.5">{r.tools.map((t) => <li key={t} className="rounded-md bg-raise px-2 py-0.5 text-small">{t}</li>)}</ul></div>}
          {r.related.length > 0 && <div><h2 className="label mb-3">Related project</h2>{r.related.map((s) => { const p = projects.find((x) => x.slug === s); return p ? <ProjectCard key={s} p={p} /> : null; })}</div>}
        </aside>
      </div>
      <nav aria-label="Other roles" className="mt-14 flex flex-wrap justify-between gap-3 border-t border-line pt-6">
        {prev ? <ButtonLink to={`/experience/${prev.id}`} icon="left" className={WRAP}>{prev.role}</ButtonLink> : <span />}
        {next && <ButtonLink to={`/experience/${next.id}`} className={WRAP}>{next.role} <Icon name="right" /></ButtonLink>}
      </nav>
    </Container>
  );
}
