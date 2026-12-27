/** The five Claude skills shown on the AI page, published with the owner's yes (25 Dec 2026). The full texts are
 *  the reviewed copies in ./skills/: a privacy scan found no names, emails, private folders or account details.
 *  Each card's real result was checked against its file on 25 Dec 2026. Only these five are shown: the 30 pm-
 *  skills are someone else's work, and the personal ones (job applications, planning, interviews, reels,
 *  writing style) stay private. */
import claims from "./skills/evidence-claims-auditor.md?raw";
import brief from "./skills/research-to-decision-brief.md?raw";
import plan from "./skills/gauravos-build-plan.md?raw";
import release from "./skills/build-release-qa.md?raw";
import health from "./skills/healthcare-product-research.md?raw";

const GH = "https://github.com/gaurav-product";

export interface PublicSkill {
  id: string;
  name: string;
  file: string;
  does: string;
  rule: string;
  produces: string;
  result: string;
  resultHref?: string;
  resultSource?: string;
  text: string;
}

export const SKILL_INTRO = "A Claude skill is a written method. Claude follows it the same way every time.";
export const SKILL_MADE = "I made these five with Claude, October to December 2026.";

export const PUBLIC_SKILLS: PublicSkill[] = [
  { id: "claim-checker", name: "Claim checker", file: "evidence-claims-auditor", text: claims,
    does: "Finds every claim a doubting reader could challenge.",
    rule: "Every claim gets one status: Sourced, Inference, Estimate, Hypothesis, Unsupported or Contradicted.",
    produces: "A table of every claim, how serious each problem is, and the fix. Then one verdict: Ready, Fix first or Do not publish.",
    result: "This site's release check, 24 Dec 2026: \"Verdict: Ready. 0 Critical, 0 Major, 2 Minor.\"",
    resultHref: `${GH}/portfolio/blob/main/docs/qa/2026-12-24-release-qa.md`, resultSource: "Release check on GitHub" },
  { id: "decision-brief", name: "Decision brief", file: "research-to-decision-brief", text: brief,
    does: "Starts from the decision, then researches only what could change it.",
    rule: "Set the criteria and their weights before the research, so the results can't change them later.",
    produces: "A brief that starts with the recommendation. Then how sure I am, what would stop it, and the cheapest next test.",
    result: "No public example yet." },
  { id: "build-plan", name: "Build plan", file: "gauravos-build-plan", text: plan,
    does: "No code before a plan with a test for each task.",
    rule: "No code until a plan exists with a test for each task.",
    produces: "Tasks of 2 to 15 minutes, each with exact files, a test written first and a \"done when\" check.",
    result: "This site's plans, for example step 2, tasks 2.1 to 2.8.",
    resultHref: `${GH}/portfolio/blob/main/docs/plans/final-portfolio.md`, resultSource: "Plan on GitHub" },
  { id: "release-check", name: "Release check", file: "build-release-qa", text: release,
    does: "Go or no-go before anything is published.",
    rule: "Mark anything you could not check as \"Not checked\", never as passed.",
    produces: "A report with a verdict: Go, Go with fixes or No-go, and a line for each area checked.",
    result: "This site, 24 Dec 2026: \"Verdict: Go. Minor findings only.\"",
    resultHref: `${GH}/portfolio/blob/main/docs/qa/2026-12-24-release-qa.md`, resultSource: "Release check on GitHub" },
  { id: "safe-health-claims", name: "Safe health claims", file: "healthcare-product-research", text: health,
    does: "Grades health evidence and blocks unsafe wording.",
    rule: "Nothing diagnoses, treats, cures or guarantees an outcome.",
    produces: "An evidence grade for each health claim and safe wording to use instead.",
    result: "SehatBench review log, 6 Dec 2026: the rubric wording \"follows the healthcare-product-research rules (no diagnosis, no guaranteed outcomes)\".",
    resultHref: `${GH}/sehatbench/blob/main/docs/review-log.md`, resultSource: "SehatBench review log on GitHub" },
];

/** Named with credit, without files. */
export const CREDITED_SKILLS = [
  { name: "Grill", credit: "adapted from Matt Pocock's MIT-licensed skill" },
  { name: "Council", credit: "based on Andrej Karpathy's llm-council" },
];
