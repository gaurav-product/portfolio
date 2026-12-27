import { WorkIndex } from "~/components/premium";
import { seo } from "~/lib/meta";

export const meta = () => seo("Work", "Paid work, my own products, challenges and take-home assignments. Each one is labelled, so you know what it was.", "/projects");

export default function Projects() {
  return <WorkIndex />;
}
