import { Container } from "~/components/ui";
import { NowGrid } from "~/components/NowGrid";
import { NOW_UPDATED } from "~/content/now";
import { learningByBuilding } from "~/content/experience";
import { seo } from "~/lib/meta";

export const meta = () => seo("Now", "What Gaurav Singh is building, learning and open-sourcing right now.", "/now");

export default function Now() {
  return (
    <Container wide className="py-16 lg:py-24">
      <p className="eyebrow">Now · updated {NOW_UPDATED}</p>
      <h1 className="mt-4 max-w-3xl text-5xl font-bold sm:text-6xl">What I am working on</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        {learningByBuilding.title} ({learningByBuilding.period}). {learningByBuilding.label}: {learningByBuilding.summary}
      </p>
      <div className="mt-12"><NowGrid headingLevel={2} /></div>
    </Container>
  );
}
