import { WorkIndex } from "~/components/premium";
import { seo } from "~/lib/meta";

export const meta = () => seo("Work", "All my work in seven groups: professional work, products I'm building, a challenge, take-home assignments, a workshop and a capstone, tools I built for myself, and research and writing. Each with its real status.", "/projects");

export default function Projects() {
  return <WorkIndex />;
}
