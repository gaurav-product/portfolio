import { splitSections } from "~/lib/sections";
import { useOpenOnHash } from "~/lib/useOpenOnHash";
import { CORPUS_SLUG } from "~/content/projects";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { projects } from "~/content/projects";
import { capabilityById } from "~/content/capabilities";
import { Container, Pill, Blocks, ButtonLink, cx, evidenceTone } from "~/components/ui";
import { labelLine, statusText } from "~/components/premium";
import { WorkPicture } from "~/components/WorkPicture";
import { planetPath } from "~/content/stops";
import { DEMOS } from "~/content/demos";
import { cardColor } from "~/content/project-color";
import { FUNNEL, SHOTS } from "~/content/shots";
import { aiUse, aiUseProofId } from "~/content/ai-use";
import { source } from "~/content/sources";
import { Icon } from "~/components/Icon";
import { Screenshots } from "~/components/Screenshots";
import { TrySehatBench } from "~/components/TrySehatBench";
import { seo } from "~/lib/meta";
import { claimLabel } from "~/lib/label";
import { ProofMark, Proved } from "~/components/Proof";
import { caseProof } from "~/content/proof";
import type { Route } from "./+types/project-detail";

export const meta = ({ params }: Route.MetaArgs) => {
  const p = projects.find((x) => x.slug === params.slug);
  // each actual project has its own share card (scripts/build-og-projects.mjs); the research corpus uses the site card
  return p ? seo(`${p.name} · Case study`, `${p.name}: ${p.oneLine}`, `/projects/${p.slug}`, p.slug === CORPUS_SLUG ? undefined : `/og/${p.slug}.png`) : seo("Not found", "Project not found", "/projects");
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) throw new Response("Not found", { status: 404 });
  const planet = planetPath(p.slug), proofId = caseProof(p.slug), demo = DEMOS.find((d) => d.slug === p.slug), ai = aiUse(p.slug), aiProof = aiUseProofId(p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const [active, setActive] = useState<string | undefined>(p.sections[0]?.key);
  const moreRef = useOpenOnHash();

  useEffect(() => {
    const els = p.sections.map((s) => document.getElementById(s.key)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id); }, { rootMargin: "-90px 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [p]);

  const [main, rest] = splitSections([...(p.slug === "sehatbench" ? [{ key: "try", title: "Try SehatBench" }] : []), ...p.sections.map(({ key, title }) => ({ key, title })), { key: "claims", title: "Evidence" }]);
  const link = ({ key, title }: { key: string; title: string }) => (
    <li key={key}><a href={`#${key}`} aria-current={active === key ? "location" : undefined}
      className={cx("-ml-px flex min-h-11 items-center border-l-2 pl-4 text-small lg:min-h-9", active === key ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink")}>{title}</a></li>
  );

  return (
    <article>
      {/* first screen: what it is, one main action and the picture, which grows out of the card that was opened */}
      <header>
        <Container wide className="pb-14 pt-12 sm:pb-16 lg:pt-16">
          <Link to="/projects" className="-mt-10 mb-2 flex h-8 w-fit items-center gap-2 text-small text-muted hover:text-ink"><Icon name="back" size={16} />All work</Link>
          <div className="project-top">
            <div>
              <h1 className="text-title">{p.name}</h1>
              <p className="mt-4 max-w-[34ch] text-lead text-muted">{p.subtitle}</p>
              <p className="mt-4 text-small text-muted">{labelLine(statusText(p.status), p.kindLabel, p.kindLabel.includes(p.period) ? "" : p.period)}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
                {demo && <ButtonLink to={demo.external ? demo.to : "#try"} variant="primary" newTab={demo.external} aria-label={`Open the demo: ${p.name}`}>Open the demo</ButtonLink>}
                {p.repo && <a href={p.repo.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4" aria-label={`View repository: ${p.repo.label} (opens in a new tab)`}><Icon name="github" size={18} />View repository</a>}
                {planet && <Link to={planet} className="inline-flex min-h-11 items-center underline underline-offset-4">See it in the solar system</Link>}
              </div>
            </div>
            <div>
              <div className="color-card project-shot" data-color={cardColor(p.slug)}><WorkPicture slug={p.slug} eager /></div>
              <p className="mt-3 text-small text-muted">{SHOTS[p.slug]?.from ?? (p.slug === FUNNEL.slug ? FUNNEL.from : p.privateNote)}</p>
              {p.notAffiliated && <p className="mt-2 text-small text-muted">{p.notAffiliated}</p>}
            </div>
          </div>
          <div {...(proofId ? { "data-proof-scope": "" } : {})}>
          <h2 className="mt-16 text-card">In short{proofId && <ProofMark id={proofId} />}</h2>
          <dl className="mt-4 grid gap-x-10 border-t border-line-soft md:grid-cols-2" data-testid="project-brief">
            {([p.brief?.problem ? ["Problem", p.brief.problem] : ["What it is", p.oneLine], ["What I did", p.brief?.did ?? ai.me], ["The decision that mattered", p.brief?.decision], ["Where it stands", p.brief?.result ?? statusText(p.status)]] as const)
              .filter(([k, v]) => v || (k === "What I did" && ai.ai)).map(([k, v]) => (
              <div key={k} className="border-b border-line-soft py-5" {...(k === "What I did" && ai.ai ? { "data-testid": "ai-use", "data-proof-scope": "" } : {})}>
                {v && <><dt className="mono-label text-muted">{k}</dt><dd className="mt-2 text-body text-ink-soft">{proofId ? <Proved>{String(v)}</Proved> : v}{k === "What I did" && ai.meHref && <> <a href={ai.meHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">See the record</a></>}</dd></>}
                {k === "What I did" && ai.ai && <><dt className={cx("mono-label text-muted", v && "mt-4")}>What AI helped with{aiProof && <ProofMark id={aiProof} />}</dt><dd className="mt-2 text-body text-ink-soft">{ai.ai}</dd></>}
              </div>
            ))}
          </dl>
          </div>
        </Container>
      </header>

      <Container wide className="grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Case study sections" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="grid gap-0.5 border-l border-line">{main.map(link)}</ol>
          {rest.length > 0 && (
            <details className="mt-2" data-testid="all-sections">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 pl-4 text-small font-semibold [&::-webkit-details-marker]:hidden">All sections<Icon name="down" size={16} /></summary>
              <ol className="grid gap-0.5 border-l border-line">{rest.map(link)}</ol>
            </details>
          )}
        </nav>

        <div className="min-w-0 max-w-3xl">
          {p.slug === "sehatbench" && <TrySehatBench />}
          <Screenshots project={p.slug} />

          {/* the first section stays open; the rest of the case study is one tap away (a section link opens it) */}
          {p.sections.slice(0, 1).map((s) => <CaseSection key={s.key} s={s} proofId={proofId} />)}
          {p.sections.length > 1 && (
            <details ref={moreRef} className="group mb-12" data-testid="case-more">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-5 text-small font-semibold hover:border-ink [&::-webkit-details-marker]:hidden">
                <span data-proof-skip>Read the full case study ({p.sections.length - 1} more sections)</span> <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-8">
                {p.sections.slice(1).map((s) => <CaseSection key={s.key} s={s} proofId={proofId} />)}
              </div>
            </details>
          )}

          <section id="claims" aria-labelledby="evidence-h" className="mb-12 scroll-mt-24 rounded-[14px] border border-line p-6 sm:p-8" data-testid="evidence-panel" {...(proofId ? { "data-proof-scope": "" } : {})}>
            <h2 id="evidence-h" className="text-card">Evidence{proofId && <ProofMark id={proofId} />}</h2>
            <p className="mt-2 text-small text-muted">Each claim on this page, how it is backed, and what it doesn't prove.</p>
            <ul className="mt-6 grid gap-4">
              {p.highlights.map((h) => (
                <li key={h.text} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <span><Pill tone={evidenceTone(h.status)}>{claimLabel(h.status)}</Pill></span>
                  <span className="text-small text-ink-soft">{proofId ? <Proved>{h.text}</Proved> : h.text}{" "}
                    {h.sources.map((id, n) => {
                      const src = source(id), gap = n > 0 && " · ", cls = "mono-label text-muted underline underline-offset-4 [overflow-wrap:anywhere] hover:text-ink";
                      if (!src.href) return <span key={id} className="mono-label text-muted">{gap}{src.label}</span>;
                      // site pages go through the router, so they keep the /portfolio/ base path on GitHub Pages
                      return src.href.startsWith("http")
                        ? <span key={id}>{gap}<a href={src.href} target="_blank" rel="noopener noreferrer" className={cls}>{src.label}</a></span>
                        : <span key={id}>{gap}<Link to={src.href} className={cls}>{src.label}</Link></span>;
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <h3 className="mt-8">What this doesn't prove</h3>
            <ul className="mt-3 grid gap-2 text-small text-muted">{p.limits.map((l) => <li key={l} className="flex gap-2"><span aria-hidden>–</span>{l}</li>)}</ul>
          </section>

          <section aria-labelledby="skills-h" className="mb-12">
            <h2 id="skills-h" className="mb-4 text-card">Capabilities shown</h2>
            <ul className="flex flex-wrap gap-2">
              {p.skills.map((id) => { const c = capabilityById(id); return c ? <li key={id}><Link to={`/skills/${id}`} className="inline-block rounded-lg border border-line px-3 py-1.5 text-small hover:border-green/60">{c.name}</Link></li> : null; })}
            </ul>
          </section>

          <nav aria-label="More projects" className="grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
            <Link to={`/projects/${prev.slug}`} className="card card-link p-5"><span className="label">Previous project</span><span className="mt-1 flex items-center gap-2 font-semibold"><Icon name="left" size={16} />{prev.name}</span></Link>
            <Link to={`/projects/${next.slug}`} className="card card-link p-5 sm:text-right"><span className="label">Next project</span><span className="mt-1 flex items-center gap-2 font-semibold sm:justify-end">{next.name}<Icon name="right" size={16} /></span></Link>
          </nav>
        </div>
      </Container>
    </article>
  );
}

/** One part of a project's case study, with its sources line. */
function CaseSection({ s, proofId }: { s: (typeof projects)[number]["sections"][number]; proofId?: string }) {
  return (
    <section id={s.key} aria-labelledby={`${s.key}-h`} data-case-text className="mb-12 scroll-mt-24" {...(proofId ? { "data-proof-scope": "" } : {})}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 id={`${s.key}-h`} className="text-card">{s.title}{proofId && <ProofMark id={proofId} />}</h2>
        {s.tag && <Pill tone="amber">{s.tag}</Pill>}
      </div>
      <Blocks blocks={s.blocks} proved={Boolean(proofId)} />
      {s.sources && <p className="mt-4 text-small"><a href="#claims" className="mono-label text-muted underline decoration-line underline-offset-4 hover:text-ink">Sources: {s.sources.map((id) => source(id).label.split(" — ")[0]).filter((v, n, a) => a.indexOf(v) === n).join(", ")}</a></p>}
    </section>
  );
}
