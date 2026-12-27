import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useHydratedSearchParams } from "~/lib/useHydratedSearchParams";
import { profile, highlights, LEARNING_NOW } from "~/content/profile";
import { experience, education, certifications, writing, tools, topCertificates, certificationCount } from "~/content/experience";
import { projects } from "~/content/projects";
import { capabilities } from "~/content/capabilities";
import { LENSES } from "~/content/lenses";
import { Container, Pill, statusTone, ButtonLink, cx } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { seo, asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => seo("Recruiter Mode", `${profile.name} in 30 seconds: experience, three products to look at, skills and CV.`, "/recruiter");

export default function Recruiter() {
  const [params, setParams] = useHydratedSearchParams();
  const lens = LENSES.find((l) => l.id === params.get("role")) ?? LENSES[0];
  const [detail, setDetail] = useState(false);
  const ordered = useMemo(() => [...projects].map((p) => ({ p, s: p.categories.reduce((a, c) => a + (lens.projects[c] ?? 0), 0) }))
    .sort((a, b) => b.s - a.s).map((x) => x.p).slice(0, 5), [lens]);
  const topCaps = useMemo(() => lens.caps.flatMap((cat) => capabilities.filter((c) => c.category === cat && c.status === "Demonstrated in work").slice(0, 4)), [lens]);
  const cv = asset(profile.cvFile);

  return (
    <Container wide className="pb-14 pt-12 lg:pt-16">
      <header className="flex flex-col gap-6 border-b border-line-soft pb-10 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-title">{profile.name}</h1>
          <p className="mt-4 text-small text-muted">Recruiter Mode · 30-second overview</p>
          <p className="mt-2 text-lead text-ink">{profile.cvHeadline}</p>
          <p className="mt-2 text-muted" data-testid="recruiter-joining">{profile.location} · Can join immediately · {profile.availability}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink to={cv} download="Gaurav-Kumar-Singh-CV.pdf" variant="primary" icon="download" onClick={() => track("cv_downloaded", { from: "recruiter" })}>Download CV</ButtonLink>
          <ButtonLink to={`mailto:${profile.contact.email}`} icon="mail" onClick={() => track("contact_click", { via: "email" })}>Email</ButtonLink>
          <ButtonLink to={profile.contact.linkedin} external icon="linkedin">LinkedIn</ButtonLink>
          <ButtonLink to="/fit" icon="arrow">Match my work to your role</ButtonLink>
        </div>
      </header>

      <div role="group" aria-label="Emphasise for a role" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="label mr-1">Show the work that fits:</span>
        {LENSES.map((l) => (
          <button key={l.id} type="button" aria-pressed={lens.id === l.id} onClick={() => { const n = new URLSearchParams(params); l.id === "all" ? n.delete("role") : n.set("role", l.id); setParams(n, { replace: true, preventScrollReset: true }); }}
            className={cx("min-h-11 rounded-full border px-4 text-small", lens.id === l.id ? "border-green bg-green font-semibold text-green-ink" : "border-line text-muted hover:text-ink")}>{l.label}</button>
        ))}
      </div>
      <p className="mt-2 text-small text-dim" role="status">{lens.id === "all" ? "" : `${lens.why} `}The content is the same for every role. Only the order changes.</p>

      {/* 30-second view */}
      <section aria-labelledby="summary-h" className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <h2 id="summary-h" className="label mb-3">Summary</h2>
          <p className="text-body text-ink-soft">{profile.recruiterSummary}</p>
          <h3 className="label mb-2 mt-5">What I do</h3>
          <p className="text-muted">{profile.headline}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3" aria-label="Key figures">
          {highlights.map((h) => <li key={h.label} className="card p-4"><p className="font-display text-card">{h.value}</p><p className="text-small text-muted">{h.label}</p></li>)}
        </ul>
      </section>

      <section aria-labelledby="timeline-h" className="mt-10">
        <h2 id="timeline-h" className="label mb-4">Jobs, newest first</h2>
        {/* facts, so a thin-line list (design add-on): period, then role and employer */}
        <ol className="divide-y divide-line border-y border-line" data-testid="recruiter-timeline">
          {experience.map((r) => (
            <li key={r.id}><Link to={`/experience/${r.id}`} className="group grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <span className="label">{r.period}</span>
              <span>
                <span className="block font-display text-lead font-semibold underline-offset-4 group-hover:underline">{r.role}</span>
                {r.focus && <span className="block text-small text-ink/85">{r.focus}</span>}
                <span className="block text-small text-muted">{r.employer} · {r.location}</span>
                {detail && <ul className="mt-3 grid gap-1.5 text-small text-ink-soft">{r.work.map((w) => <li key={w}>· {w}</li>)}</ul>}
              </span>
            </Link></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="proj-h" className="mt-10">
        <h2 id="proj-h" className="label mb-4">Three to look at first</h2>
        <ol className="grid gap-3">
          {ordered.slice(0, 3).map((p, i) => (
            <li key={p.slug}><Link to={`/projects/${p.slug}`} className="card card-link grid gap-2 p-5 sm:grid-cols-[32px_1fr_auto] sm:items-center">
              <span className="tabular-nums text-small text-dim">{String(i + 1).padStart(2, "0")}</span>
              <span><span className="font-semibold">{p.name}</span> <span className="text-muted">· {p.subtitle}</span><span className="block text-small text-dim">{p.kindLabel} · {p.role} · {p.period}</span>{detail && <span className="mt-1 block text-small text-ink-soft">{p.oneLine}</span>}</span>
              <Pill tone={statusTone(p.status)}>{p.status}</Pill>
            </Link></li>
          ))}
        </ol>
        <details className="group mt-3" data-testid="recruiter-more-projects">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-ink underline underline-offset-4">See all {ordered.length} projects</summary>
          <ol className="mt-3 grid gap-3">
            {ordered.slice(3).map((p, i) => (
              <li key={p.slug}><Link to={`/projects/${p.slug}`} className="card card-link grid gap-2 p-5 sm:grid-cols-[32px_1fr_auto] sm:items-center">
                <span className="tabular-nums text-small text-dim">{String(i + 4).padStart(2, "0")}</span>
                <span><span className="font-semibold">{p.name}</span> <span className="text-muted">· {p.subtitle}</span><span className="block text-small text-dim">{p.kindLabel} · {p.role} · {p.period}</span>{detail && <span className="mt-1 block text-small text-ink-soft">{p.oneLine}</span>}</span>
                <Pill tone={statusTone(p.status)}>{p.status}</Pill>
              </Link></li>
            ))}
          </ol>
        </details>
      </section>

      <div className="mt-8 flex justify-center">
        <button type="button" onClick={() => setDetail((d) => !d)} aria-expanded={detail} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-5 text-small hover:border-green/60">
          <Icon name={detail ? "up" : "down"} />{detail ? "Show the 30-second view" : "Show the detailed profile"}
        </button>
      </div>

      <section aria-labelledby="skills-h" className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 id="skills-h" className="label mb-4">Core skills, each with its proof</h2>
          <ul className="flex flex-wrap gap-2">{topCaps.map((c) => <li key={c.id}><Link to={`/skills/${c.id}`} className="inline-block rounded-lg border border-line px-3 py-1 text-small hover:border-green/60">{c.name}</Link></li>)}</ul>
        </div>
        <div className="card p-6">
          <h2 className="label mb-2">Learning now</h2>
          <p className="mb-6" data-testid="learning-now">{LEARNING_NOW}</p>
          <h2 className="label mb-4">Tools</h2>
          <p className="text-small text-ink-soft">{tools.Tools.join(" · ")}</p>
          {detail && Object.entries(tools).filter(([k]) => k !== "Tools").map(([k, v]) => <p key={k} className="mt-3 text-small text-muted"><span className="text-ink">{k}:</span> {v.join(", ")}</p>)}
        </div>
      </section>

      <section className="mt-10 grid gap-8 border-t border-line pt-6 lg:grid-cols-3" aria-label="Education, certificates and writing">
        <div><h2 className="label mb-4">Education</h2><ul className="grid gap-3 text-small">{education.map((e) => <li key={e.id}><span className="font-semibold">{e.what}</span><span className="block text-muted">{e.org} · {e.period}</span></li>)}</ul></div>
        <div><h2 className="label mb-4">Certificates</h2>
          {/* two or three useful certificates (master prompt, Stage 3); the rest fold */}
          <ul className="grid gap-2 text-small">{topCertificates.slice(0, 3).map((c) => <li key={c.title}><span className="text-ink-soft">{c.title}</span><span className="block text-muted">{c.issuer}{c.date ? ` · ${c.date}` : ""}</span></li>)}</ul>
          <details className="mt-3"><summary className="cursor-pointer text-small text-ink underline underline-offset-4">All {certificationCount} certificates</summary>
            {certifications.map((c) => <div key={c.issuer} className="mt-3"><p className="text-small text-muted">{c.issuer}</p><ul className="mt-1 grid gap-1 text-small">{c.items.map((i) => <li key={i} className="text-ink-soft">{i}</li>)}</ul></div>)}
          </details>
        </div>
        <div><h2 className="label mb-4">Research and writing</h2><ul className="grid gap-3 text-small">{writing.map((w) => <li key={w.title}><span className="font-semibold">{w.title}</span><span className="block text-muted">{w.detail}</span></li>)}</ul>
          <Link to="/case-studies" className="mt-4 inline-block text-small text-ink underline underline-offset-4">Open the case studies</Link></div>
      </section>

      <section aria-labelledby="contact-h" className="card mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 id="contact-h" className="font-display text-card">Contact</h2><p className="text-muted">{profile.contact.email} · {profile.contact.linkedinLabel}</p></div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink to={`mailto:${profile.contact.email}`} variant="primary" icon="mail">Email Gaurav</ButtonLink>
          <ButtonLink to="/" variant="ghost" icon="back">Full portfolio</ButtonLink>
        </div>
      </section>
    </Container>
  );
}
