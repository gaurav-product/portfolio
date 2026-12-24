import { Link, useSearchParams } from "react-router";
import { profile, highlights } from "~/content/profile";
import { featuredProjects } from "~/content/projects";
import { newsletter } from "~/content/newsletter";
import { corpusSummary } from "~/content/data";
import { Container, ButtonLink, SectionHeader } from "~/components/ui";
import { FeaturedCard } from "~/components/FeaturedWork";
import { ResearchToProduct } from "~/components/ResearchToProduct";
import { ExperienceList } from "~/components/ExperienceList";
import { NowGrid } from "~/components/NowGrid";
import { Icon } from "~/components/Icon";
import { Portrait } from "~/components/Portrait";
import { seo, structuredData, asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => [...seo(profile.name, profile.seoDescription, "/"), structuredData()];

const CV_LINK = { href: asset(profile.cvFile), download: "Gaurav-Kumar-Singh-CV.pdf" };

function CvButton({ from }: { from: string }) {
  return (
    <ButtonLink to={CV_LINK.href} download={CV_LINK.download} icon="download" onClick={() => track("cv_downloaded", { from })}>Download CV</ButtonLink>
  );
}

/* STOP 1: two hero options for Gaurav to choose from (?hero=b shows option B). The other is deleted after. */

/** Option A: portrait beside the words. */
function HeroA() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-20">
      <div className="max-w-[720px]" data-oz-avoid>
        <p className="eyebrow mb-6">{profile.availability} · {profile.location}</p>
        <h1 id="hero-title" className="font-display text-[44px] font-bold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
          <span className="block text-muted">{profile.name}.</span>
          <span className="block">{profile.tagline.replace(/\.$/, "")}.</span>
        </h1>
        <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">{profile.heroSupport}</p>
        <HeroActions />
      </div>
      <Portrait size={280} className="!mx-0 max-lg:hidden" />
    </div>
  );
}

/** Option B: type only, with three plain facts underneath. */
function HeroB() {
  return (
    <div data-oz-avoid>
      <p className="eyebrow mb-6">{profile.name} · {profile.location}</p>
      <h1 id="hero-title" className="max-w-[14ch] font-display text-[52px] font-bold leading-[.98] tracking-tight sm:text-7xl xl:text-[104px]">{profile.tagline.replace(/\.$/, "")}.</h1>
      <p className="mt-7 max-w-[56ch] text-lg leading-relaxed text-muted">{profile.heroSupport}</p>
      <HeroActions />
      <ul className="mt-14 grid gap-6 border-t border-line-soft pt-8 sm:grid-cols-3">
        {highlights.slice(0, 3).map((h) => (
          <li key={h.label}><p className="font-display text-3xl font-bold">{h.value}</p><p className="mt-1 text-sm text-muted">{h.label}</p></li>
        ))}
      </ul>
    </div>
  );
}

function HeroActions() {
  return (
    <div className="mt-9 flex flex-wrap items-center gap-3">
      <ButtonLink to="#work" variant="primary" icon="arrow" onClick={() => track("cta_click", { cta: "see_work" })}>See my work</ButtonLink>
      <CvButton from="hero" />
    </div>
  );
}

export default function Home() {
  const [params] = useSearchParams();
  const Hero = params.get("hero") === "b" ? HeroB : HeroA;
  const s = newsletter.snapshot;
  return (
    <>
      {/* 1 ------------------------------------------------------------ HERO */}
      <section aria-labelledby="hero-title" className="border-b border-line-soft">
        <Container wide className="py-16 sm:py-20 lg:py-28"><Hero /></Container>
      </section>

      {/* 2 -------------------------------------------------------- FEATURED */}
      <section id="work" aria-labelledby="work-h" className="scroll-mt-20 py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="work-h" eyebrow="Selected work" title="Four pieces of work, with honest status"
            intro="One product I worked on in a team, and three I built myself. Each says what is done and what is not."
            action={<ButtonLink to="/projects" icon="arrow">All work</ButtonLink>} />
          <div className="grid gap-5 lg:grid-cols-2">
            {featuredProjects.map((p, i) => <FeaturedCard key={p.slug} p={p} wide={i === 0} />)}
          </div>
        </Container>
      </section>

      {/* 3 ----------------------------------------------------- SIGNATURE */}
      <section aria-labelledby="r2p-h" className="border-y border-line-soft py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="r2p-h" eyebrow="How I work" title="From research to product"
            intro="Notes become themes, themes become a one-page PRD, and the PRD becomes a screen someone can test." />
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
          <SectionHeader id="now-h" eyebrow="Now" title="Build · Learn · Open source" action={<ButtonLink to="/now" icon="arrow">Now page</ButtonLink>} />
          <NowGrid />
        </Container>
      </section>

      {/* 6 ------------------------------------------------------- WRITING */}
      <section aria-labelledby="writing-h" className="border-t border-line-soft py-20 lg:py-24">
        <Container wide>
          <SectionHeader id="writing-h" eyebrow="Writing" title="Case studies and a newsletter" />
          <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <Link to="/research" className="card card-link flex flex-col p-7 sm:p-9">
              <span className="label">Product case studies</span>
              <span className="mt-4 font-display text-[56px] font-bold leading-none">{corpusSummary.counts.written}</span>
              <span className="mt-3 max-w-[40ch] text-lg text-[#C9D2CD]">Studies of real companies' products, written in public, each with its evidence level shown.</span>
              <span className="mt-2 text-sm text-dim">Research and analysis of other companies' products, not products I launched.</span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-ink">Read the case studies <Icon name="arrow" size={16} /></span>
            </Link>
            <a href={newsletter.page} target="_blank" rel="noopener noreferrer" className="card card-link flex flex-col p-7 sm:p-9">
              <span className="label">Newsletter · {newsletter.cadence} on {newsletter.platform}</span>
              <span className="mt-4 font-display text-4xl font-bold">{newsletter.name}</span>
              <span className="mt-3 text-[#C9D2CD]">{newsletter.description}</span>
              <span className="mt-3 text-sm text-dim">{s.subscribers} subscribers and {s.editions} editions, as of {s.asOf}.</span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-ink">Read on {newsletter.platform} <Icon name="external" size={16} /></span>
            </a>
          </div>
        </Container>
      </section>

      {/* 7 ------------------------------------------------------- CONTACT */}
      <section aria-labelledby="contact-h" className="border-t border-line-soft py-20 lg:py-28">
        <Container wide>
          <h2 id="contact-h" className="max-w-[18ch] font-display text-4xl font-bold sm:text-6xl">Hiring for product, analytics or research?</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">{profile.availability}. Applying for {profile.roles.join(", ").replace(/, ([^,]*)$/, " and $1")} roles.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink to={`mailto:${profile.contact.email}`} external variant="primary" icon="mail" onClick={() => track("contact_click", { via: "home" })}>Email me</ButtonLink>
            <ButtonLink to={profile.contact.linkedin} external icon="linkedin">LinkedIn</ButtonLink>
            <CvButton from="contact" />
            <Link to="/recruiter" className="inline-flex min-h-12 items-center gap-2 px-3 text-[15px] text-muted underline decoration-line underline-offset-4 hover:text-ink"><Icon name="recruiter" size={18} />Recruiter Mode</Link>
          </div>
        </Container>
      </section>
    </>
  );
}
