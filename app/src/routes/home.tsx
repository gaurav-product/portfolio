import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { profile } from "~/content/profile";
import { newsletter } from "~/content/newsletter";
import { Container, ButtonLink, SectionHeader } from "~/components/ui";
import { CopyEmail } from "~/components/CopyEmail";
import { ExperienceList } from "~/components/ExperienceList";
import { PremiumHero } from "~/components/premium";
import { TryThree, AiProofs, Decision } from "~/components/HomeSections";
import { Proved } from "~/components/Proof";
import { Icon } from "~/components/Icon";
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

      {/* 2 ------------------------------------------- TRY THREE PRODUCTS */}
      <TryThree />

      {/* 3 ---------------------------------------------- WHAT I DO WITH AI */}
      <AiProofs />

      {/* 4 ----------------------------------------- ONE DECISION I CHANGED */}
      <Decision />

      {/* 5 ---------------------------------------------------- EXPERIENCE */}
      <section aria-labelledby="exp-h" className="border-t border-line-soft py-14 sm:py-20 lg:py-24">
        <Container wide>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
            <SectionHeader id="exp-h" eyebrow="Experience" title="3+ years across research and product"
              intro="Internship included. Newest first."
              action={<ButtonLink to="/experience" icon="arrow">Full experience</ButtonLink>} />
            <ExperienceList compact />
          </div>
        </Container>
      </section>

      {/* 6 ---------------------------------------------------- NEWSLETTER */}
      <section aria-labelledby="newsletter-h" className="border-t border-line-soft py-14 sm:py-20 lg:py-24">
        <Container wide>
          <div className="card flex max-w-3xl flex-col p-7 sm:p-9">
            <span className="label">Newsletter · {newsletter.cadence} on {newsletter.platform}</span>
            <h2 id="newsletter-h" className="mt-4 font-display text-4xl font-bold">{newsletter.name}</h2>
            <span className="mt-3 text-ink-soft">{newsletter.description}</span>
            <p className="mt-3 text-sm text-dim"><Proved>{`${s.subscribers} subscribers and ${s.editions} editions, as of ${s.asOf}.`}</Proved></p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
              <a href={newsletter.page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink underline-offset-4 hover:underline">Read on {newsletter.platform} <Icon name="external" size={16} /></a>
              <Link to="/case-studies" className="inline-flex items-center gap-1.5 text-ink underline-offset-4 hover:underline">Case studies of other companies' products <Icon name="arrow" size={16} /></Link>
            </div>
          </div>
        </Container>
      </section>

      {/* 7 ------------------------------------------------------- CONTACT */}
      <section aria-labelledby="contact-h" className="border-t border-line-soft py-20 lg:py-28">
        <Container wide>
          <h2 id="contact-h" className="max-w-[18ch] font-display text-4xl font-bold sm:text-6xl">Hiring for product, analytics or research?</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">{profile.availability}. Applying for {profile.roles.join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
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
