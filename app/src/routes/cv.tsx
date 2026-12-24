import { profile } from "~/content/profile";
import { experience, education, certificationGroups, tools, writing, learningByBuilding } from "~/content/experience";
import { projects } from "~/content/projects";
import { Container, ButtonLink, Button } from "~/components/ui";
import { seo, asset } from "~/lib/meta";

export const meta = () => seo("CV", `${profile.name} (${profile.legalName}) — CV. ${profile.cvHeadline}.`, "/cv");

/** The public CV, rendered from the same content as every other page.
 *  No phone number. scripts/build-cv.mjs prints this page to the PDF. */
const CV_PROJECTS = ["aaroh", "sehatbench", "careconnect", "phonepe-smart-spend-coach"];
/** The four certificates most relevant to the roles applied for (the rest are on /about). */
export const TOP_CERTS = ["Claude Developer Platform", "AI in Product Management and Product Strategy (Product School)", "Product Analytics (Pendo)", "Breaking into Product Management"];

export default function CV() {
  const list = CV_PROJECTS.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
  return (
    <Container wide className="py-12 print:p-0">
      <div className="mx-auto mb-6 flex max-w-[860px] flex-wrap gap-2 print:hidden">
        <ButtonLink to={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" variant="primary" icon="download">Download PDF</ButtonLink>
        <Button icon="download" onClick={() => window.print()}>Print</Button>
      </div>
      <article id="cv" className="cv mx-auto max-w-[860px] rounded-2xl bg-white p-8 text-[#111] sm:p-12 print:rounded-none print:p-0">
        <header className="border-b-2 border-[#0B3D0B] pb-3 text-center">
          <h1 className="font-display text-3xl font-bold text-[#0B3D0B]">{profile.legalName}</h1>
          <p className="mt-1 font-semibold">{profile.cvHeadline} | Applying for: {profile.roles.slice(0, 4).join(" · ")}</p>
          <p className="mt-1 text-sm">{profile.location} | {profile.contact.email} | {profile.contact.linkedinLabel} | {profile.contact.githubLabel}</p>
          <p className="text-sm">{profile.availability}</p>
        </header>
        <CvSection title="Summary"><p>{profile.summary}</p></CvSection>
        <CvSection title="Skills">
          {Object.entries(tools).map(([k, v]) => <p key={k}><b>{k}:</b> {v.join(", ")}</p>)}
        </CvSection>
        <CvSection title="Experience">
          {experience.map((r) => (
            <div key={r.id} className="mb-2.5">
              <p className="flex justify-between gap-4"><b>{r.role} — {r.employer}, {r.location}</b><span className="whitespace-nowrap">{r.period}</span></p>
              {r.focus && <p className="italic">{r.focus}</p>}
              {r.work.length > 0 && <ul className="ml-5 list-disc">{r.work.map((w) => <li key={w}>{w}</li>)}</ul>}
            </div>
          ))}
          <p className="flex justify-between gap-4"><b>{learningByBuilding.title} ({learningByBuilding.label.toLowerCase()})</b><span className="whitespace-nowrap">{learningByBuilding.period}</span></p>
        </CvSection>
        <CvSection title="Projects">
          {list.map((p) => (
            <div key={p.slug} className="mb-2">
              <p className="flex justify-between gap-4"><span><b>{p.name} — {p.subtitle}</b> | {p.kind === "academic" ? "Academic capstone" : p.role} | {p.status}</span><span className="whitespace-nowrap">{p.period}</span></p>
              <p className="ml-5">{p.oneLine}</p>
            </div>
          ))}
        </CvSection>
        <CvSection title="Education">
          {education.map((e) => <p key={e.id} className="flex justify-between gap-4"><b>{e.what} — {e.org}</b><span className="whitespace-nowrap">{e.period}</span></p>)}
        </CvSection>
        <CvSection title="Certifications and writing">
          <p><b>Selected:</b> {certificationGroups.flatMap((g) => g.items.filter((i) => TOP_CERTS.includes(i.title)).map((i) => `${i.title} (${g.issuer === "Product and AI" ? "" : g.issuer + ", "}${i.date ?? "date not stated"})`.replace("(, ", "("))).join("; ")}. Full list on the website.</p>
          <p><b>Writing:</b> {writing.map((w) => `${w.title} (${w.detail})`).join("; ")}</p>
        </CvSection>
      </article>
    </Container>
  );
}

function CvSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 text-[13.5px] leading-snug">
      <h2 className="mb-1.5 border-b border-[#0B3D0B] pb-0.5 font-display text-[15px] font-bold uppercase tracking-wide text-[#0B3D0B]">{title}</h2>
      {children}
    </section>
  );
}
