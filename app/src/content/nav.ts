/** Navigation and tool registry — deliberately free of content data so the
 *  header does not pull the corpus into every page. */
/** Primary navigation: six items, every one a real, prerendered route. The AI page keeps its /ai-lab address. */
export const NAV = [
  { to: "/projects", label: "Work" },
  { to: "/ai-lab", label: "AI" },
  { to: "/experience", label: "Experience" },
  { to: "/case-studies", label: "Case studies" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export const PRIMARY_NAV = NAV;

/** Try my products: the five demos that open without a login. In the menu, on Home and in Oz. */
export const TRY_NAV = { to: "/demos", label: "Try my products" } as const;

/** The one 3D entry. The 3D city, project worlds and ventures keep their pages but leave the menus. */
export const EXPLORE_3D = { to: "/universe", label: "Explore in 3D" } as const;

/** Secondary pages, in the menu drawer only. */
export const MORE_NAV = [
  { to: "/product-thinking", label: "Product Thinking tools" },
  { to: "/skills", label: "Skills library" },
  { to: "/ask", label: "Ask Gaurav" },
] as const;
/** The three shown first on Product Thinking (master prompt, Stage 3); the rest follow as a list. */
export const TOP_TOOLS = ["rice", "funnel", "experiment"] as const;
export const TOOLS = [
  { slug: "rice", question: "Which feature should we build first?", name: "RICE calculator", blurb: "Score features by Reach × Impact × Confidence ÷ Effort, sort and export CSV." },
  { slug: "moscow", question: "What is in this release, and what waits?", name: "MoSCoW board", blurb: "Sort scope into Must, Should, Could and Won't; move, reorder and reset." },
  { slug: "north-star", question: "What one number shows customers getting value?", name: "North Star builder", blurb: "Define an objective, a North Star, inputs and guardrails; export Markdown." },
  { slug: "funnel", question: "Where do people drop off, and how many?", name: "Funnel explorer", blurb: "Edit steps and counts; see step and overall conversion. Sample or capstone case data." },
  { slug: "experiment", question: "Did the change work, and how would we know?", name: "Experiment designer", blurb: "Hypothesis, arms, metrics, guardrails, duration and status; export Markdown." },
  { slug: "prd", question: "What are we building, for whom, and why?", name: "PRD builder", blurb: "A structured PRD template you can fill and export as Markdown." },
  { slug: "decisions", question: "Why did we choose this, and what did we give up?", name: "Decision log", blurb: "Record decisions with context, options and trade-offs; filter and export CSV." },
] as const;

