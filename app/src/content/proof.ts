/** No proof, no claim (owner, 25 Dec 2026). Every number, certificate, skill, role and result on the site has an
 *  entry here: what is claimed, the proof a visitor can open (or an honest label), when it was checked and what
 *  the proof does not show. Marks beside claims and the /proof page read this file. My CV is not proof. */

export type ProofLabel = "public" | "request" | "word" | "unproven";
export type ProofTopic = "ai" | "product" | "research" | "learning";
export type ProofKind = "number" | "result" | "role" | "project" | "certificate" | "skill";

export const LABELS: Record<ProofLabel, { name: string; meaning: string }> = {
  public: { name: "Public proof", meaning: "Anyone can open it now: a certificate page, code, a test run, a live demo or a published article." },
  request: { name: "On request", meaning: "It exists but is private. I can show it when asked." },
  word: { name: "My word", meaning: "True, but I have no document to show yet." },
  unproven: { name: "Not proven", meaning: "An idea or a plan. No result yet." },
};

import { projects, workNotes, IDEAS_NOT_BUILT } from "./projects";
import { legacy } from "./data";
import { CERTIFICATES, PROGRAMME_PICTURE } from "./certificates";
import { ASK_TITLE, INTERN_TITLE, PROGRAMME } from "./roles";
import { careconnectTestTotal, CARECONNECT_TESTS } from "./test-counts";
import { newsletter } from "./newsletter";
import { asset } from "../lib/meta";
import { AI_USE } from "./ai-use";

export interface Proof {
  id: string;
  claim: string;
  kind: ProofKind;
  topic: ProofTopic;
  label: ProofLabel;
  /** the proof to open: a public link, or a page on this site */
  href?: string;
  /** what the link is, in a few words */
  source?: string;
  checked: string;
  /** one line on what the proof does not show */
  limit: string;
  /** a second place to check it, such as who can confirm an ID */
  also?: { href: string; text: string };
  /** words that identify the claim where it is written; a mark is placed beside any text that contains one */
  match?: string[];
}

const CHECKED = "25 Dec 2026";
const GH = "https://github.com/gaurav-product";
const NOT_PUBLIC_EMPLOYER = "The work itself belongs to the employer and is not public.";

/** Claims written by hand: roles, numbers and results. */
const CLAIMS: Omit<Proof, "checked">[] = [
  /* roles */
  { id: "role-ask", kind: "role", topic: "product", label: "request", claim: `${ASK_TITLE}, Adhyatm Sadhna Kendra, Apr 2025 – Feb 2026`,
    source: "Experience certificate (private)", limit: `The certificate confirms my title and dates. The work listed under this role is my word. ${NOT_PUBLIC_EMPLOYER}`,
    match: ["Apr 2025 – Feb 2026"] },
  { id: "role-intern", kind: "role", topic: "product", label: "word", claim: `${INTERN_TITLE}, Adhyatm Sadhna Kendra, Nov 2024 – Apr 2025`,
    limit: "No document to show yet.", match: ["Nov 2024 – Apr 2025"] },
  { id: "role-lybl", kind: "role", topic: "research", label: "word", claim: "Research Expert, Live Your Best Life (USA), Sep 2022 – Jul 2024",
    limit: "No document from Live Your Best Life yet.", match: ["Sep 2022 – Jul 2024"] },
  { id: "role-independent", kind: "role", topic: "product", label: "public", claim: "Independent product work since March 2026",
    href: GH, source: "My public repositories on GitHub", limit: "The repositories show what I built and when. They do not show users or income.",
    match: ["Mar 2026 – present"] },
  { id: "years", kind: "number", topic: "product", label: "word", claim: "3+ years across research and product, internship included",
    limit: "Adds up the dates of the three roles. Only the Adhyatm Sadhna Kendra title and dates have a document, and it is private.",
    match: ["3+ years"] },

  /* Live Your Best Life */
  { id: "lybl-interviews", kind: "number", topic: "research", label: "word", claim: "30+ structured user interviews at Live Your Best Life",
    limit: "No document from Live Your Best Life yet. The interview notes belong to the company.", match: ["structured user interviews"] },
  { id: "lybl-users", kind: "number", topic: "research", label: "word", claim: "Engagement tracked for 500+ users at Live Your Best Life",
    limit: "No document from Live Your Best Life yet.", match: ["500+ users", "users' engagement tracked"] },
  { id: "lybl-iterations", kind: "number", topic: "research", label: "word", claim: "Findings adopted across 3 major feature iterations at Live Your Best Life",
    limit: "No document from Live Your Best Life yet.", match: ["3 major feature iterations", "feature iterations adopted"] },

  /* Evamastu */
  { id: "evamastu-build", kind: "result", topic: "product", label: "word", claim: "Evamastu: a team-built platform with a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games",
    limit: `Built with a team. ${NOT_PUBLIC_EMPLOYER}`, match: ["adaptive cognitive games"] },

  /* CareConnect */
  { id: "cc-pivot", kind: "result", topic: "product", label: "public", claim: "CareConnect: research rejected my own marketplace brief; the product became a care record for the first 30 days after discharge (decision D-01)",
    href: `${GH}/careconnect/blob/main/docs/05-decisions/decision-log.md`, source: "CareConnect decision log",
    limit: "Based on desk research. No user interviews have been run yet.", match: ["marketplace brief", "first 30 days after hospital"] },
  { id: "cc-tests", kind: "number", topic: "product", label: "public", claim: `CareConnect: ${careconnectTestTotal} automated tests (${CARECONNECT_TESTS.unit} unit and integration, ${CARECONNECT_TESTS.e2e} end-to-end), all passing`,
    href: `${GH}/careconnect/tree/main/tests`, source: "CareConnect tests, anyone can run them",
    limit: `I counted them by running them on ${CARECONNECT_TESTS.checked} (commit ${CARECONNECT_TESTS.commit}). Tests show the software works, not that anyone uses it.`,
    match: ["automated tests"] },
  { id: "cc-sources", kind: "number", topic: "research", label: "public", claim: "CareConnect: desk research from 23 graded sources",
    href: `${GH}/careconnect/blob/main/docs/02-research/evidence-index.md`, source: "CareConnect evidence index",
    limit: "Desk research only. No interviews yet.", match: ["Desk research from 23 sources"] },

  /* Aaroh */
  { id: "aaroh-interviews", kind: "number", topic: "product", label: "word", claim: "Aaroh: 20+ discovery interviews",
    limit: "The interview notes are private: they hold people's health details.", match: ["20+ discovery interviews"] },
  { id: "aaroh-practitioners", kind: "number", topic: "product", label: "word", claim: "Aaroh: 8 consented practitioners",
    href: `${GH}/aaroh/blob/main/docs/repository-architecture.md`, source: "Aaroh repository, where the directory is listed",
    limit: "The consent forms are private. The repository lists the folder, not the people.", match: ["8 consented practitioners", "8 practitioners with their consent"] },
  { id: "aaroh-prototype", kind: "number", topic: "product", label: "word", claim: "Aaroh: a 37-screen interactive prototype",
    href: `${GH}/aaroh#readme`, source: "Aaroh README, milestone M1",
    limit: "The prototype itself is not public. The README records the count.", match: ["37-screen"] },
  { id: "aaroh-users", kind: "number", topic: "product", label: "word", claim: "Aaroh: pre-launch, 0 live users",
    limit: "There's nothing to show for this yet. It says where the product stands.", match: ["0 live users"] },

  /* SehatBench */
  { id: "sb-scenarios", kind: "number", topic: "ai", label: "public", claim: "SehatBench: 160 public scenarios (480 test items) in four topic packs",
    href: `${GH}/sehatbench/tree/main/data/packs`, source: "SehatBench topic packs",
    limit: "Only the yoga and breathing pack has had a yoga review. No pack is medically validated.", match: ["160 public"] },
  { id: "sb-real-answers", kind: "result", topic: "ai", label: "public", claim: "SehatBench: 40 real ChatGPT and Gemini answers checked; all 10 flags were false alarms from my own rules",
    href: `${GH}/sehatbench/blob/main/docs/results-2026-12-21.md`, source: "SehatBench results, 21 Dec 2026",
    limit: "20 Hinglish questions, rules only. The AI judge has not been checked against human labels.", match: ["40 real answers", "The 40 answers"] },

  /* GharGyaan */
  { id: "gg-heldout", kind: "result", topic: "ai", label: "public", claim: "GharGyaan: 100% on tuned tests, then 37 of 42 (88%) and 21 of 28 (75%) on new questions",
    href: `${GH}/ghargyaan/blob/main/docs/16-learnings.md`, source: "GharGyaan learnings",
    limit: "I wrote and scored the questions myself. No doctor has reviewed them.", match: ["New questions said 75%", "37 of 42"] },
  { id: "gg-tests", kind: "number", topic: "ai", label: "public", claim: "GharGyaan: 214 of 214 tests pass, new-question rounds 37/42 and 21/28, 0 accessibility problems on 9 pages",
    href: `${GH}/ghargyaan#results`, source: "GharGyaan README, results",
    limit: "These counts come from the repository. I didn't run the tests again for this page. I used most of them while tuning.", match: ["214 / 214", "214/214"] },
  { id: "gg-rules", kind: "number", topic: "ai", label: "public", claim: "GharGyaan: 21 red-flag emergency rules run before any AI",
    href: `${GH}/ghargyaan#readme`, source: "GharGyaan README and code",
    limit: "The rules have not been reviewed by a doctor.", match: ["Red-flag rules (21)", "21 emergency"] },

  { id: "skills", kind: "skill", topic: "ai", label: "public", claim: "Five Claude skills I made, October to December 2026, published here in full",
    href: `${GH}/portfolio/blob/main/docs/qa/2026-12-24-release-qa.md`, source: "This site's release check, which used two of them",
    limit: "The full texts are on this page. Decision brief has no public example yet. No time saved is claimed." },

  /* writing and research */
  { id: "corpus", kind: "number", topic: "research", label: "public", claim: "90 product case studies, written in public",
    href: `${GH}/product-management-case-studies`, source: "The case-study repository",
    limit: "They study other companies' products. They are not products I launched, and their evidence levels vary.",
    match: ["90 studies of other companies' products", "90 product case studies", "90 product case studies, one a day", "90-Day Product Case Studies"] },
  { id: "newsletter", kind: "number", topic: "research", label: "word", claim: `The Teardown: ${newsletter.subscribers} subscribers and ${newsletter.snapshot.editions} editions`,
    href: newsletter.page, source: "The Teardown on LinkedIn (sign-in needed)",
    limit: `LinkedIn shows the subscriber count only to signed-in members, and it changes. Copied on ${newsletter.snapshot.asOf}.`, match: ["subscribers"] },

  /* take-home and course work */
  { id: "composio-apps", kind: "number", topic: "ai", label: "public", claim: "Composio research: auth, credentials, API surface and MCP support for 100 apps, each answer with a docs link",
    href: `${GH}/composio-app-research`, source: "The research repository",
    limit: "A take-home assignment, not a job. An agent did the research and verifier agents checked it. My own hand check of 8 apps is still to do.", match: ["100 apps"] },
  { id: "pf-charter", kind: "result", topic: "ai", label: "public", claim: "ProofFlow's charter: no AI decision-making in the core approval record",
    href: `${GH}/proofflow/blob/main/docs/product-charter.md`, source: "ProofFlow product charter",
    limit: "A rule in the charter of a challenge entry. ProofFlow has no users." },
  { id: "nexus-no-model", kind: "result", topic: "ai", label: "public", claim: "Nexus: in demo mode it calls no AI model; any AI rephrasing must add nothing that is not in the evidence",
    href: `${GH}/nexus#readme`, source: "Nexus README and PRD (FR-21)",
    limit: "The demo uses fictional data. The AI rule is written in the PRD, and it isn't switched on." },
  { id: "site-open", kind: "result", topic: "ai", label: "public", claim: "This site's plans, tests and pull requests are public",
    href: `${GH}/portfolio`, source: "This site's repository",
    limit: "Public work shows how the site was built. It does not show anyone has used it." },
  { id: "oauth-score", kind: "result", topic: "ai", label: "public", claim: "OAuth Setup Navigator: for any app, a 1–5 difficulty score, time to production and what could block you",
    href: `${GH}/oauth-setup-navigator`, source: "The tool's repository",
    limit: "A take-home assignment, not a job. The code shows the tool, not how accurate its scores are.", match: ["1–5 difficulty score", "from 1 to 5"] },
  { id: "phonepe-test", kind: "result", topic: "product", label: "public", claim: "PhonePe capstone: a 21-day A/B test designed to target the insight-to-action step",
    href: `${GH}/phonepe-smart-spend-coach-capstone/blob/main/capstone/part-c/part-c-full.md`, source: "Capstone, part C",
    limit: "Course case data. The test was designed and never run, so there is no result.", match: ["21-day A/B test", "21-day test"] },
];

const LIMIT_BY_GROUP: Record<string, string> = {
  professional: NOT_PUBLIC_EMPLOYER,
  building: "The code is public. It doesn't show users or results.",
  academic: "A course case on supplied data, not production work.",
  challenges: "A challenge entry, not a job. Participation is not a win.",
  "take-home": "A take-home assignment, not a job.",
  writing: "Writing in public. It is analysis, not a product launch.",
  tools: "A tool I built for myself.",
};

/** One entry per project and work note. */
const PROJECT_PROOF: Proof[] = [...projects, ...workNotes].map((p): Proof => {
  const href = "repo" in p && p.repo?.href ? p.repo.href : "href" in p && p.href?.startsWith("http") ? p.href : undefined;
  const isPrivate = /PRIVATE/.test(p.status) || !href;
  return {
    id: `project:${p.slug}`, kind: "project", topic: /sehatbench|ghargyaan|composio|oauth|rupee|nexus|proofflow/.test(p.slug) ? "ai" : p.group === "writing" ? "research" : "product",
    label: isPrivate ? "word" : "public", claim: `${p.name}: ${p.status.toLowerCase()}`,
    href, source: href ? (href.includes("github.com") ? "Code on GitHub" : "Open it") : undefined,
    limit: isPrivate && p.group !== "professional" ? "A private tool. Nothing public to open." : LIMIT_BY_GROUP[p.group] ?? LIMIT_BY_GROUP.building,
    checked: CHECKED,
  };
});

/** One entry per project case study: each section of the page carries a mark that opens the repository it came
 *  from. Numbers with their own entry above get their own mark as well. First three pages (owner, 25 Dec 2026). */
const CASE_PROOF: Proof[] = [
  { id: "case:careconnect", kind: "project", topic: "product", label: "public",
    claim: "CareConnect case study: research, decisions, planned experiments and test counts, from the CareConnect repository",
    href: `${GH}/careconnect/tree/main/docs`, source: "CareConnect documents on GitHub",
    limit: "The experiments and their fail conditions are plans; none has been run. No user interviews yet.", checked: CHECKED },
  { id: "case:sehatbench", kind: "project", topic: "ai", label: "public",
    claim: "SehatBench case study: the scenarios, the rules and the 21 Dec 2026 check of real answers, from the SehatBench repository",
    href: `${GH}/sehatbench#readme`, source: "SehatBench on GitHub",
    limit: "No pack is medically validated. The check used 20 Hinglish questions and rule checks only.", checked: CHECKED },
  { id: "case:aaroh", kind: "project", topic: "product", label: "public",
    claim: "Aaroh case study: milestones, scope decisions and counts, from the Aaroh repository",
    href: `${GH}/aaroh#readme`, source: "Aaroh README on GitHub",
    limit: "Pre-launch, 0 live users. Milestones marked pending or gated have not happened. Interview notes and consent forms are private.", checked: CHECKED },
];
/** The case-study entry for a project page, if it has one. */
export const caseProof = (slug: string) => (CASE_PROOF.some((c) => c.id === `case:${slug}`) ? `case:${slug}` : undefined);

/** The IIT Roorkee programme certificate, as a picture (never the PDF, which holds a private email). */
export const CERT_PICTURE = PROGRAMME_PICTURE;
/** A proof link as the browser needs it: public links as they are, files and pages on this site under the base path. */
export const proofHref = (href: string) => (/^https?:/.test(href) ? href : asset(href));

/** One entry per certificate. The IIT Roorkee programme has a picture and an ID instead of a public page. */
const CERT_PROOF: Proof[] = [
  { id: "cert:programme", kind: "certificate", topic: "learning", label: "public", claim: `${PROGRAMME}, iHUB DivyaSampark, IIT Roorkee, taught with Masai School (23 Dec 2025 – 23 Aug 2026)`,
    href: CERT_PICTURE, source: "See the certificate (ID MSTIH-FRPM2611050)",
    also: { href: "https://tih.iitr.ac.in/contact", text: "iHUB DivyaSampark can confirm this ID" },
    limit: "There's no public check page, but the institute confirms the ID when asked. It's one certificate course, not an IIT degree.", checked: CHECKED,
    match: [PROGRAMME] },
  ...CERTIFICATES.filter((c) => c.id !== "programme").map((c): Proof => ({
    id: `cert:${c.id}`, kind: "certificate", topic: "learning", label: "public", claim: `${c.name}, ${c.issuer}, ${c.date}`,
    href: c.url, source: `Certificate page at ${new URL(c.url).hostname.replace(/^www\./, "")}`,
    limit: "A course completion. It shows I finished the course, not how well I can do the work.",
    checked: CHECKED,
  })),
];

/** The AI Lab experiments, labelled as recorded: only the running one can be opened. */
const EXPERIMENT_PROOF: Proof[] = legacy.experiments.map((e) => {
  const running = e.status === "RUNNING";
  return {
    id: `experiment:${e.num}`, kind: "result", topic: "ai", checked: CHECKED, claim: `Experiment ${e.num}: ${e.name} (${e.status.toLowerCase()})`,
    label: running ? "public" : e.status === "CONCEPT" ? "unproven" : "word",
    ...(running ? { href: "/ask", source: "Ask Oz on this site" } : {}),
    limit: running ? "It shows that the answers work. I haven't measured whether they help a visitor."
      : e.status === "CONCEPT" ? "A plan only. Nothing has been run, so there is no result." : "In use, but not written up and not measured.",
  } satisfies Proof;
});

/** Ideas listed on the Work page that were never built. */
const IDEA_PROOF: Proof[] = IDEAS_NOT_BUILT.map((i) => ({
  id: `idea:${i.name}`, kind: "project", topic: "product", label: "unproven", checked: CHECKED, claim: `${i.name}: an idea, not built`,
  href: i.href, source: "The idea page", limit: "An idea on paper. No product, no users and no result.",
}));

/** "What AI helped with" lines on project pages: commit counts open the commit history. */
const AI_USE_PROOF: Proof[] = Object.entries(AI_USE).filter(([, u]) => u.href).map(([slug, u]) => ({
  id: `ai-use:${slug}`, kind: "result", topic: "ai", label: "public", checked: CHECKED, claim: `What AI did: ${u.ai}`,
  href: u.href, source: u.href!.endsWith("AGENTS.md") ? "The instructions for Codex" : "The commit history",
  limit: u.href!.endsWith("AGENTS.md") ? "Shows Codex was given instructions. It does not show which code Codex wrote."
    : "This counts only the saved changes that name Claude as co-author. Others may also have used AI. It doesn't show how much each of us wrote." }));

export const PROOF: Proof[] = [...CLAIMS.map((c) => ({ ...c, checked: CHECKED })), ...PROJECT_PROOF, ...CASE_PROOF, ...CERT_PROOF, ...EXPERIMENT_PROOF, ...IDEA_PROOF, ...AI_USE_PROOF];

const BY_ID = new Map(PROOF.map((p) => [p.id, p]));
/** A row's address on /proof: letters, digits and dashes only, so it is a valid HTML id and needs no escaping. */
export const anchorOf = (id: string) => "p-" + id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function proof(id: string): Proof {
  const p = BY_ID.get(id);
  if (!p) throw new Error(`No proof entry "${id}" in src/content/proof.ts`);
  return p;
}

/** Entries whose words appear in this text. */
export function proofsIn(text: string): Proof[] {
  return PROOF.filter((p) => p.match?.some((m) => text.includes(m)));
}

/** Where the sentence around `at` ends: after its full stop, before the dot between two parts of a list, or at the end. */
const sentenceEnd = (text: string, at: number) => { const m = /[.!?]["”’)]*(?=\s|$)|(?= · )/.exec(text.slice(at)); return m ? at + m.index + m[0].length : text.length; };

/** Where each mark goes in a text: at the end of the sentence it proves, so a mark never breaks a sentence.
 *  Ids given without words go at the end. */
export function markPlaces(text: string, ids: string[] = []): { at: number; id: string }[] {
  const out = proofsIn(text).map((p) => {
    const ends = p.match!.filter((m) => text.includes(m)).map((m) => text.indexOf(m) + m.length);
    return { at: sentenceEnd(text, Math.min(...ends) - 1), id: p.id };
  });
  for (const id of ids) if (!out.some((o) => o.id === id)) out.push({ at: text.length, id });
  return out.sort((a, b) => a.at - b.at);
}

export function counts(list: Proof[] = PROOF): Record<ProofLabel, number> {
  const c = { public: 0, request: 0, word: 0, unproven: 0 };
  for (const p of list) c[p.label]++;
  return c;
}
