/** "What AI did / What I did" for each project, from that project's own files (checked 25 Dec 2026).
 *  "What AI helped with" counts commits whose message names Claude as co-author, plus what the README says.
 *  "What I did" points to a decision record in the repository. Where the files record nothing, the line is left out. */
export interface AiUse { ai?: string; me?: string; href?: string; meHref?: string }

const GH = "https://github.com/gaurav-product";
const commits = (n: number, of: number) => `${n} of ${of} saved changes name Claude as co-author.`;

export const AI_USE: Record<string, AiUse> = {
  careconnect: { ai: commits(10, 11), me: "Decision D-01 in the decision log: I rejected the marketplace brief I started from.", href: `${GH}/careconnect/commits/main` , meHref: `${GH}/careconnect/tree/main/docs/05-decisions` },
  sehatbench: { ai: commits(47, 65), me: "The review log records each review and what changed.", href: `${GH}/sehatbench/commits/main` , meHref: `${GH}/sehatbench/blob/main/docs/review-log.md` },
  aaroh: { ai: commits(2, 5), me: "Five decision records, including keeping safety triggers outside the model (ADR-005).", href: `${GH}/aaroh/commits/main` , meHref: `${GH}/aaroh/tree/main/docs/product/decision-log` },
  nexus: { ai: commits(7, 8), me: "17 entries in the decision log, such as reframing the idea as an interaction model (D-002).", href: `${GH}/nexus/commits/main` , meHref: `${GH}/nexus/blob/main/docs/product/decision-log.md` },
  ghargyaan: { ai: commits(3, 4), me: "I did the desk research and collected 46 traditional practices. I built the safety check, the guides and the tests. Then I tried new questions, found four misses, and fixed them.", href: `${GH}/ghargyaan/commits/main` },
  "composio-app-research": { ai: `An agent did the research and verifier agents checked it, as the README says. ${commits(2, 3)}`, href: `${GH}/composio-app-research/commits/main` },
  "oauth-setup-navigator": { ai: `Guides are written by agent prompts kept in the repository. ${commits(2, 2)}`, href: `${GH}/oauth-setup-navigator/commits/main` },
  "phonepe-smart-spend-coach": { ai: commits(1, 10), me: "Choices marked [PM DECISION] in the files, such as two locked on 16 Aug 2026.", href: `${GH}/phonepe-smart-spend-coach-capstone/commits/main` , meHref: `${GH}/phonepe-smart-spend-coach-capstone/blob/main/decisions/CAPSTONE_CONTROL_CENTER.md` },
  "rupee-radar": { ai: commits(1, 8), href: `${GH}/rupee-radar/commits/main` },
  proofflow: { ai: "Built for a Codex challenge. The repository keeps instructions for Codex (AGENTS.md); its commits do not record which code Codex wrote.", me: "The product charter, including \"No AI decision-making in the core approval record\".", href: `${GH}/proofflow/blob/main/AGENTS.md` , meHref: `${GH}/proofflow/blob/main/docs/product-charter.md` },
  "gaurav-os": { ai: commits(118, 140), me: "The plans and release checks in docs/.", href: `${GH}/portfolio/commits/main` , meHref: `${GH}/portfolio/tree/main/docs` },
  "90-day-case-studies": { ai: "AI helped me research and write the studies.", me: "I chose the products, set the format and the rules for sources, and checked the results." },
};

export const aiUse = (slug: string): AiUse => AI_USE[slug] ?? {};
export const aiUseProofId = (slug: string) => (AI_USE[slug]?.href ? `ai-use:${slug}` : undefined);
