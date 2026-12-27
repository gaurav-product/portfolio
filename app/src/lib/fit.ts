/**
 * "Check my fit": match a pasted job description against the skills library, in the browser.
 * Pure functions, no network, no storage. A requirement is "evidenced" only when a matching
 * capability has evidence in real work; case-study-only evidence is shown as such; anything
 * else is listed plainly as not evidenced here. No score is computed.
 */
import { capabilities, type Capability } from "~/content/capabilities";
import { projects } from "~/content/projects";
import { experience } from "~/content/experience";
import { proof, type ProofLabel } from "~/content/proof";
import { ASK_ROLE_ID, LYBL_ROLE_ID } from "~/content/roles";

/** Common job-description wording for capabilities whose names a posting rarely uses. */
const ALIASES: Record<string, string[]> = {
  "user-research": ["user research", "customer research", "user interviews", "customer interviews", "usability research"],
  "discovery-interviews": ["discovery", "interview users", "talk to users"],
  "ab-testing": ["a/b test", "ab test", "a/b testing", "split test"],
  "experiment-design": ["experiment", "experimentation", "hypothesis testing"],
  "stakeholder-management": ["stakeholder", "stakeholders"],
  "cross-functional": ["cross-functional", "cross functional", "engineering and design", "work with engineers"],
  roadmap: ["roadmap", "roadmaps"],
  prd: ["prd", "prds", "product requirements", "requirement documents", "specs", "specifications"],
  "user-stories": ["user stories", "user story"],
  "acceptance-criteria": ["acceptance criteria"],
  "feature-prioritization": ["prioritise", "prioritize", "prioritisation", "prioritization", "backlog prioriti"],
  kpis: ["kpi", "kpis", "metrics", "success metrics"],
  dashboards: ["dashboard", "dashboards", "reporting"],
  "funnel-analysis": ["funnel", "funnels", "conversion analysis"],
  "cohort-analysis": ["cohort", "cohorts", "retention analysis"],
  "data-driven": ["data-driven", "data driven", "data-informed", "analytical"],
  agile: ["agile", "scrum", "sprint", "sprints"],
  wireframes: ["wireframe", "wireframes", "figma", "mockups"],
  prototypes: ["prototype", "prototypes", "prototyping"],
  "competitive-research": ["competitive analysis", "competitor analysis", "competitive research", "competitors"],
  "market-research": ["market research", "market analysis"],
  "qualitative-research": ["qualitative"],
  "quantitative-research": ["quantitative", "survey", "surveys"],
  gtm: ["go-to-market", "go to market", "launch plan", "product launch"],
  "ai-product-strategy": ["ai product", "ai products", "artificial intelligence", "machine learning", "genai", "generative ai"],
  "llm-design": ["llm", "llms", "large language model", "chatbot", "chatbots"],
  "prompt-engineering": ["prompt engineering", "prompting", "prompts"],
  "model-evaluation": ["evaluation", "evals", "model quality"],
  documentation: ["documentation", "written communication", "writing"],
  "cross-functional-comms": ["communication skills", "communicate", "presentation", "cross-functional", "cross functional"],
  "testing-automation": ["automated tests", "test automation", "qa"],
  "react-typescript": ["react", "typescript", "javascript", "front-end", "frontend"],
  personas: ["persona", "personas"],
  jtbd: ["jobs to be done", "jtbd"],
  "journey-mapping": ["journey map", "user journey", "customer journey"],
  "usability-testing": ["usability testing", "usability tests", "user testing"],
  "product-strategy": ["product strategy", "strategy"],
  "problem-discovery": ["problem discovery", "identify problems", "customer problems"],
  "retention-strategies": ["retention"],
  churn: ["churn"],
  accessibility: ["accessibility", "wcag"],
  privacy: ["privacy", "gdpr", "data protection"],
};

export const ALIAS_IDS = Object.keys(ALIASES);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phrases = (c: Capability) => [c.name.toLowerCase(), ...(ALIASES[c.id] ?? [])];
const hits = (text: string, phrase: string) => new RegExp(`(^|[^a-z0-9])${esc(phrase)}([^a-z0-9]|$)`, "i").test(text);

/** Split a pasted posting into requirement lines: bullets, numbered items, sentences. */
export function requirements(text: string): string[] {
  return text.split(/\r?\n|(?<=[.;])\s+(?=[A-Z])/)
    .map((l) => l.replace(/^\s*([-*•▪◦–]|\d+[.)])\s*/, "").trim())
    .filter((l) => l.length >= 15 && /[a-z]/i.test(l) && !/:$/.test(l))
    .filter((l, i, a) => a.indexOf(l) === i)
    .slice(0, 60);
}

/** `proof` is how well the match can be shown: only "public" can be opened now, and "word" has no document yet. */
export interface Link { label: string; to: string; note: string; proof: ProofLabel }
export interface Match { requirement: string; level: "work" | "case-studies" | "none"; skills: { id: string; name: string }[]; links: Link[] }

const roleProof = (id: string) => proof(id === ASK_ROLE_ID ? "role-ask" : id === LYBL_ROLE_ID ? "role-lybl" : "role-intern").label;

function linkFor(ref: string, note: string): Link | null {
  const [kind, id] = ref.split(":");
  if (kind === "project") { const p = projects.find((x) => x.slug === id); return p ? { label: p.name, to: id === "90-day-case-studies" ? "/case-studies" : `/projects/${id}`, note, proof: proof(`project:${id}`).label } : null; }
  if (kind === "role") { const r = experience.find((x) => x.id === id); return r ? { label: `${r.role}, ${r.employer}`, to: `/experience/${id}`, note, proof: roleProof(id) } : null; }
  if (kind === "corpus") return { label: "90 product case studies", to: "/case-studies", note, proof: "public" };
  return null;
}

export function checkFit(text: string): Match[] {
  return requirements(text).map((requirement) => {
    const caps = capabilities.filter((c) => phrases(c).some((ph) => hits(requirement, ph)));
    const work = caps.filter((c) => c.status === "Demonstrated in work" && c.evidence.length);
    const studies = caps.filter((c) => c.status === "Applied in case studies" && c.evidence.length);
    const used = work.length ? work : studies;
    const links = used.flatMap((c) => c.evidence.map((e) => linkFor(e.ref, e.note))).filter((l): l is Link => !!l)
      .filter((l, i, a) => a.findIndex((x) => x.to === l.to) === i).slice(0, 4);
    return { requirement, level: work.length ? "work" : studies.length ? "case-studies" : "none", skills: used.map((c) => ({ id: c.id, name: c.name })), links };
  });
}
