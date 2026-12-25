import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { profile } from "~/content/profile";
import { featuredProjects } from "~/content/projects";
import { newsletter } from "~/content/newsletter";
import { corpusSummary } from "~/content/data";
import { Container, ButtonLink, SectionHeader } from "~/components/ui";
import { CopyEmail } from "~/components/CopyEmail";
import { PremiumHero, CaseFile, GroupStrip } from "~/components/premium";
import { ResearchToProduct } from "~/components/ResearchToProduct";
import { ExperienceList } from "~/components/ExperienceList";
import { NowGrid } from "~/components/NowGrid";
import { Icon } from "~/components/Icon";
import { Proved, ProofMark } from "~/components/Proof";
import { seo, structuredData, asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => [...seo(`${profile.name} — ${profile.tagline.replace(/\.$/, "")}`, profile.seoDescription, "/"), structuredData()];

const CV_LINK = { href: asset(profile.cvFile), download: "Gaurav-Kumar-Singh-CV.pdf" };

function CvButton({ from }: { from: string }) {
  return (
    <ButtonLink to={CV_LINK.href} download={CV_LINK.download} icon="download" onClick={() => track("cv_downloaded", { from })}>Download CV</ButtonLink>
  );
}

export default function Home() {
  const s = newsletter.snapshot;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // motion is an enhancement: loaded after hydration, never needed to read the page
    let stop = () => {}, live = true;
    import("~/motion/homeMotion").then((m) => { if (live && root.current) stop = m.initHomeMotion(root.current); }).catch(() => {});
    return () => { live = false; stop(); };
  }, []);
  return (
    <div ref={root}>
      {/* 1 ------------------------------------------------------------ HERO */}
      <PremiumHero />

      {/* 2 -------------------------------------------------------- FEATURED */}
      <section id="work" aria-labelledby="work-h" className="scroll-mt-20 py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="work-h" eyebrow="Selected work" title="Four pieces of work, with honest status"
            intro="One product I worked on in a team, and three I built myself. Each says what is done and what is not." />
          <div data-case-stack>
            {featuredProjects.map((p, i) => <CaseFile key={p.slug} p={p} flip={i % 2 === 1} i={i} />)}
          </div>
          <h3 className="mt-16 font-display text-2xl font-bold">All work, in seven groups</h3>
          <div className="mt-6"><GroupStrip /></div>
        </Container>
      </section>

      {/* 3 ----------------------------------------------------- SIGNATURE */}
      <section aria-labelledby="r2p-h" className="border-y border-line-soft py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="r2p-h" eyebrow="How I work" title="From research to product"
            intro="One real example, CareConnect: notes became themes, themes became a one-page PRD, and the PRD became a screen someone can test." />
          <ResearchToProduct />
        </Container>
      </section>

      {/* 4 ---------------------------------------------------- EXPERIENCE */}
      <section aria-labelledby="exp-h" className="py-20 lg:py-24">
        <Container wide>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
            <SectionHeader id="exp-h" eyebrow="Experience" title="3+ years across research and product"
              intro="Internship included. Newest first."
              action={<ButtonLink to="/experience" icon="arrow">Full experience</ButtonLink>} />
            <ExperienceList compact />
          </div>
        </Container>
      </section>

      {/* 5 ----------------------------------------------------------- NOW */}
      <section aria-labelledby="now-h" className="border-t border-line-soft py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="now-h" eyebrow="Now" title="Build · Learn · Open source" action={<ButtonLink to="/about#now" icon="arrow">More on About</ButtonLink>} />
          <NowGrid />
        </Container>
      </section>

      {/* 6 ------------------------------------------------------- WRITING */}
      <section aria-labelledby="writing-h" className="border-t border-line-soft py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="writing-h" eyebrow="Writing" title="Case studies and a newsletter" />
          <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <div className="card flex flex-col p-7 sm:p-9">
              <span className="label">Product case studies</span>
              <p className="mt-4 flex items-center gap-1"><span className="font-display text-7xl font-bold leading-none">{corpusSummary.counts.written}</span><ProofMark id="corpus" /></p>
              <span className="mt-3 max-w-[40ch] text-lg text-ink-soft">Studies of real companies' products, written in public, each with its evidence level shown.</span>
              <span className="mt-2 text-sm text-dim">Research and analysis of other companies' products, not products I launched.</span>
              <Link to="/case-studies" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-ink underline-offset-4 hover:underline">Read the case studies <Icon name="arrow" size={16} /></Link>
            </div>
            <div className="card flex flex-col p-7 sm:p-9">
              <span className="label">Newsletter · {newsletter.cadence} on {newsletter.platform}</span>
              <span className="mt-4 font-display text-4xl font-bold">{newsletter.name}</span>
              <span className="mt-3 text-ink-soft">{newsletter.description}</span>
              <p className="mt-3 text-sm text-dim"><Proved>{`${s.subscribers} subscribers and ${s.editions} editions, as of ${s.asOf}.`}</Proved></p>
              <a href={newsletter.page} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-ink underline-offset-4 hover:underline">Read on {newsletter.platform} <Icon name="external" size={16} /></a>
            </div>
          </div>
        </Container>
      </section>

      {/* 7 ------------------------------------------------------- CONTACT */}
      <section aria-labelledby="contact-h" className="border-t border-line-soft py-20 lg:py-28">
        <Container wide>
          <h2 id="contact-h" className="max-w-[18ch] font-display text-4xl font-bold sm:text-6xl">Hiring for product, analytics or research?</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">{profile.availability}. Applying for {profile.roles.map((r) => (r === "Product internship" ? "product internship" : r)).join(", ").replace(/, ([^,]*)$/, " and $1")} roles.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink to={`mailto:${profile.contact.email}`} external variant="primary" icon="mail" onClick={() => track("contact_click", { via: "home" })}>Email me</ButtonLink>
            <CopyEmail />
            <ButtonLink to={profile.contact.linkedin} external icon="linkedin">LinkedIn</ButtonLink>
            <CvButton from="contact" />
            <Link to="/recruiter" className="inline-flex min-h-12 items-center gap-2 px-3 text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"><Icon name="recruiter" size={18} />Recruiter Mode</Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
