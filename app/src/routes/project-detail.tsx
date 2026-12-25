import { useOpenOnHash } from "~/lib/useOpenOnHash";
import { AiUseLine } from "~/components/AiUseLine";
import { project3dPath, CORPUS_SLUG } from "~/lib/immersive";
import { worlds } from "~/content/universe";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { projects } from "~/content/projects";
import { capabilityById } from "~/content/capabilities";
import { districtById } from "~/content/districts";
import { Container, Pill, Blocks, ButtonLink, cx, evidenceTone } from "~/components/ui";
import { ScreenFrame, TextCover, statusText } from "~/components/premium";
import { FRAMES } from "~/content/frames";
import { source } from "~/content/sources";
import { Icon } from "~/components/Icon";
import { Screenshots } from "~/components/Screenshots";
import { TrySehatBench } from "~/components/TrySehatBench";
import { seo } from "~/lib/meta";
import { ProofMark, Proved } from "~/components/Proof";
import { caseProof } from "~/content/proof";
import type { Route } from "./+types/project-detail";

export const meta = ({ params }: Route.MetaArgs) => {
  const p = projects.find((x) => x.slug === params.slug);
  // each actual project has its own share card (scripts/build-og-projects.mjs); the research corpus uses the site card
  return p ? seo(`${p.name} — case study`, `${p.name}: ${p.oneLine}`, `/projects/${p.slug}`, p.slug === CORPUS_SLUG ? undefined : `/og/${p.slug}.png`) : seo("Not found", "Project not found", "/projects");
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) throw new Response("Not found", { status: 404 });
  const proofId = caseProof(p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const [active, setActive] = useState<string | undefined>(p.sections[0]?.key);
  const moreRef = useOpenOnHash();

  useEffect(() => {
    const els = p.sections.map((s) => document.getElementById(s.key)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id); }, { rootMargin: "-90px 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [p]);

  const district = p.district ? districtById(p.district) : undefined;
  const has3d = p.slug === CORPUS_SLUG || worlds.some((w) => w.slug === p.slug);
  return (
    <article>
      {/* first screen: the problem, my role, the key decision and the result or honest status */}
      <header className="border-b border-line-soft">
        <Container wide className="pb-14 pt-10 sm:pb-16 sm:pt-14">
          <Link to="/projects" viewTransition className="inline-flex min-h-8 items-center gap-2 text-sm text-muted hover:text-ink"><Icon name="back" size={16} />All work</Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <p className="mono-label text-muted">{statusText(p.status)} · {p.kindLabel}{p.kindLabel.includes(p.period) ? "" : ` · ${p.period}`}</p>
              <h1 className="mt-4 font-display text-5xl font-bold tracking-tight sm:text-7xl">{p.name}</h1>
              <p className="mt-3 max-w-3xl text-xl text-muted">{p.subtitle}</p>
            </div>
            <div className="lg:col-span-6" style={{ viewTransitionName: `shot-${p.slug}` }}>
              {FRAMES[p.slug] ? <ScreenFrame slug={p.slug} eager label={`${p.slug} · ${FRAMES[p.slug].from.includes("demo") ? "demo data" : "repository"}`} /> : <TextCover slug={p.slug} />}
              {FRAMES[p.slug] && <p className="mt-2 text-sm text-muted">{FRAMES[p.slug].from}</p>}
            </div>
          </div>
          <div {...(proofId ? { "data-proof-scope": "" } : {})}>
          <h2 className="mt-12 mono-label text-muted">The 60-second version{proofId && <ProofMark id={proofId} />}</h2>
          <dl className="mt-4 grid gap-x-10 border-t border-line-soft md:grid-cols-2" data-testid="project-brief">
            {([["Problem", p.brief?.problem ?? p.oneLine], ["My role", p.role], ["Key decision", p.brief?.decision], ["Result or status", p.brief?.result ?? statusText(p.status)]] as const)
              .filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="border-b border-line-soft py-5"><dt className="mono-label text-muted">{k}</dt><dd className="mt-2 text-base leading-relaxed text-ink-soft">{proofId ? <Proved>{String(v)}</Proved> : v}</dd></div>
            ))}
          </dl>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {p.repo && <ButtonLink to={p.repo.href} external icon="github" aria-label={`View repository: ${p.repo.label}`}>View repository</ButtonLink>}
            {has3d && <ButtonLink to={project3dPath(p.slug)} variant="ghost" icon="explore">{p.slug === CORPUS_SLUG ? "See all 90 on the 3D Earth" : "View in 3D"}</ButtonLink>}
          </div>
        </Container>
      </header>

      <Container wide className="grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Case study sections" className="lg:sticky lg:top-24 lg:self-start">
          <details className="card lg:hidden" open={false}>
            <summary className="cursor-pointer list-none px-4 py-3 font-medium" data-proof-skip>Sections ({p.sections.length})</summary>
            <ol className="grid gap-1 px-2 pb-3">{[...(p.slug === "sehatbench" ? [{ key: "try", title: "Try SehatBench" }] : []), ...p.sections, { key: "claims", title: "Evidence" }].map((s) => <li key={s.key}><a href={`#${s.key}`} className="block rounded-lg px-2 py-2 text-sm text-muted hover:bg-raise hover:text-ink">{s.title}</a></li>)}</ol>
          </details>
          <ol className="hidden gap-0.5 border-l border-line lg:grid">
            {p.sections.map((s) => (
              <li key={s.key}><a href={`#${s.key}`} aria-current={active === s.key ? "location" : undefined}
                className={cx("-ml-px block border-l-2 py-1.5 pl-4 text-sm", active === s.key ? "border-green text-ink" : "border-transparent text-dim hover:text-ink")}>{s.title}</a></li>
            ))}
            <li><a href="#claims" className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-dim hover:text-ink">Evidence</a></li>
          </ol>
        </nav>

        <div className="min-w-0 max-w-3xl">
          <AiUseLine slug={p.slug} />
          {p.slug === "sehatbench" && <TrySehatBench />}
          <Screenshots project={p.slug} />

          {/* the first section stays open; the rest of the case study is one tap away (a section link opens it) */}
          {p.sections.slice(0, 1).map((s) => <CaseSection key={s.key} s={s} proofId={proofId} />)}
          {p.sections.length > 1 && (
            <details ref={moreRef} className="group mb-12" data-testid="case-more">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-5 text-sm font-medium hover:border-ink [&::-webkit-details-marker]:hidden">
                <span data-proof-skip>Read the full case study ({p.sections.length - 1} more sections)</span> <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-8">
                {p.sections.slice(1).map((s) => <CaseSection key={s.key} s={s} proofId={proofId} />)}
              </div>
            </details>
          )}

          <section id="claims" aria-labelledby="evidence-h" className="mb-12 scroll-mt-24 rounded-[14px] border border-line p-6 sm:p-8" data-testid="evidence-panel" {...(proofId ? { "data-proof-scope": "" } : {})}>
            <h2 id="evidence-h" className="text-2xl font-bold">Evidence{proofId && <ProofMark id={proofId} />}</h2>
            <p className="mt-2 text-sm text-muted">Each claim on this page, how it is backed, and what this work does not show.</p>
            <ul className="mt-6 grid gap-4">
              {p.highlights.map((h) => (
                <li key={h.text} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <span><Pill tone={evidenceTone(h.status)}>{h.status}</Pill></span>
                  <span className="text-sm leading-relaxed text-ink-soft">{proofId ? <Proved>{h.text}</Proved> : h.text}{" "}
                    {h.sources.map((id) => {
                      const src = source(id), cls = "mono-label text-muted underline underline-offset-4 [overflow-wrap:anywhere] hover:text-ink";
                      if (!src.href) return <span key={id} className="mono-label text-muted">{src.label}</span>;
                      // site pages go through the router, so they keep the /portfolio/ base path on GitHub Pages
                      return src.href.startsWith("http")
                        ? <a key={id} href={src.href} target="_blank" rel="noopener noreferrer" className={cls}>{src.label}</a>
                        : <Link key={id} to={src.href} className={cls}>{src.label}</Link>;
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <h3 className="mt-8 font-semibold">What this does not show</h3>
            <ul className="mt-3 grid gap-2 text-sm text-muted">{p.limits.map((l) => <li key={l} className="flex gap-2"><span aria-hidden>–</span>{l}</li>)}</ul>
          </section>

          <section aria-labelledby="skills-h" className="mb-12">
            <h2 id="skills-h" className="mb-4 text-2xl font-bold">Capabilities shown</h2>
            <ul className="flex flex-wrap gap-2">
              {p.skills.map((id) => { const c = capabilityById(id); return c ? <li key={id}><Link to={`/skills/${id}`} className="inline-block rounded-lg border border-line px-3 py-1.5 text-sm hover:border-green/60">{c.name}</Link></li> : null; })}
            </ul>
            {district && <p className="mt-6 text-sm text-muted">In Explore Mode this project sits in <Link to={`/explore?d=${district.id}`} className="text-ink underline underline-offset-4">{district.name}</Link>.</p>}
          </section>

          <nav aria-label="More projects" className="grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
            <Link to={`/projects/${prev.slug}`} className="card card-link p-5"><span className="label">Previous project</span><span className="mt-1 flex items-center gap-2 font-medium"><Icon name="left" size={16} />{prev.name}</span></Link>
            <Link to={`/projects/${next.slug}`} className="card card-link p-5 sm:text-right"><span className="label">Next project</span><span className="mt-1 flex items-center gap-2 font-medium sm:justify-end">{next.name}<Icon name="right" size={16} /></span></Link>
          </nav>
        </div>
      </Container>
    </article>
  );
}

/** One part of a project's case study, with its sources line. */
function CaseSection({ s, proofId }: { s: (typeof projects)[number]["sections"][number]; proofId?: string }) {
  return (
    <section id={s.key} aria-labelledby={`${s.key}-h`} className="mb-12 scroll-mt-24" {...(proofId ? { "data-proof-scope": "" } : {})}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 id={`${s.key}-h`} className="text-2xl font-bold">{s.title}{proofId && <ProofMark id={proofId} />}</h2>
        {s.tag && <Pill tone="amber">{s.tag}</Pill>}
      </div>
      <Blocks blocks={s.blocks} proved={Boolean(proofId)} />
      {s.sources && <p className="mt-4 text-sm"><a href="#claims" className="mono-label text-muted underline decoration-line underline-offset-4 hover:text-ink">Sources: {s.sources.map((id) => source(id).label.split(" — ")[0]).filter((v, n, a) => a.indexOf(v) === n).join(", ")}</a></p>}
    </section>
  );
}
