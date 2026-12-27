import { profile } from "~/content/profile";
import { experience, education, topCertificates, tools, writing, learningByBuilding, newsletter } from "~/content/experience";
import { projects } from "~/content/projects";
import { ABILITIES } from "~/content/ai-page";
import { HOME_ABILITIES } from "~/components/HomeSections";
import { Container, ButtonLink, Button } from "~/components/ui";
import { seo, asset } from "~/lib/meta";
import { sentenceLabel } from "~/lib/label";
import { Proved, ProofMark } from "~/components/Proof";

export const meta = () => seo("CV", `CV of ${profile.name} (${profile.legalName}). ${profile.cvHeadline}.`, "/cv");

/** The public CV, rendered from the same content as every other page.
 *  No phone number. scripts/build-cv.mjs prints this page to the PDF. */
/** One page: two independent projects (Evamastu sits under Experience; SehatBench is under AI work). */
const CV_PROJECTS = ["aaroh", "careconnect"];

const lower = (t: string) => t[0].toLowerCase() + t.slice(1);

export default function CV() {
  const list = CV_PROJECTS.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
  // the same three AI proofs as Home, each with the repository a reader can open
  const aiWork = HOME_ABILITIES.map((id) => ABILITIES.find((a) => a.id === id)!).map((a) => ({ a, repo: projects.find((p) => `/projects/${p.slug}` === a.href)?.repo }));
  return (
    <Container wide className="py-12 print:p-0">
      <div className="mx-auto mb-6 flex max-w-[860px] flex-wrap gap-2 print:hidden">
        <ButtonLink to={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" variant="primary" icon="download">Download PDF</ButtonLink>
        <Button icon="download" onClick={() => window.print()}>Print</Button>
      </div>
      <article id="cv" className="cv mx-auto max-w-[860px] rounded-2xl bg-[#FFFFFF] p-8 text-[#111] sm:p-12 print:rounded-none print:p-0">
        <header className="pb-1 print:pb-0 print:text-sm">
          <h1 className="text-3xl font-semibold text-[#080B09] print:text-xl">{profile.legalName}</h1>
          <p className="mt-1 font-semibold">{profile.cvHeadline} | Applying for: {profile.roles.join(" · ")}</p>
          <p className="mt-1 text-sm print:mt-0.5">{profile.location} | {profile.contact.email} | {profile.contact.linkedinLabel} | {profile.contact.githubLabel}</p>
          <p className="text-sm">{profile.availability}</p>
          {/* the one thin green line (design add-on): a mark, never text */}
          <div aria-hidden className="mt-2 h-[3px] w-16 bg-[#B7FF35] print:mt-0.5" />
        </header>
        <CvSection title="Summary"><p>{profile.tagline} <Proved>{profile.cvSummary}</Proved></p></CvSection>
        <CvSection title="AI work" testId="cv-ai-work">
          <p>{aiWork.map(({ a, repo }) => (
            <span key={a.id} data-testid="cv-ai-proof"><b>{a.title.replace(/\.$/, "")}</b>: {repo ? <a href={repo.href} target="_blank" rel="noopener noreferrer" className="underline">{repo.label}<span className="sr-only"> (opens in a new tab)</span></a> : a.link}.{a.proof.map((id) => <ProofMark key={id} id={id} />)} </span>
          ))}</p>
        </CvSection>
        <CvSection title="Skills">
          {Object.entries(tools).map(([k, v]) => <p key={k}><b>{k}:</b> {v.join(", ")}</p>)}
        </CvSection>
        <CvSection title="Experience">
          {experience.map((r) => (
            <div key={r.id} className="mb-2.5 print:mb-1.5">
              <p className="flex justify-between gap-4"><b>{r.role}, {r.employer}, {r.location}</b><span className="whitespace-nowrap"><Proved>{r.period}</Proved></span></p>
              {r.focus && <p className="italic">{r.focus}</p>}
              {r.work.length > 0 && <ul className="ml-5 list-disc">{r.work.map((w) => <li key={w}><Proved>{w}</Proved></li>)}</ul>}
            </div>
          ))}
          <p className="flex justify-between gap-4"><b>{learningByBuilding.title} ({learningByBuilding.label.toLowerCase()})</b><span className="whitespace-nowrap"><Proved>{learningByBuilding.period}</Proved></span></p>
        </CvSection>
        <CvSection title="Projects">
          {list.map((p) => (
            <div key={p.slug} className="mb-2 print:mb-1">
              <p className="flex justify-between gap-4"><span><b>{p.name}{!p.oneLine.startsWith(p.subtitle) && `: ${lower(p.subtitle)}`}</b> | {p.kind === "academic" ? "Academic capstone" : p.role} | {sentenceLabel(p.status)}<ProofMark id={`project:${p.slug}`} /></span><span className="whitespace-nowrap">{p.period}</span></p>
              <p className="ml-5"><Proved>{p.oneLine}</Proved></p>
            </div>
          ))}
        </CvSection>
        <CvSection title="Education">
          {education.map((e) => <p key={e.id} className="flex justify-between gap-4"><b>{e.what}, {e.org}</b><span className="whitespace-nowrap">{e.period}</span></p>)}
        </CvSection>
        <CvSection title="Certificates and writing">
          <ul className="columns-2 gap-8" data-testid="cv-certs">{topCertificates.map((c) => <li key={c.id}><Proved ids={[`cert:${c.id}`]}>{`${c.title}, ${c.issuer}, ${c.date}`}</Proved></li>)}</ul>
          <p><Proved>{`${writing[0].title}, public (Jul – Sep 2026). ${newsletter.name}, a ${newsletter.cadence.toLowerCase()} ${newsletter.platform} newsletter: ${newsletter.snapshot.subscribers} subscribers and ${newsletter.snapshot.editions} editions, self-reported on ${newsletter.snapshot.asOf}.`}</Proved></p>
        </CvSection>
      </article>
    </Container>
  );
}

function CvSection({ title, children, testId }: { title: string; children: React.ReactNode; testId?: string }) {
  return (
    <section className="mt-4 text-sm leading-snug print:mt-1 print:text-sm print:leading-[1.25]" data-testid={testId}>
      <h2 className="mb-1.5 border-b border-[#080B09] pb-0.5 text-sm font-semibold text-[#080B09] print:mb-0.5 print:text-sm">{title}</h2>
      {children}
    </section>
  );
}
