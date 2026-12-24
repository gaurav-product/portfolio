/** Navigation and tool registry — deliberately free of content data so the
 *  header does not pull the corpus into every page. */
/** Primary navigation: six items, every one a real, prerendered route. */
export const NAV = [
  { to: "/projects", label: "Work" },
  { to: "/experience", label: "Experience" },
  { to: "/research", label: "Case studies" },
  { to: "/now", label: "Now" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export const PRIMARY_NAV = NAV;

/** The one 3D entry. The 3D city, project worlds and ventures keep their pages but leave the menus. */
export const EXPLORE_3D = { to: "/universe", label: "Explore in 3D" } as const;

/** Secondary pages, in the menu drawer only. */
export const MORE_NAV = [
  { to: "/case-studies", label: "Project case studies" },
  { to: "/product-thinking", label: "Product Thinking tools" },
  { to: "/skills", label: "Skills library" },
  { to: "/ask", label: "Ask Gaurav" },
] as const;
export const TOOLS = [
  { slug: "rice", name: "RICE calculator", blurb: "Score features by Reach × Impact × Confidence ÷ Effort, sort and export CSV." },
  { slug: "moscow", name: "MoSCoW board", blurb: "Sort scope into Must, Should, Could and Won't; move, reorder and reset." },
  { slug: "north-star", name: "North Star builder", blurb: "Define an objective, a North Star, inputs and guardrails; export Markdown." },
  { slug: "funnel", name: "Funnel explorer", blurb: "Edit steps and counts; see step and overall conversion. Sample or capstone case data." },
  { slug: "experiment", name: "Experiment designer", blurb: "Hypothesis, arms, metrics, guardrails, duration and status; export Markdown." },
  { slug: "prd", name: "PRD builder", blurb: "A structured PRD template you can fill and export as Markdown." },
  { slug: "decisions", name: "Decision log", blurb: "Record decisions with context, options and trade-offs; filter and export CSV." },
] as const;

