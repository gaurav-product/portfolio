import { PageHero, Container } from "~/components/ui";
import { ExperienceList } from "~/components/ExperienceList";
import { ASK_TITLE, INTERN_TITLE } from "~/content/roles";
import { seo } from "~/lib/meta";

export const meta = () => seo("Experience", `Experience: ${ASK_TITLE} and ${INTERN_TITLE} at Adhyatm Sadhna Kendra; Research Expert at Live Your Best Life (USA). 3+ years across research and product.`, "/experience");

export default function Experience() {
  return (
    <>
      <PageHero scene="experience" eyebrow="Experience" title="Experience" intro="3+ years across research and product, internship included. My independent work is marked as independent." />
      <Container className="py-16">
        <h2 className="sr-only">Roles, newest first</h2>
        <ExperienceList />
      </Container>
    </>
  );
}
