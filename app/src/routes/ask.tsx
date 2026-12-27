import { PageHero, Container } from "~/components/ui";
import { AskOz } from "~/guide/AskOz";
import { ASK_COPY } from "~/guide/askCopy";
import { seo, asset } from "~/lib/meta";
export const meta = () => seo("Ask Gaurav", ASK_COPY.meta, "/ask");
export default function Ask() {
  return (
    <>
      <PageHero title="Ask about my work" intro={ASK_COPY.intro} />
      <Container wide className="grid gap-10 pb-12 pt-2">
        <AskOz />
        <figure className="card mx-auto w-full max-w-3xl p-4">
          <img src={asset("/brand/sections/section-ask-gaurav-pipeline.svg")} alt="Diagram: a question comes in, the guide looks for a checked answer and its source, and says so when there is none." width={1600} height={900} className="w-full rounded-lg" loading="lazy" />
          <figcaption className="mt-3 text-small text-muted">How it answers. It first checks if it may answer at all. So “What is Aaroh's revenue?” gets a clear no, because there is none.</figcaption>
        </figure>
      </Container>
    </>
  );
}
