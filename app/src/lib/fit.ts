/**
 * "Check my fit": match a pasted job description against the skills library, in the browser.
 * Pure functions, no network, no storage. A requirement shows as his work only when a matching
 * capability has evidence in real work. A skill that stands only on the CV, one seen only in the
 * case studies, and years or a degree that fit in part each have their own group; anything else
 * is listed plainly as not on this site. No score is computed.
 */
import { capabilities, type Capability } from "~/content/capabilities";
import { projects } from "~/content/projects";
import { experience, education, tools } from "~/content/experience";
import { proof, type ProofLabel } from "~/content/proof";
import { recruiterFacts } from "~/content/profile";
import { ASK_ROLE_ID, INTERN_ROLE_ID, LYBL_ROLE_ID } from "~/content/roles";
import { requirements } from "./job-lines";
export { requirements };

/** Common job-description wording for capabilities whose names a posting rarely uses. */
const ALIASES: Record<string, string[]> = {
  "user-research": ["user research", "customer research", "user interviews", "customer interviews", "usability research"],
  "discovery-interviews": ["product discovery", "customer discovery", "user discovery", "interview users", "talk to users", "talk to customers", "in-depth interviews"],
  "ab-testing": ["a/b test", "a/b tests", "ab test", "ab tests", "a/b testing", "ab testing", "split test", "split tests"],
  "experiment-design": ["experiments", "experimentation", "product experiment", "growth experiment", "a/b experiments", "hypothesis testing"],
  "stakeholder-management": ["stakeholder", "stakeholders"],
  "cross-functional": ["cross-functional", "cross functional"],
  roadmap: ["roadmap", "roadmaps"],
  prd: ["prd", "prds", "product requirements", "product requirement documents", "requirement documents", "product specs", "gather requirements", "requirements gathering"],
  "user-stories": ["user stories", "user story"],
  "acceptance-criteria": ["acceptance criteria"],
  "feature-prioritization": ["prioritise", "prioritize", "prioritisation", "prioritization"],
  kpis: ["kpi", "kpis"],
  "north-star": ["success metrics", "product metrics", "north star"],
  dashboards: ["dashboard", "dashboards"],
  "funnel-analysis": ["funnel", "funnels", "conversion analysis", "optimise conversion", "optimize conversion"],
  "cohort-analysis": ["cohort", "cohorts", "retention analysis"],
  "data-driven": ["data-driven", "data driven", "data-informed", "analytical skills", "analytical thinking"],
  engagement: ["user behaviour", "user behavior", "user engagement", "product analytics", "product usage", "usage data", "track engagement"],
  agile: ["agile", "scrum", "sprint", "sprints"],
  wireframes: ["wireframe", "wireframes", "mockups"],
  prototypes: ["prototype", "prototypes", "prototyping", "figma"],
  "competitive-research": ["competitive analysis", "competitor analysis", "competitive research", "competitor", "competitors", "competitor research"],
  "market-research": ["market research", "market analysis"],
  "qualitative-research": ["qualitative"],
  "quantitative-research": ["quantitative research", "quantitative data"],
  rag: ["rag", "retrieval-augmented", "retrieval augmented"],
  "hallucination-mitigation": ["hallucination", "hallucinations"],
  documentation: ["documentation", "document product decisions", "document decisions", "product documentation"],
  "decision-log": ["decision log", "decision logs", "product decisions"],
  "cross-functional-comms": ["communication skills", "written communication", "written and verbal", "verbal communication", "verbal and written", "communicate", "weekly insights", "share insights", "insight reports", "weekly reports"],
  personas: ["persona", "personas"],
  jtbd: ["jobs to be done", "jtbd"],
  "journey-mapping": ["journey map", "journey maps", "journey mapping", "user journey", "user journeys", "customer journey", "customer journeys"],
  "usability-testing": ["usability testing", "usability test", "usability tests", "user testing"],
  "product-strategy": ["product strategy"],
  "problem-discovery": ["problem discovery", "identify problems", "customer problems"],
  "retention-strategies": ["retention"],
  churn: ["churn"],
  rice: ["rice"],
  moscow: ["moscow"],
  mvp: ["mvp", "minimum viable product"],
  "scope-management": ["manage scope", "product scope"],
  onboarding: ["user onboarding", "customer onboarding", "merchant onboarding", "product onboarding", "activation and onboarding", "onboarding flow", "onboarding funnel"],
  voc: ["user feedback", "customer feedback", "voice of customer"],
  "patient-journey": ["patient journey", "care journey", "patients and caregivers", "discharge"],
  "caregiver-journey": ["caregiver", "caregivers"],
  "clinical-safety": ["clinical safety"],
  accessibility: ["accessibility", "wcag"],
  privacy: ["privacy", "health data", "user consent"],
  "health-privacy": ["health data"],
};

export const ALIAS_IDS = Object.keys(ALIASES);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A one-word name ("Retention", "Privacy", "Iteration") means too many things in a job post: those need a phrase above. */
const phrases = (c: Capability) => [...(/\s|\//.test(c.name) ? [c.name.toLowerCase()] : []), ...(ALIASES[c.id] ?? [])];
const hits = (text: string, phrase: string) => new RegExp(`(^|[^a-z0-9])${esc(phrase)}([^a-z0-9]|$)`, "i").test(text);

/** `proof` is how well the match can be shown: only "public" can be opened now, and "word" has no document yet. */
export interface Link { label: string; to: string; note: string; proof: ProofLabel }
/** "part": he has some of it, and the note says what is missing. "cv": the CV lists it with no level, and no project shows it. */
export interface Match { requirement: string; level: "work" | "part" | "cv" | "case-studies" | "none"; skills: { id: string; name: string }[]; links: Link[]; note: string }

const roleProof = (id: string) => proof(id === ASK_ROLE_ID ? "role-ask" : id === LYBL_ROLE_ID ? "role-lybl" : "role-intern").label;

function linkFor(ref: string, note: string): Link | null {
  const [kind, id] = ref.split(":");
  if (kind === "project") { const p = projects.find((x) => x.slug === id); return p ? { label: p.name, to: id === "90-day-case-studies" ? "/case-studies" : `/projects/${id}`, note, proof: proof(`project:${id}`).label } : null; }
  if (kind === "role") { const r = experience.find((x) => x.id === id); return r ? { label: `${r.role}, ${r.employer}`, to: `/experience/${id}`, note, proof: roleProof(id) } : null; }
  if (kind === "corpus") return { label: "90 product case studies", to: "/case-studies", note, proof: "public" };
  return null;
}

/* ------------------------------------------------------------ what needs its own rule */

type Ref = [ref: string, note: string];
const YEARS = "3+ years across research and product, internship included";
const DEGREES = education.filter((e) => e.kind === "Degree").map((e) => e.what);
const degrees = `His degrees: ${DEGREES.join(", ")}`.replace(/\.?$/, ".");
const LYBL = `role:${LYBL_ROLE_ID}`, ASK = `role:${ASK_ROLE_ID}`;
const SEHAT: Ref = ["project:sehatbench", "Wrote 160 public test scenarios, and ran 40 real ChatGPT and Gemini answers through them."];
const AI = String.raw`(?:ai|llms?|genai|gen ai|generative ai|chatbots?|language models?|gpt)`;
const TEST = String.raw`(?:evaluat\w*|evals?|test\w*|assess\w*|benchmark\w*|red[- ]team\w*|quality|check\w*)`;

interface Rule { re: RegExp; level?: Match["level"]; refs?: Ref[]; note?: string }
/** The first rule that fits a line decides it, before the skills library is asked. */
const RULES: Rule[] = [
  // other people's jobs: a word such as "metrics" or "report" in these lines is not his work
  { re: /\b(?:sales|retail|cold[- ]call\w*|payroll|accounting|bookkeeping|nurs(?:e|es|ing)|p&l|procurement|warehouse|recruit(?:ment|ing)|hipaa|gdpr|dpdp|law|legal|content writ(?:er|ing)|copywrit(?:er|ing)|regulatory|paid (?:acquisition|ads|marketing)|kubernetes|java|kafka|microservices|backend|back-end|devops|distributed systems)\b|\bclinical (?:experience|practice)\b|\bcontent strategy\b|\bfinancial model/i, level: "none" },
  { re: /\btrain\w*\b.*\b(?:model|ml|machine learning|deep learning)s?\b|\bdeep learning\b/i, level: "none" },
  { re: /\b(?:ai )?agents?\b.*\b(?:build|ship|production|workflow|autonomous)|\b(?:build|ship|design)\w*\b.*\bagents?\b|\bagentic\b/i, level: "none", note: "He is learning agentic AI now." },
  { re: new RegExp(`\\b${TEST}\\b.*\\b${AI}\\b|\\b${AI}\\b.*\\b${TEST}\\b|\\bmodel (?:evaluation|quality|outputs?)\\b`, "i"), refs: [SEHAT] },
  { re: /\bprompt(?:s|ing| engineering| design)?\b|\bsystem (?:prompts?|instructions)\b/i, refs: [["page:skills", "Five written methods that Claude follows, made with Claude."]] },
  { re: new RegExp(`\\b(?:guardrails?|safety|responsible)\\b.*\\b${AI}\\b|\\b${AI}\\b.*\\b(?:guardrails?|safety|ethics)\\b|\\bresponsible ai\\b`, "i"), refs: [SEHAT, ["project:ghargyaan", "21 fixed emergency rules run before any search or AI."], ["project:aaroh", "One fixed rule: never diagnose."]] },
  { re: /\b(?:ai|genai|llm|ai-powered|ai-native|generative ai)\b.*\b(?:products?|features?|tools?|apps?|projects?|experience)\b|\b(?:experience|build\w*|work\w*|interest|understanding|familiar\w*)\b.*\b(?:ai|genai|llms?|generative ai)\b/i, refs: [SEHAT, ["project:aaroh", "Wrote the PRDs for a wellness guide that uses AI. Pre-launch."], ["page:ai", "What AI did, what he did, and what failed."]] },
  { re: /\b(?:healthcare|health care|health[- ]?tech|digital health|wellness|wellbeing|mental health|yoga)\b/i, refs: [["project:evamastu", "Wrote the PRD for this wellness platform. A team built it."], [LYBL, "Two years of research for a US wellness company."], ["project:careconnect", "A care record for the first 30 days after hospital. No users yet."], ["project:sehatbench", "An open safety test for wellness AI."]] },
  { re: /\brelease (?:management|coordination)\b|\b(?:coordinat\w*|manag\w*) (?:the )?releases?\b/i, level: "none" },
  { re: /\bstakeholder interviews?\b/i, level: "cv" },
  { re: /\b(?:work\w*|collaborat\w*|partner\w*|coordinat\w*)\b.*\b(?:engineer(?:s|ing)|design(?:ers?)?|developers?|cross[- ]functional)\b(?!.*\brag\b)|\bcross[- ]functional\b/i, refs: [["project:evamastu", "Wrote the PRD for a platform a team built, and gave input on the UI."]] },
  { re: /\b(?:doctors?|clinicians?|physicians?)\b/i, level: "part", refs: [["project:aaroh", "8 practitioners joined with consent: yoga therapy, counselling psychology, nutrition and Ayurveda."]], note: "The site doesn't name doctors among the practitioners he worked with." },
  { re: /\b(?:fin-?tech|payments?)\b/i, level: "part", refs: [["project:rupee-radar", "His own project."], ["project:phonepe-smart-spend-coach", "Course work, not work for PhonePe."]], note: "Not in a job." },
  { re: /\bproduct roadmaps?\b|\broadmap\b/i, refs: [["project:aaroh", "Roadmap put in order with RICE and MoSCoW after 20+ interviews."]] },
  { re: /\bgo[- ]to[- ]market\b|\bgtm\b|\bproduct launch(?:es)?\b/i, level: "part", refs: [["project:careconnect", "Wrote down ways to reach the first families."]], note: "Planned, not carried out: his own products have no users yet." },
  { re: /\b(?:react|typescript|javascript|automated tests?|test automation)\b/i, level: "part", refs: [["project:careconnect", "A working app in React and TypeScript, with automated tests."]], note: "Claude Code and Codex write most of the code. He sets the rules and checks the result." },
  { re: /\b(?:join (?:immediately|asap)|immediate(?:ly)? (?:join\w*|available|start)|notice period)\b/i, refs: [["page:recruiter", "He can join immediately."]] },
  { re: /\b(?:relocat\w+|remote work|work remotely|hybrid|on-?site|work from (?:the )?office)\b/i, refs: [["page:recruiter", `Based in ${recruiterFacts.base}, and open to relocating or remote work.`]] },
  { re: /\b(?:fluen\w+|speak\w*|proficien\w+|spoken|written)\b.*\b(?:english|hindi)\b|\b(?:english|hindi)\b.*\b(?:fluen\w+|speak\w*|proficien\w+|spoken|written)\b/i, refs: [["page:recruiter", `He speaks ${recruiterFacts.languages.join(" and ")}.`]] },
];

/** Skills the CV lists that no project here shows. */
const CV_ONLY = [...tools["Research and analytics"], ...tools.Tools].filter((t) => ["SQL", "Python", "Notion", "Miro"].includes(t));
/** Things posts often ask for that this site does not hold. Named in a note, so half a match never reads as a whole one. */
const ABSENT = ["Tableau", "Power BI", "Looker", "Excel", "Jira", "Confluence", "Mixpanel", "Amplitude", "Google Analytics", "Agile", "Scrum", "Dashboards", "Surveys", "Statistics", "Cohort", "Machine learning", "Hadoop", "Spark", "Snowflake", "AWS"];
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

const PAGES: Record<string, [string, string]> = { skills: ["Five Claude skills", "/ai-lab#skills"], ai: ["How I work with AI", "/ai-lab"], recruiter: ["Recruiter Mode", "/recruiter"], about: ["About", "/about"] };
const PAGE_PROOF: Record<string, ProofLabel> = { skills: "public", ai: "public", recruiter: "word", about: "word" };
const link = ([ref, note]: Ref): Link | null => {
  const page = ref.startsWith("page:") ? ref.slice(5) : "";
  return page ? { label: PAGES[page][0], to: PAGES[page][1], note, proof: PAGE_PROOF[page] } : linkFor(ref, note);
};
const links = (refs: Ref[]) => refs.map(link).filter((l): l is Link => !!l);

/* ------------------------------------------------------------ years */

const NUMBER: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const YEARS_Q = /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*\+?\s*)?(?:years?|yrs?)\b(?!\s*(?:old|of age))/i;
const TITLE = /\b(product manage(?:r|ment)|product owner|(?:data|business|product) analyst|associate product manager|apm|pm)\b/i;
/** Words around "3+ years" that name no field. */
const PLAIN = /\b(?:\d+|years?|yrs?|experience|work(?:ing)?|professional|relevant|related|similar|total|overall|minimum|min|at least|least|plus|or more|more|of|in|as|an?|the|with|and|or|to|on|for|role|roles|position|field|fields|proven|hands|solid|strong|prior|previous|preferred|required|must|have|you|full|time|fast|paced|environment|startup|startups|tech|technology|company|companies|one|two|three|four|five|six|seven|eight|nine|ten|up|from|equivalent|area|areas|industry)\b/gi;

function years(l: string): Pick<Match, "level" | "note" | "links"> | null {
  const m = l.match(YEARS_Q);
  if (!m) return null;
  const asked = NUMBER[m[1].toLowerCase()] ?? +m[1], title = l.match(TITLE)?.[1].toLowerCase();
  const roles: Ref[] = [[ASK, "Apr 2025 – Feb 2026"], [`role:${INTERN_ROLE_ID}`, "Internship, Nov 2024 – Apr 2025"], [LYBL, "Sep 2022 – Jul 2024"]];
  const more = asked > 3 ? ` The job asks for ${asked}.` : "";
  if (title) {
    const name = /^(?:pm|product management)$/.test(title) ? "product manager" : title === "apm" ? "associate product manager" : title;
    return { level: "part", links: links(roles), note: `He hasn't held a ${name} title. He has ${YEARS}.${more}` };
  }
  const field = l.toLowerCase().replace(/[^a-z ]+/g, " ").replace(PLAIN, " ").trim();
  const known = /\b(?:ux|user|research\w*|product|analy\w+|health\w*|wellness|growth|discovery|insights?)\b/.test(field)
    && !(/\b(?:design\w*|engineer\w*|market(?:ing|er)|sales|software)\b/.test(field) && !/\bresearch/.test(field));
  if (field && !known) return { level: "none", links: [], note: `His ${YEARS.replace("years", "years are")}. The site shows none in this field.` };
  const own = !field || (/\b(?:research|product)\b/.test(field) && !/\b(?:ux|user|market|clinical|academic|scientific|engineer\w*|design\w*|marketing)\b/.test(field));
  if (own) return { level: more ? "part" : "work", links: links(roles), note: more ? `He has ${YEARS}.${more}` : `${YEARS}.` };
  return { level: "part", links: links(roles), note: `He has ${YEARS}. The site doesn't count the years in this field alone.${more}` };
}

/* ------------------------------------------------------------ degrees */

const NOT_HIS = /\b(mba|b\.? ?tech|m\.? ?tech|b\.e\.?|ph\.? ?d|doctorate|llb|mbbs|ca|cfa|pmp|cspo|csm|six sigma)\b(?!\w)/i;
function degree(l: string): Pick<Match, "level" | "note" | "links"> | null {
  const any = /\b(?:bachelor|master|undergraduate|graduate|degree|postgraduate)\w*(?:'s)?\b/i.test(l);
  if (/\b(?:pmp|cspo|csm|six sigma)\b/i.test(l)) return { level: "none", links: [], note: "Proof lists the certificates he has." };
  if (NOT_HIS.test(l) && !any) return { level: "none", links: [], note: `${degrees}` };
  if (!any || /\bgraduate (?:program|scheme)/i.test(l)) return null;
  const about = links([["page:about", "His education, with places and years."]]);
  const subject = /\b(?:in|of)\s+(?!any\b|related\b|a related\b|relevant\b)[a-z]/i.test(l.replace(/\bmaster'?s? (?:of|in) computer applications?\b/i, ""));
  return subject ? { level: "part", links: about, note: `${degrees} The site doesn't give their subjects.` } : { level: "work", links: about, note: degrees };
}

/* ------------------------------------------------------------ one line */

const TAUGHT = ["/projects/phonepe-smart-spend-coach", "/projects/90-day-case-studies", "/case-studies"];

function matchLine(requirement: string): Match {
  const has = (w: string) => hits(requirement, w) || (/s$/.test(w) && hits(requirement, w.slice(0, -1)));
  const cv = CV_ONLY.filter(has), absent = ABSENT.filter(has);
  // what a half-matched line also names, so the match never says more than it should
  const rest = (shown: boolean) => [shown && cv.length ? `On his CV with no level given: ${list(cv)}.` : "", absent.length ? `Not on this site: ${list(absent)}.` : ""].filter(Boolean).join(" ");
  const done = (level: Match["level"], l: Link[], note = "", skills: Match["skills"] = []): Match =>
    ({ requirement, level, links: l, skills, note: [note, level === "none" && !cv.length ? "" : rest(level !== "cv")].filter(Boolean).join(" ") });

  const known = years(requirement) ?? degree(requirement);
  if (known) return done(known.level, known.links, known.note);
  const rule = RULES.find((r) => r.re.test(requirement));
  if (rule) return done(rule.level ?? "work", links(rule.refs ?? []), rule.note);

  const caps = capabilities.filter((c) => phrases(c).some((ph) => hits(requirement, ph)) && c.evidence.length);
  const work = caps.filter((c) => c.status === "Demonstrated in work"), used = work.length ? work : caps;
  if (used.length) {
    const found = used.flatMap((c) => c.evidence.map((e) => linkFor(e.ref, e.note))).filter((l): l is Link => !!l);
    const each = found.filter((l, i, a) => a.findIndex((x) => x.to === l.to) === i).slice(0, 3);
    const taught = work.length && each.every((l) => TAUGHT.some((s) => l.to.startsWith(s)));
    return done(work.length ? "work" : "case-studies", each, taught ? "Shown in course work, not in a job." : "", used.map((c) => ({ id: c.id, name: c.name })));
  }
  return cv.length ? done("cv", []) : done("none", []);
}

export const checkFit = (text: string): Match[] => requirements(text).map(matchLine);

/** The same note in his own voice, for the page that speaks as "I". */
export const mine = (note: string) => note.replace(/\b(He|he) hasn't\b/g, "I haven't").replace(/\b(?:He|he) has\b/g, "I have").replace(/\b(?:He|he) is\b/g, "I'm").replace(/\b(?:He|he) speaks\b/g, "I speak").replace(/\b(?:He|he) sets\b/g, "I set").replace(/\band checks\b/g, "and check").replace(/\b(?:He|he)\b/g, "I").replace(/\bHis\b/g, "My").replace(/\bhis\b/g, "my");
