/** Shared content types. Every factual claim carries where it came from and
 *  how strong the evidence behind it is. */

export type EvidenceStatus =
  | "VERIFIED"          // checked against a primary artefact (repo, CV)
  | "CV"                // stated in the healthcare CV; the artefact itself is not public
  | "CASE DATA"         // supplied by a course; not production data
  | "DESIGNED, NOT RUN" // an experiment that has a design and no result
  | "SELF-REPORTED"     // owner-stated with no public artefact (e.g. subscriber count)
  | "NOT DOCUMENTED";   // no evidence exists — said plainly

export interface Source {
  id: string;
  label: string;
  href?: string;
  /** what kind of artefact this is */
  kind: "cv" | "repo" | "doc" | "corpus" | "course" | "self";
}

export interface Claim {
  text: string;
  status: EvidenceStatus;
  sources: string[]; // Source ids
}

export type ProjectKind = "professional" | "independent" | "academic" | "research";

export type ProjectStatus =
  | "SHIPPED"
  | "PRE-LAUNCH · PROTOTYPE"
  | "MVP · NO USERS"
  | "PROTOTYPE · DEMO MODE"
  | "PROTOTYPE · NOT DEPLOYED"
  | "ACADEMIC CASE"
  | "PUBLISHED"
  | "PROFESSIONAL · TEAM PRODUCT"
  | "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED"
  | "TAKE-HOME ASSIGNMENT"
  | "CHALLENGE · PARTICIPANT"
  | "RESEARCH STAGE · NOT VALIDATED";

export type Block =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { note: string }
  | { flow: string[] }
  | { kv: [string, string][] }
  | { table: { head: string[]; rows: string[][]; caption?: string } }
  | { quote: string; cite?: string };

/** The 28-part case-study template; a project uses only the parts it has evidence for. */
export type CaseSectionKey =
  | "summary" | "metadata" | "problem" | "why" | "segments" | "methodology" | "insights" | "jtbd"
  | "opportunity" | "competition" | "vision" | "strategy" | "mvp" | "prioritization" | "journey"
  | "ia" | "flows" | "prototype" | "prd" | "execution" | "experimentation" | "analytics" | "results"
  | "tradeoffs" | "risks" | "learnings" | "differently" | "next" | "evidence";

export interface CaseSection {
  key: CaseSectionKey;
  title: string;
  blocks: Block[];
  sources?: string[];
  tag?: string; // e.g. "HYPOTHESIS", "NOT YET VALIDATED"
}

export interface Project {
  slug: string;
  /** For a project without a screenshot: a map (several steps) or one decision, drawn in place of a picture.
   *  Only phrases already in the project's own text (tests/unit/covers.test.tsx checks this). */
  privateNote?: string; // why there are no screens
  notAffiliated?: string; // a project about another company's product
  coverStory?: { steps: string[]; note: string };
  name: string;
  subtitle: string;
  kind: ProjectKind;
  kindLabel: string;
  role: string;
  period: string;
  status: ProjectStatus;
  statusTone: "green" | "cyan" | "amber" | "violet";
  oneLine: string;
  categories: ProjectCategory[];
  skills: string[];      // capability ids
  /** the one place this work sits on the Work page */
  group: ProjectGroup;
  district?: DistrictId; // only work that has a building in Explore Mode
  cover: string;         // public path
  repo?: { label: string; href: string };
  highlights: Claim[];   // the evidence-backed facts shown on cards / recruiter mode
  limits: string[];      // what this project does NOT show
  sections: CaseSection[];
  featured: boolean;
  /** The first screen of a project page and its homepage card: every line drawn from the case study. */
  brief?: { problem?: string; did?: string; decision?: string; result?: string };
  /** Work-page line for competition entries: event, date and result (never a rank unless Gaurav gave one). */
  workLine?: string;
}

/** The seven groups of the Work page. Each piece of work sits in exactly one. */
export const PROJECT_GROUPS = [
  { id: "professional", label: "Professional work" },
  { id: "building", label: "My products" },
  { id: "challenges", label: "Challenges" },
  { id: "take-home", label: "Take-home assignments" },
  { id: "academic", label: "Academic" },
  { id: "tools", label: "Tools for myself" },
  { id: "writing", label: "Research and writing" },
] as const;
export type ProjectGroup = (typeof PROJECT_GROUPS)[number]["id"];

/** Work shown on the Work page without a case-study page of its own. */
export interface WorkNote {
  slug: string;
  name: string;
  group: ProjectGroup;
  period: string;
  status: string;
  oneLine: string;
  card?: string;          // its line on the Work page, when it is not the one above
  href?: string;          // where to see it, when there is a public place
  linkNote?: string;      // why there is no link, when there is none
}

export type ProjectCategory =
  | "Healthcare" | "AI" | "Product Management" | "Research" | "Analytics" | "Growth"
  | "Academic" | "Independent Builds" | "Professional Projects";

export type DistrictId =
  | "product-leadership" | "healthtech-innovation" | "ai-safety-lab"
  | "research-analytics" | "professional-experience" | "knowledge-hq";
