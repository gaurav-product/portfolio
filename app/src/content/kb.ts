import { ASK_TITLE, INTERN_TITLE, PROGRAMME, PROGRAMME_ORG } from "./roles";
import { certCount, topSeven } from "./certificates";
import type { Block } from "./types";

/**
 * Ask Gaurav — a deterministic, local knowledge base. No language model is
 * connected. Each answer is pre-written from verified content; the engine
 * selects, it never composes. Unsupported questions are refused BEFORE topic
 * matching, so "Aaroh's revenue" is refused rather than answered with the
 * general Aaroh entry.
 */
export interface KbEntry {
  id: string;
  q: string;
  keys: string[];
  answer: Block[];
  links: { label: string; to: string }[];
}

export const suggested = [
  "What products has Gaurav worked on?",
  "What is his product discovery experience?",
  "Tell me about Evamastu.",
  "What is his AI product experience?",
  "What does he know about product analytics?",
  "What are his healthcare product projects?",
  "What are his strongest case studies?",
  "What tools has he used?",
];

export const kb: KbEntry[] = [
  {
    id: "products", q: "What products has Gaurav worked on?",
    keys: ["products", "worked on", "projects", "built", "portfolio", "work"],
    answer: [
      { p: "Different kinds of work, each with its label:" },
      { ul: [
        `Evamastu: a wellness platform built by a team at Adhyatm Sadhna Kendra. Gaurav wrote the PRD and designed modules, as an employee.`,
        "SehatBench: an open safety test for wellness AI, with 160 public scenarios in English, Hindi and Hinglish. Not medically validated.",
        "Aaroh: a wellness guide that explains why, and never diagnoses. He is the founder and product lead. It hasn't launched, so it has no users.",
        "CareConnect: a shared care record for the first 30 days after hospital. A working MVP with no users.",
        "GharGyaan: everyday self-care answers that check for an emergency first. You can try the demo; the AI mode isn't live.",
        "Nexus: finds where your email, calendar and files disagree. The demo uses fictional data.",
        "RupeeRadar: turns a bank statement into a clear picture of where the money goes. A challenge entry, not live.",
        "PhonePe Smart Spend Coach: an academic case on supplied data. The A/B test was designed, not run.",
        "OAuth Setup Navigator and a 100-app research agent: take-home assignments for Composio, not a job.",
        "ProofFlow: one shared record of what was agreed, changed and delivered. Not tested with users yet.",
        "90 product case studies of other companies' products, written one a day.",
      ] },
    ],
    links: [{ label: "Project library", to: "/projects" }],
  },
  {
    id: "discovery", q: "What is his product discovery experience?",
    keys: ["discovery", "research", "interview", "interviews", "user research", "validate", "customer"],
    answer: [
      { ul: [
        "30+ structured user interviews at Live Your Best Life (USA), 2022–2024; findings adopted across 3 major feature iterations.",
        "20+ customer discovery interviews on Aaroh before a roadmap existed.",
        "CareConnect: his research went against his own marketplace brief, so he rejected it (decision D-01).",
      ] },
      { note: "The interview notes are private, so the site quotes no findings as statistics." },
    ],
    links: [{ label: "Experience", to: "/experience" }, { label: "CareConnect", to: "/projects/careconnect" }],
  },
  {
    id: "evamastu", q: "Tell me about Evamastu.",
    keys: ["evamastu", "mindfulness", "adhyatm", "sadhna", "parent dashboard", "cognitive games", "consistency"],
    answer: [
      { p: `Evamastu is a digital wellness platform built by a team at Adhyatm Sadhna Kendra, New Delhi (Nov 2024 – Feb 2026). Gaurav was ${INTERN_TITLE} (Nov 2024 – Apr 2025), then ${ASK_TITLE} (Apr 2025 – Feb 2026).` },
      { ul: [
        "Wrote the PRD for the platform.",
        "Turned research into features, assessments and measurable outcomes.",
        "Designed structured learning and wellness modules, and gave input on the UI.",
        "The platform includes a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games.",
      ] },
      { note: "Team results, self-reported: 50+ participant cohorts, 2 drop-off points, consistency up 20–25% in the 6 weeks after an onboarding redesign." },
    ],
    links: [{ label: "Evamastu case study", to: "/projects/evamastu" }],
  },
  {
    id: "ai", q: "What is his AI product experience?",
    keys: ["ai", "llm", "model", "claude", "artificial intelligence", "machine learning", "rag", "safety", "guardrail", "mcp"],
    answer: [
      { ul: [
        "Aaroh: PRDs for three AI features, all under one rule: never diagnose. There's a 37-screen prototype, and it hasn't launched.",
        "GharGyaan: 21 fixed emergency rules run before any AI, and it refuses doses. It has 214 tests. New questions found 4 safety misses, which are now fixed and tested on every change.",
        "Nexus: AI is optional, and its output is checked against the source. It never acts for you.",
        "SehatBench: he ran 40 real ChatGPT and Gemini answers through it. All 10 flags were false alarms from his own rules. He fixed five of the six causes, and two answers still need a human decision.",
        `Certificates (${certCount}, course completions): ${topSeven.map((c) => c.name).join("; ")}. The rest are on the About page.`,
      ] },
      { note: "None of these systems has real users yet." },
    ],
    links: [{ label: "AI Lab", to: "/ai-lab" }],
  },
  {
    id: "analytics", q: "What does he know about product analytics?",
    keys: ["analytics", "funnel", "cohort", "metric", "metrics", "north star", "a/b", "ab test", "experiment", "data", "kpi"],
    answer: [
      { ul: [
        "Live Your Best Life: engagement tracked for 500+ users; A/B tests on feature and content variants; weekly insight reports.",
        "PhonePe case: a 40,000-user pilot funnel, on data the course supplied. 7.14% finished it. He chose the step that loses 70% of people, and designed a 21-day A/B test for it. It wasn't run.",
        "CareConnect: his North Star metric counts documented care days separately from complete ones. Three guardrails go with it.",
      ] },
    ],
    links: [{ label: "Funnel explorer", to: "/product-thinking/funnel" }, { label: "PhonePe case", to: "/projects/phonepe-smart-spend-coach" }],
  },
  {
    id: "healthcare", q: "What are his healthcare product projects?",
    keys: ["healthcare", "health", "medical", "patient", "clinical", "wellness", "care", "hospital", "discharge", "healthtech"],
    answer: [
      { ul: [
        "Evamastu: a wellness platform for children and families, built by a team. Gaurav wrote the PRD, as an employee.",
        "SehatBench: an open safety test for wellness AI. Not medically validated.",
        "Aaroh: a wellness guide that explains why, and never diagnoses. 8 practitioners have agreed to take part. No live users.",
        "CareConnect: a care record for the first 30 days after hospital. An MVP with no users.",
        "GharGyaan: everyday self-care answers that check for an emergency first. A prototype, and no clinician has reviewed it.",
        "24 of the 90 case studies are about healthcare or health-AI products.",
      ] },
      { note: "No clinical qualification or regulatory compliance is claimed." },
    ],
    links: [{ label: "Healthcare projects", to: "/projects?q=health" }],
  },
  {
    id: "clinical-status", q: "Are any of his health products clinically validated or diagnostic?",
    keys: ["diagnostic", "diagnose", "diagnoses", "diagnosis", "clinically", "clinical validation", "clinically validated", "validated", "medical advice", "medical device", "doctor", "regulated", "regulatory", "fda", "cdsco", "approved", "certified"],
    answer: [
      { p: "No. None of the health products on this site is clinically validated, regulator-approved or diagnostic." },
      { ul: [
        "Aaroh never diagnoses, by design. It hasn't launched, and its health claims still need an outside legal check.",
        "GharGyaan is a prototype with no users, and no clinician has reviewed it. Its safety tests pass now. New questions found 4 misses first, and the case study shows them.",
        "CareConnect is an MVP with no users and no clinical study.",
        "Evamastu is a wellness and mindfulness platform. It isn't a medical product.",
      ] },
      { note: "No clinical qualification or regulatory compliance is claimed anywhere on this site." },
    ],
    links: [{ label: "GharGyaan case study", to: "/projects/ghargyaan" }, { label: "Aaroh case study", to: "/projects/aaroh" }, { label: "AI Lab", to: "/ai-lab" }],
  },
  {
    id: "phonepe", q: "Did he work at PhonePe?",
    keys: ["phonepe", "phone pe", "smart spend", "spend coach", "work at phonepe", "worked at phonepe"],
    answer: [
      { p: `No. PhonePe Smart Spend Coach is an academic capstone from his product course. He didn't work at, or for, PhonePe.` },
      { ul: [
        "The 40,000-user pilot funnel (7.14 % end to end) is course-supplied case data, not PhonePe production data.",
        "The 21-day A/B test with a guardrail metric was designed, not run.",
      ] },
    ],
    links: [{ label: "PhonePe case study", to: "/projects/phonepe-smart-spend-coach" }],
  },
  {
    id: "strongest", q: "What are his strongest case studies?",
    keys: ["strongest", "best", "case study", "case studies", "recommend", "start with", "favourite"],
    answer: [
      { ul: [
        "Aaroh: his main product. A 37-screen prototype with no users yet.",
        "SehatBench: an open safety test. Its first check showed mistakes in his own rules.",
        "CareConnect: he rejected his own brief, and graded each conclusion by its evidence.",
        "GharGyaan: the most detailed safety story, including what failed.",
        "PhonePe case: the clearest funnel and experiment work, on course data.",
      ] },
    ],
    links: [{ label: "Case studies", to: "/case-studies" }],
  },
  {
    id: "tools", q: "What tools has he used?",
    keys: ["tools", "tool", "stack", "software", "figma", "notion", "react", "typescript", "sqlite", "cursor", "lovable"],
    answer: [
      { kv: [
        ["Product", "Notion, Miro, Figma"],
        ["Analytics", "SQL"],
        ["Build", "GitHub, Python, React, TypeScript, SQLite"],
        ["AI", "Claude API, MCP, Cursor, Lovable"],
      ] },
    ],
    links: [{ label: "Skills library", to: "/skills" }],
  },
  {
    id: "education", q: "What is his education?",
    keys: ["education", "degree", "mca", "university", "study", "studied", "qualification", "msc", "bsc", "iit"],
    answer: [
      { ul: [
        `${PROGRAMME}, ${PROGRAMME_ORG}, Dec 2025 – Aug 2026 (one certificate, not an IIT degree).`,
        "MCA, Maharaja Agrasen Himalayan Garhwal University, 2022 – 2024.",
        "M.Sc., S-VYASA University, Bengaluru, 2020 – 2022.",
        "B.Sc., University of Patanjali, Haridwar, 2017 – 2020.",
      ] },
    ],
    links: [{ label: "About", to: "/about" }],
  },
  {
    id: "experience", q: "What is his work experience?",
    keys: ["experience", "job", "jobs", "employment", "career", "worked", "intern", "roles", "years"],
    answer: [
      { ul: [
        `${ASK_TITLE} — Adhyatm Sadhna Kendra, New Delhi, Apr 2025 – Feb 2026.`,
        `${INTERN_TITLE} — Adhyatm Sadhna Kendra, Nov 2024 – Apr 2025.`,
        "Research Expert · Live Your Best Life (USA), remote, Sep 2022 – Jul 2024.",
      ] },
      { note: "That is 3+ years across research and product, internship included. It isn't 3+ years of product management. Since March 2026 he has built his own products and done take-home assignments. None of that is a job." },
    ],
    links: [{ label: "Experience", to: "/experience" }],
  },
  {
    id: "contact", q: "How can I contact him?",
    keys: ["contact", "email", "reach", "hire", "linkedin", "cv", "resume", "available", "interview"],
    answer: [
      { p: "Email gauravkumarsingh773@gmail.com or LinkedIn. He's available to interview now. You can download the CV from every page." },
    ],
    links: [{ label: "Contact", to: "/contact" }],
  },
];

/** Asked-for figures the portfolio does not contain. Checked first. */
export const NO_EVIDENCE_TERMS = [
  "revenue", "arr", "mrr", "salary", "ctc", "compensation", "expected pay", "profit", "monetis", "monetiz",
  "how many users", "user count", "active users", "dau", "mau", "traction", "churn", "ltv", "cac",
  "valuation", "funding", "raised", "investor", "test result", "a/b result", "ab result", "conversion lift",
  "roi", "net worth", "package", "phone number", "phone", "address", "age", "married", "religion",
];

export const NO_EVIDENCE_REPLY: Block[] = [
  { p: "I don't have portfolio evidence to answer that." },
  { p: "This site has no information on that, and I won't make it up. Aaroh, CareConnect, GharGyaan and Nexus have no users. The PhonePe A/B test was never run. Private details, such as a phone number, aren't shown." },
];
