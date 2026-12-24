import { CinematicImage } from "~/components/CinematicImage";
import { PageHero, Container } from "~/components/ui";
import { ExperienceList } from "~/components/ExperienceList";
import { ASK_TITLE, INTERN_TITLE } from "~/content/roles";
import { seo } from "~/lib/meta";

export const meta = () => seo("Experience", `Experience: ${ASK_TITLE} and ${INTERN_TITLE} at Adhyatm Sadhna Kendra; Research Expert at Live Your Best Life (USA). 3+ years across research and product.`, "/experience");

export default function Experience() {
  return (
    <>
      <PageHero backdrop={<CinematicImage id="professional-experience" decorative sizes="52vw" className="h-full" />} eyebrow="Experience" title="Professional experience" intro="3+ years across research and product, internship included. Independent work since March 2026 is marked as independent, never as a job." />
      <Container className="py-16">
        <h2 className="sr-only">Roles, newest first</h2>
        <ExperienceList />
      </Container>
    </>
  );
}
