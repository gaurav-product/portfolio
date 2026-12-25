import { heroArt } from "~/components/CinematicImage";
import { PageHero, Container } from "~/components/ui";
import { AskOz } from "~/guide/AskOz";
import { seo, asset } from "~/lib/meta";
export const meta = () => seo("Ask Gaurav", "Ask Oz about Gaurav's work: checked answers from his CV and project repositories. No live AI model; unsupported questions are refused.", "/ask");
export default function Ask() {
  return (
    <>
      <PageHero {...heroArt("render-ask")} eyebrow="Ask Gaurav" title="Questions, answered only from evidence" intro="Oz answers from checked answers built from the CV and project repositories. No language model is connected. Your question is checked for unsupported asks first; if nothing matches, Oz says so and suggests where to look." />
      <Container className="grid gap-10 py-12">
        <AskOz />
        <figure className="card mx-auto w-full max-w-3xl p-4">
          <img src={asset("/brand/sections/section-ask-gaurav-pipeline.svg")} alt="Question, intent, evidence, grounded answer and sources, with a refusal branch when no evidence exists." width={1600} height={900} className="w-full rounded-lg" loading="lazy" />
          <figcaption className="mt-3 text-sm text-muted">How Oz answers. The refusal check runs first, so “What is Aaroh's revenue?” is refused instead of answered with the general Aaroh entry.</figcaption>
        </figure>
      </Container>
    </>
  );
}
