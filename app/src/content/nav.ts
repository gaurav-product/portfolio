/** Navigation and tool registry — deliberately free of content data so the
 *  header does not pull the corpus into every page. */
/** The menu: the same three pages and "More" at every size, at the top on computers and at the bottom on phones.
 *  The AI page keeps its /ai-lab address. */
export const NAV = [
  { to: "/projects", label: "Work" },
  { to: "/ai-lab", label: "AI" },
  { to: "/about", label: "About" },
] as const;

/** Try my products: the demos that open without a login. In the menu, on Home and in Oz. */
export const TRY_NAV = { to: "/demos", label: "Try my products" } as const;

/** Everything else, in the More panel. */
export const MORE_NAV = [
  { to: "/", label: "Home" },
  TRY_NAV,
  { to: "/experience", label: "Experience" },
  { to: "/case-studies", label: "Case studies" },
  { to: "/product-thinking", label: "Product Thinking" },
  { to: "/skills", label: "Skills" },
  { to: "/proof", label: "Proof" },
  { to: "/contact", label: "Contact" },
] as const;

/** Which place in the menu a page belongs to: 0 to 2 are NAV, 3 is More, null is Home (nothing marked). */
export function menuPlace(pathname: string): number | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/") return null;
  const i = NAV.findIndex((n) => p === n.to || p.startsWith(n.to + "/"));
  return i < 0 ? NAV.length : i;
}
/** The three shown first on Product Thinking (master prompt, Stage 3); the rest follow as a list. */
export const TOP_TOOLS = ["rice", "funnel", "experiment"] as const;
export const TOOLS = [
  { slug: "rice", question: "Which feature should we build first?", name: "RICE calculator", blurb: "Score features by reach, impact, confidence and effort. Then sort them, or save the list." },
  { slug: "moscow", question: "What is in this release, and what waits?", name: "MoSCoW board", blurb: "Sort scope into Must, Should, Could and Won't; move, reorder and reset." },
  { slug: "north-star", question: "What one number shows customers getting value?", name: "North Star builder", blurb: "Define an objective, a North Star, inputs and guardrails; export Markdown." },
  { slug: "funnel", question: "Where do people drop off, and how many?", name: "Funnel explorer", blurb: "Edit steps and counts; see step and overall conversion. Sample or capstone case data." },
  { slug: "experiment", question: "Did the change work, and how would we know?", name: "Experiment designer", blurb: "Hypothesis, arms, metrics, guardrails, duration and status; export Markdown." },
  { slug: "prd", question: "What are we building, for whom, and why?", name: "PRD builder", blurb: "A structured PRD template you can fill and export as Markdown." },
  { slug: "decisions", question: "Why did we choose this, and what did we give up?", name: "Decision log", blurb: "Record decisions with context, options and trade-offs; filter and export CSV." },
] as const;

