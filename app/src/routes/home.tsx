import { Link } from "react-router";
import { KEY_SENTENCE } from "~/content/home";
import { profile } from "~/content/profile";
import { ButtonLink } from "~/components/ui";
import { HomeFold } from "~/components/HomeFold";
import { AiInCheck, OpenNow, RejectedBrief, WideLine } from "~/components/HomeSections";
import { Fill, Rise } from "~/motion/effects";
import { seo, structuredData, asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => [...seo(`${profile.name}: ${profile.tagline.replace(/\.$/, "")}`, profile.seoDescription, "/"), structuredData()];

const WRAP = "mx-auto max-w-[1240px] px-5 min-[821px]:px-8";

export default function Home() {
  return (
    <>
      <HomeFold />
      <WideLine />
      <OpenNow />
      <div className={`${WRAP} grid gap-20 pb-6 min-[821px]:gap-36 min-[821px]:pb-10`}><AiInCheck /><RejectedBrief /></div>
      <section aria-label="How I decide" className={`${WRAP} py-16 min-[821px]:py-28`} data-testid="home-sentence">
        <Fill className="max-w-[21em]">{KEY_SENTENCE}</Fill>
      </section>
      <section aria-labelledby="contact-h" className={`${WRAP} pb-16 pt-10 min-[821px]:pb-28 min-[821px]:pt-16`}>
        <Rise id="contact-h" className="text-title">Hiring for AI or product?</Rise>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink to={`mailto:${profile.contact.email}`} variant="primary" onClick={() => track("contact_click", { via: "home" })}>Email me</ButtonLink>
          <ButtonLink to={profile.contact.linkedin} newTab>LinkedIn</ButtonLink>
          <ButtonLink to={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" onClick={() => track("cv_downloaded", { from: "contact" })}>Download CV</ButtonLink>
        </div>
        <p className="mt-6"><Link to="/fit" onClick={() => track("cta_click", { cta: "job_page" })} className="inline-flex min-h-11 items-center underline underline-offset-4">Match my work to your role</Link></p>
      </section>
    </>
  );
}
