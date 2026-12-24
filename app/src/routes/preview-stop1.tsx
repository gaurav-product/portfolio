/** STOP 1 preview only (not prerendered, not linked): the two design directions side by side. Deleted after the choice. */
import { PremiumHero, CaseFile, WorkIndex, type Look } from "~/components/premium";
import { projects } from "~/content/projects";
import { useHydratedSearchParams } from "~/lib/useHydratedSearchParams";

export const meta = () => [{ title: "Design preview" }, { name: "robots", content: "noindex" }];

export default function PreviewStop1() {
  const [params] = useHydratedSearchParams();
  const look: Look = params.get("v") === "bold" ? "bold" : "calm";
  const cc = projects.find((p) => p.slug === "careconnect")!;
  return (
    <>
      <PremiumHero look={look} />
      <section id="p-case" aria-label="Featured case file" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"><CaseFile p={cc} look={look} /></section>
      <WorkIndex look={look} />
    </>
  );
}
