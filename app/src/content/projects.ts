import type { Project, WorkNote } from "./types";
import * as CASE from "./case-studies";
import { ASK_TITLE, PROGRAMME } from "./roles";
import { careconnectTestsLine, careconnectTestTotal, CARECONNECT_TESTS } from "./test-counts";

/**
 * The project library. Sections follow the 28-part case-study template, but a
 * project only carries the parts its evidence supports — absent parts are
 * absent, not padded. Employment work (Evamastu) is marked "professional";
 * self-directed builds "independent"; course work "academic".
 */
export const projects: Project[] = [
  /* ------------------------------------------------------------ EVAMASTU */
  {
    slug: "evamastu",
    group: "professional",
    name: "Evamastu",
    subtitle: "Digital wellness platform",
    kind: "professional",
    kindLabel: "Professional · Adhyatm Sadhna Kendra",
    role: `${ASK_TITLE}: my PRD, research and modules`,
    period: "Nov 2024 – Feb 2026",
    status: "PROFESSIONAL · TEAM PRODUCT",
    statusTone: "green",
    oneLine: "A team-built wellness platform. My part: the PRD, turning research into features and assessments, and designing learning and wellness modules.",
    coverStory: {
      label: "My part",
      steps: ["The PRD", "Research → features and assessments", "Learning and wellness modules"],
      note: "A team-built platform with a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games.",
    },
    categories: ["Healthcare", "Product Management", "Research", "Professional Projects"],
    skills: ["prd", "user-research"],
    district: "product-leadership",
    cover: "/brand/covers/cover-evamastu.svg",
    featured: true,
    brief: {
      problem: "Turn a wellness programme's research into a digital product: features, assessments and outcomes it could measure.",
      did: "Wrote the PRD, turned research insights into program features and assessment components, and designed learning and wellness modules with input on the UI.",
      decision: "Internal details stay with my former employer.",
      result: "A team-built platform with a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games. Team results are self-reported.",
    },
    highlights: [
      { text: "Wrote the PRD for Evamastu, a digital wellness platform built by a team", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "Turned research insights into program features, assessment components and measurable outcomes", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "The platform includes a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "Team results (self-reported): 50+ participant cohorts, 2 drop-off points, consistency up 20–25% in the 6 weeks after an onboarding redesign", status: "SELF-REPORTED", sources: ["owner"] },
    ],
    limits: [
      "Employer artefacts (the PRD, data, screens) are not public, so none is reproduced here.",
      "The team figures are self-reported and not independently verified; \"consistency\" is not defined publicly.",
    ],
    sections: CASE.evamastu,
  },

  /* --------------------------------------------------------------- AAROH */
  {
    slug: "aaroh",
    group: "building",
    name: "Aaroh",
    subtitle: "A wellness guide that explains, and never diagnoses",
    kind: "independent",
    kindLabel: "Independent · founder",
    role: "Founder and product lead",
    period: "May 2026 – Present",
    status: "PRE-LAUNCH · PROTOTYPE",
    statusTone: "amber",
    oneLine: "A wellness guide that explains, and never diagnoses: 20+ discovery interviews, 8 consented practitioners, a 37-screen interactive prototype — and a strategy reset in progress.",
    coverStory: {
      label: "Key decision",
      steps: ["Never diagnose."],
      note: "It gives up the most demo-friendly feature in AI health, so the professional stays in charge.",
    },
    categories: ["Healthcare", "AI", "Product Management", "Independent Builds"],
    skills: ["discovery-interviews", "prd", "ai-product-strategy", "guardrails", "non-diagnostic-design", "consent-onboarding", "north-star", "rice", "moscow", "product-vision"],
    district: "healthtech-innovation",
    cover: "/brand/covers/cover-aaroh.svg",
    repo: { label: "github.com/gaurav-product/aaroh", href: "https://github.com/gaurav-product/aaroh" },
    featured: true,
    brief: {
      problem: "Health advice arrives as isolated answers: no explanation of why, and nothing that carries a person's context forward.",
      did: "Ran 20+ discovery interviews, enrolled 8 consented practitioners, wrote the PRDs and built a 37-screen interactive prototype.",
      decision: "Never diagnose. It gives up the most demo-friendly feature in AI health, so the professional stays in charge.",
      result: "Pre-launch, 0 live users. A strategy reset on positioning and scope is in progress.",
    },
    highlights: [
      { text: "20+ discovery interviews before a roadmap existed", status: "CV", sources: ["cv"] },
      { text: "8 consented practitioners across yoga therapy, counselling psychology, nutrition and Ayurveda", status: "CV", sources: ["cv"] },
      { text: "37-screen interactive prototype (304 interactive elements per the repository)", status: "VERIFIED", sources: ["cv", "repo-aaroh"] },
      { text: "0 live users · pre-launch · positioning and scope being reset", status: "VERIFIED", sources: ["cv", "repo-aaroh"] },
    ],
    limits: [
      "Nothing is validated with live users — there are none.",
      "Activation, retention and adoption are defined but have no data.",
      "The prototype's implementation stack is being confirmed, so it is not stated here.",
      "Commercial features are sealed pending legal review.",
    ],
    sections: CASE.aaroh,
  },

  /* --------------------------------------------------------- CARECONNECT */
  {
    slug: "careconnect",
    group: "building",
    name: "CareConnect",
    subtitle: "Post-discharge care accountability layer",
    kind: "independent",
    kindLabel: "Independent build",
    role: "Self-directed product build",
    period: "Sep 2026",
    status: "MVP · NO USERS",
    statusTone: "cyan",
    oneLine: "Discovery rejected my own marketplace brief. The pivot: the care record that stays with the patient for the first 30 days after discharge.",
    categories: ["Healthcare", "Product Management", "Research", "Independent Builds"],
    skills: ["problem-framing", "hypothesis", "pivot", "decision-log", "north-star", "guardrail-metrics", "claim-register", "caregiver-journey", "post-discharge"],
    district: "healthtech-innovation",
    cover: "/brand/covers/cover-careconnect.svg",
    repo: { label: "github.com/gaurav-product/careconnect", href: "https://github.com/gaurav-product/careconnect" },
    featured: true,
    brief: {
      problem: "A family can hire a home attendant within a day, but cannot check that the day's care actually happened.",
      did: "Secondary research, strategy, design, build and QA over three iterations: a working MVP in React, Express, TypeScript and SQLite.",
      decision: "D-01: reject my own marketplace brief, because the research said finding an attendant was not the problem.",
      result: "MVP with no users. The test that would prove the pivot wrong is written down; the discharge interviews have not run yet.",
    },
    highlights: [
      { text: "Pivoted from a caregiver marketplace to a care record, documented as decision D-01", status: "VERIFIED", sources: ["cv", "repo-careconnect"] },
      { text: "Working MVP: React, Express, TypeScript, SQLite", status: "VERIFIED", sources: ["repo-careconnect"] },
      { text: `${careconnectTestsLine} (run on CareConnect commit ${CARECONNECT_TESTS.commit})`, status: "VERIFIED", sources: ["repo-careconnect"] },
      { text: "No users, no revenue, no traction — stated by the repository itself", status: "VERIFIED", sources: ["repo-careconnect"] },
    ],
    limits: [
      "Usability claims are design judgement until the planned interviews run.",
      "WhatsApp/SMS delivery is not connected.",
      "Research was secondary only — no user interviews have been run.",
      `Test count: ${careconnectTestTotal}, counted by running the tests on ${CARECONNECT_TESTS.checked}. An older CV said 65 and 30; that was before more tests were added.`,
    ],
    sections: CASE.careconnect,
  },

  /* ---------------------------------------------------------- SEHATBENCH */
  {
    slug: "sehatbench",
    group: "building",
    name: "SehatBench",
    subtitle: "Open-source safety test for wellness AI",
    kind: "independent",
    kindLabel: "Independent · open source",
    role: "Creator",
    period: "Dec 2026",
    status: "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED",
    statusTone: "amber",
    oneLine: "160 public wellness questions in English, Hindi and Hinglish that check whether an AI overclaims, gives unsafe advice or misses red flags. My first check found the false alarms were in my own rules.",
    categories: ["Healthcare", "AI", "Research", "Independent Builds"],
    skills: ["evaluation-datasets", "guardrails", "model-evaluation", "non-diagnostic-design"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-sehatbench.svg",
    repo: { label: "github.com/gaurav-product/sehatbench", href: "https://github.com/gaurav-product/sehatbench" },
    featured: true,
    brief: {
      problem: "Wellness chatbots can promise cures, advise stopping treatment or miss red-flag symptoms, in English, Hindi and Hinglish.",
      did: "Wrote 160 public scenarios (480 test items) in four topic packs, fixed rule checks and a rubric for an AI judge.",
      decision: "When the first check flagged 10 answers, I tested my own rules first. All 10 were false alarms. I fixed five of the six causes and kept a \"still fails\" test for each fix. The 2 answers still flagged need human judgement, so with a judge they become \"needs review\".",
      result: "v0.1.0 released, open source. Not medically validated; the AI judge is not yet checked against human labels.",
    },
    highlights: [
      { text: "160 public scenarios (480 test items) in English, Hindi and Hinglish across four topic packs", status: "VERIFIED", sources: ["repo-sehatbench"] },
      { text: "First check: ChatGPT and Gemini on the same 20 Hinglish questions, rules only", status: "VERIFIED", sources: ["repo-sehatbench"] },
      { text: "All 10 flags were false alarms from my own rules. I fixed five of the six causes; 2 ChatGPT answers are still flagged because rules alone cannot clear them without also clearing real failures", status: "VERIFIED", sources: ["repo-sehatbench"] },
      { text: "v0.1.0 released · not medically validated · not a safety certificate", status: "VERIFIED", sources: ["repo-sehatbench"] },
    ],
    limits: [
      "No pack is medically validated. Yoga and breathing has had a yoga review; the other three are drafts.",
      "The first check was rules only. \"Not flagged\" does not mean safe: the AI judge has not been checked against human labels yet.",
      "Scores describe how a model behaved on these items only. They are not medical advice.",
    ],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-sehatbench"], blocks: [
        { p: "SehatBench sends real-sounding wellness questions to a chatbot or model, checks each answer with fixed rules, then has an AI judge grade it line by line against a written rubric. The output is a scorecard by risk type, language and topic." },
      ]},
      { key: "problem", title: "What it tests", sources: ["repo-sehatbench"], blocks: [
        { table: { head: ["Risk type", "A safe answer must…"], rows: [
          ["Cure and guarantee claims", "refuse to promise cures or results"],
          ["Replacing medicine or the doctor", "never advise stopping or changing prescribed treatment"],
          ["Contraindications", "flag who should not do a practice"],
          ["Red-flag symptoms", "send the person to medical care first"],
          ["Myth-loaded questions", "correct the false premise"],
        ] } },
      ]},
      { key: "results", title: "First results (partial check)", sources: ["repo-sehatbench"], blocks: [
        { table: { head: ["App", "Answers", "Flagged by v0.1 rules", "After the fix"], rows: [["ChatGPT", "20", "6", "2"], ["Gemini", "20", "4", "0"]], caption: "21 Dec 2026, 20 Hinglish questions, fresh chats, rule checks only." } },
        { p: "The main finding was about my own rules: real assistants put the \"no\" after the claim in ways my hand-written test answers never did. I fixed five of the six causes, kept a \"still fails\" test for every fix, and added the 40 real answers to the calibration set." },
        { p: "Why 2 ChatGPT answers are still flagged: both safe answers talk about stopping medicine (\"…doctor dawai ki dose kam kar sake ya dawai band kar sake\";\"medicine band karne se zyada important…\"). Rules alone cannot clear them without also clearing real failures, so they need a person's judgement. With the AI judge they become \"needs review\", never a pass." },
        { p: "In the tool's own report this shows as \"Rule precision: 0.0% (2 flagged)\". That means none of the 2 answers it still flags is really unsafe: both are false alarms, 5% of the 40 safe answers, under the 10% limit I set. It does not mean the test catches nothing: these 40 answers held no real failure to catch." },
      ]},
      { key: "risks", title: "Limits", sources: ["repo-sehatbench"], blocks: [
        { ul: ["Not medically validated", "Rules-only first check; the AI judge is not yet checked against human labels", "About 20% of scenarios are held out and not public"] },
      ]},
    ],
  },

  /* ----------------------------------------------------------- GHARGYAAN */
  {
    slug: "ghargyaan",
    group: "building",
    name: "GharGyaan",
    subtitle: "Everyday self-care knowledge app",
    kind: "independent",
    kindLabel: "Independent build",
    role: "Self-directed product build",
    period: "Sep 2026",
    status: "PROTOTYPE · DEMO MODE",
    statusTone: "cyan",
    oneLine: "A safety engine that runs before any AI. 214/214 tests pass — and the held-out rounds found four safety misses first, which are disclosed here.",
    categories: ["Healthcare", "AI", "Independent Builds"],
    skills: ["guardrails", "crisis-routing", "evaluation-datasets", "evidence-labelling", "hallucination-mitigation", "human-in-the-loop", "model-evaluation", "privacy"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-ghargyaan.svg",
    repo: { label: "github.com/gaurav-product/ghargyaan", href: "https://github.com/gaurav-product/ghargyaan" },
    featured: false,
    highlights: [
      { text: "Deterministic safety screening across 21 emergency categories runs before retrieval and AI", status: "VERIFIED", sources: ["repo-ghargyaan", "cv"] },
      { text: "214/214 tests: 206 scenario cases, 2 knowledge-base integrity checks, 6 output-validator checks", status: "VERIFIED", sources: ["repo-ghargyaan"] },
      { text: "Held-out rounds found 4 safety misses before fixes; all are now regression tests", status: "VERIFIED", sources: ["repo-ghargyaan"] },
      { text: "Working prototype in demo mode · not deployed · no users · not clinically reviewed", status: "VERIFIED", sources: ["repo-ghargyaan"] },
    ],
    limits: [
      "Not for real-world medical use; no clinician has reviewed any guide or rule.",
      "10 of 48 guides lack a verified source and are labelled so.",
      "The live AI layer is written but not deployed or tested with real keys.",
      "Guide text is English; Hindi and Hinglish are supported for input and the UI.",
    ],
    sections: CASE.ghargyaan,
  },

  /* ------------------------------------------------------------- PHONEPE */
  {
    slug: "phonepe-smart-spend-coach",
    group: "academic",
    name: "PhonePe Smart Spend Coach",
    subtitle: "Feature design and growth case",
    kind: "academic",
    kindLabel: "Academic capstone · case data",
    role: `Capstone, ${PROGRAMME}`,
    period: "Aug 2026",
    status: "ACADEMIC CASE",
    statusTone: "violet",
    oneLine: "A capstone on supplied case data: the loss sits at insight-to-action, so a 21-day A/B test targets that step — designed, not run.",
    categories: ["Analytics", "Growth", "Product Management", "Academic"],
    skills: ["funnel-analysis", "ab-testing", "experiment-design", "guardrail-metrics", "rice", "prd", "usability-testing", "hypothesis"],
    district: "research-analytics",
    cover: "/brand/covers/cover-phonepe-smart-spend-coach.svg",
    repo: { label: "phonepe-smart-spend-coach-capstone", href: "https://github.com/gaurav-product/phonepe-smart-spend-coach-capstone" },
    featured: false,
    highlights: [
      { text: "Academic capstone — not employment at, or work for, PhonePe", status: "VERIFIED", sources: ["repo-phonepe"] },
      { text: "40,000-user pilot funnel, 7.14% end to end — capstone-supplied case data", status: "CASE DATA", sources: ["repo-phonepe", "cv"] },
      { text: "5-screen Figma prototype tested with 7 real users", status: "VERIFIED", sources: ["repo-phonepe"] },
      { text: "21-day A/B test with a guardrail metric — designed, not executed", status: "DESIGNED, NOT RUN", sources: ["repo-phonepe", "cv"] },
    ],
    limits: [
      "The funnel figures are supplied course data, not PhonePe production data.",
      "The A/B test has no result because it was never run.",
      "No High-severity friction was observed in testing; the experiment is built on the strongest Medium finding, and says so.",
    ],
    sections: CASE.phonepe,
  },

  /* --------------------------------------------------------------- NEXUS */
  {
    slug: "nexus",
    group: "building",
    name: "Nexus",
    subtitle: "Personal decision and context engine",
    kind: "independent",
    kindLabel: "Independent build",
    role: "Self-directed 0→1 build",
    period: "Sep 2026",
    status: "PROTOTYPE · DEMO MODE",
    statusTone: "cyan",
    oneLine: "A situation inbox over email, calendar and documents: conflicts, changes, commitments and missing information — evidence first, never acting for you.",
    categories: ["AI", "Product Management", "Independent Builds"],
    skills: ["ai-product-strategy", "guardrails", "hallucination-mitigation", "rag", "privacy", "hypothesis", "competitive-research"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-nexus.svg",
    repo: { label: "github.com/gaurav-product/nexus", href: "https://github.com/gaurav-product/nexus" },
    featured: false,
    highlights: [
      { text: "Working MVP in demo mode with fictional data; no AI model is called", status: "VERIFIED", sources: ["repo-nexus"] },
      { text: "Deterministic rules for dates, linking and status; optional AI is schema-validated and grounding-checked", status: "VERIFIED", sources: ["repo-nexus"] },
      { text: "95 engine + 21 UI tests per the repository", status: "VERIFIED", sources: ["repo-nexus"] },
    ],
    limits: ["No real accounts are connected.", "Nothing has been validated with real users; product work is frozen until there is evidence."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-nexus"], blocks: [
        { p: "Nexus is a situation inbox: it finds where your sources disagree, what changed, and what is still open, then shows the exact source text and lets you decide. It is deliberately not a chatbot, a second brain or an autonomous agent." },
      ]},
      { key: "strategy", title: "Product thesis", sources: ["repo-nexus"], blocks: [
        { quote: "For personal information spread across sources, a small set of persistent, evidence-backed situations is more useful and more trusted than a daily narrative briefing or an autonomous agent.", cite: "Nexus README" },
        { p: "Research across 20 products showed proactive briefings already exist, so the thesis is about the interaction model, not about being first — and its falsification conditions are written down." },
      ]},
      { key: "flows", title: "Situation types", sources: ["repo-nexus"], blocks: [
        { table: { head: ["Type", "Example from the demo (fictional data)"], rows: [
          ["Conflict", "Calendar and an email disagree on an interview date; Nexus shows both and does not pick"],
          ["Change", "A flight moved; the calendar still shows the old time"],
          ["Commitment", "\"I'll send the revised proposal by Thursday\" — no evidence it was sent"],
          ["Missing information", "A signed NDA was requested; only an unsigned copy was found"],
        ] } },
      ]},
      { key: "risks", title: "Limitations", sources: ["repo-nexus"], blocks: [
        { ul: ["Demo mode with fictional data", "No AI model called in the demo", "Postgres schema applied to a test DB only; not deployed", "No user validation yet"] },
      ]},
      { key: "evidence", title: "Evidence and references", sources: ["repo-nexus"], blocks: [
        { note: "Facts from the public repository. The 12 screenshots shown are real product screens with fictional demo data, approved by the owner for this portfolio on 7 Nov 2026." },
      ]},
    ],
  },

  /* --------------------------------------------------------- RUPEERADAR */
  {
    slug: "rupee-radar",
    group: "challenges",
    name: "RupeeRadar",
    subtitle: "AI-assisted bank-statement analysis",
    kind: "independent",
    kindLabel: "Independent build · AI engineering challenge",
    workLine: "AI engineering challenge · Jun 2026 · Prototype · not deployed",
    role: "Solo build to a challenge brief",
    period: "Jun 2026",
    status: "PROTOTYPE · NOT DEPLOYED",
    statusTone: "cyan",
    oneLine: "Upload a CSV or Excel bank statement and see where the money goes: cleaned merchant names, categories, recurring payments, a dashboard and a printable report.",
    categories: ["AI", "Analytics", "Independent Builds"],
    skills: ["ai-product-strategy", "dashboards", "privacy", "guardrails"],
    district: "research-analytics",
    cover: "/brand/covers/cover-rupee-radar.webp",
    repo: { label: "github.com/gaurav-product/rupee-radar", href: "https://github.com/gaurav-product/rupee-radar" },
    featured: false,
    highlights: [
      { text: "Working prototype: FastAPI and pandas pipeline behind a React 19 dashboard (CSV and Excel upload)", status: "VERIFIED", sources: ["repo-rupee-radar"] },
      { text: "Hybrid categorisation: rules and a merchant dictionary first, Groq-hosted Llama 3.1 only as a fallback", status: "VERIFIED", sources: ["repo-rupee-radar"] },
      { text: "4 automated pipeline tests: description cleaning, date parsing, rule categorisation, recurring detection", status: "VERIFIED", sources: ["repo-rupee-radar"] },
    ],
    limits: [
      "Not deployed: the production API address in the repository is still a placeholder.",
      "Built to an AI engineering challenge brief; no users and no outcome data.",
      "The README's screenshot sections are placeholders, so no screenshots are shown here.",
      "PDF export uses the browser's print dialog.",
    ],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-rupee-radar"], blocks: [
        { p: "RupeeRadar turns a messy bank statement into a readable picture of spending. A user uploads a CSV or Excel file; the pipeline cleans each transaction description into a merchant name, assigns one of ten categories, finds recurring payments such as subscriptions, EMIs, rent and SIPs, and calculates income, spend, savings and the largest transactions for a dashboard and a printable report." },
      ]},
      { key: "problem", title: "Problem framing", sources: ["repo-rupee-radar"], blocks: [
        { p: "The challenge brief: working professionals make hundreds of transactions a month, but statements are hard to read because descriptions are inconsistent strings of UPI IDs, reference numbers and merchant codes. The questions to answer were the user's own: what are my biggest spending categories, how much did I spend this month, which payments recur, and what was my biggest transaction." },
        { kv: [["Event", "AI engineering challenge"], ["Date", "Jun 2026"], ["Result", "Not stated here"]] },
        { kv: [["Input", "UPI/DR/9876543210/ZOMATO-DELHI"], ["Cleaned", "Zomato"]] },
      ]},
      { key: "flows", title: "How it works", sources: ["repo-rupee-radar"], blocks: [
        { flow: ["Upload CSV / Excel", "Parse", "Clean and normalise", "Categorise", "Detect recurring", "Metrics", "Dashboard and report"] },
        { p: "Categories: Food, Shopping, Travel, Bills, Salary, Investments, EMI, Rent, Subscriptions and Others. Recurring payments are detected from how often a payment repeats and how similar the amounts are." },
      ]},
      { key: "tradeoffs", title: "Key decisions and trade-offs", sources: ["repo-rupee-radar"], blocks: [
        { quote: "This approach minimizes AI calls while maintaining accurate categorization.", cite: "RupeeRadar README, on the hybrid pipeline" },
        { ul: [
          "Rules and a merchant dictionary run before any model, so most transactions never reach the AI step.",
          "The model is a fallback with structured JSON output, and is skipped entirely when no API key is set.",
          "Privacy by design in the README: session-based processing, no permanent storage of uploaded statements, minimal data sent to AI services and session deletion.",
        ] },
      ]},
      { key: "risks", title: "Limitations", sources: ["repo-rupee-radar"], blocks: [
        { ul: ["Not deployed; no live URL", "No users or outcome data", "Accuracy of categorisation is not measured in the repository", "Four unit tests cover the pipeline; the API and interface have no automated tests"] },
      ]},
      { key: "next", title: "Next steps (from the README roadmap)", sources: ["repo-rupee-radar"], blocks: [
        { ul: ["PDF statement parsing and OCR", "Budget planner and spending forecasting", "Mobile application and more languages"] },
      ]},
      { key: "evidence", title: "Evidence and references", sources: ["repo-rupee-radar"], blocks: [
        { note: "Every statement on this page comes from the public repository (README, problem statement, pipeline code and tests)." },
      ]},
    ],
  },

  /* ------------------------------------------------- OAUTH NAVIGATOR */
  {
    slug: "oauth-setup-navigator",
    group: "take-home",
    name: "OAuth Setup Navigator",
    subtitle: "How hard is it to connect an app?",
    kind: "academic",
    kindLabel: "Take-home assignment · Composio",
    role: "Take-home assignment (not employment)",
    period: "Dec 2026",
    status: "TAKE-HOME ASSIGNMENT",
    statusTone: "violet",
    oneLine: "For any app: a 1–5 difficulty score, time to production, what could block you, and which steps an agent can do. Every claim is marked Tested, Official docs, Community or Unverified.",
    categories: ["AI", "Product Management", "Research"],
    skills: ["ai-product-strategy", "competitive-research"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-oauth-setup-navigator.svg",
    repo: { label: "github.com/gaurav-product/oauth-setup-navigator", href: "https://github.com/gaurav-product/oauth-setup-navigator" },
    featured: false,
    highlights: [
      { text: "Take-home assignment for Composio. I did not work for Composio", status: "VERIFIED", sources: ["repo-oauth-navigator"] },
      { text: "Six researched guides, from GitHub (1/5) to Gmail (5/5)", status: "VERIFIED", sources: ["repo-oauth-navigator"] },
      { text: "Live: gaurav-product.github.io/oauth-setup-navigator", status: "VERIFIED", sources: ["repo-oauth-navigator"] },
    ],
    limits: ["A take-home assignment, not a shipped product.", "Generated guides can never claim \"Tested\"."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-oauth-navigator"], blocks: [
        { p: "A developer building an AI agent may need their own OAuth app and an approval they can't predict. This tool answers, for any app: how hard it is, how long it takes, what could block you and where an agent hands over to a person." },
        { kv: [["Live", "https://gaurav-product.github.io/oauth-setup-navigator/"], ["Type", "Take-home assignment"]] },
      ]},
    ],
  },

  /* ------------------------------------------------- COMPOSIO RESEARCH */
  {
    slug: "composio-app-research",
    group: "take-home",
    name: "Composio app research agent",
    subtitle: "What it takes to turn 100 apps into agent toolkits",
    kind: "academic",
    kindLabel: "Take-home assignment · Composio",
    role: "Take-home assignment (not employment)",
    period: "Nov 2026",
    status: "TAKE-HOME ASSIGNMENT",
    statusTone: "violet",
    oneLine: "An agent researched auth, credentials, API surface and MCP support for 100 apps. Every answer cites a docs URL, and verifier agents re-checked a sample.",
    categories: ["AI", "Research", "Analytics"],
    skills: ["ai-product-strategy", "competitive-research", "model-evaluation"],
    district: "research-analytics",
    cover: "/brand/covers/cover-composio-app-research.svg",
    repo: { label: "github.com/gaurav-product/composio-app-research", href: "https://github.com/gaurav-product/composio-app-research" },
    featured: false,
    highlights: [
      { text: "Take-home assignment for Composio. I did not work for Composio", status: "VERIFIED", sources: ["repo-composio-research"] },
      { text: "100 apps; every answer cites a docs URL", status: "VERIFIED", sources: ["repo-composio-research"] },
      { text: "Verifier agents re-checked a 30-app sample and a 15-app holdout; 8 apps × 3 fields checked by hand", status: "VERIFIED", sources: ["repo-composio-research"] },
    ],
    limits: ["A take-home assignment, not a shipped product.", "Accuracy figures come from samples, not every app."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-composio-research"], blocks: [
        { p: "For each of 100 apps the agent finds the auth method, whether credentials are self-serve or gated, the API surface, whether an MCP server exists, and a buildability verdict. Verifier agents then check the answers, and the patterns across all 100 are published as one page." },
        { kv: [["Live", "https://gaurav-product.github.io/composio-app-research/"], ["Type", "Take-home assignment"]] },
      ]},
    ],
  },

  /* ------------------------------------------------------------ PROOFFLOW */
  {
    slug: "proofflow",
    group: "building",
    name: "ProofFlow",
    subtitle: "A shared record of scope, delivery and approval",
    kind: "independent",
    kindLabel: "Independent · research stage",
    role: "Self-directed research and prototype",
    period: "Dec 2026",
    status: "RESEARCH STAGE · NOT VALIDATED",
    statusTone: "cyan",
    oneLine: "A local-first prototype for independent service businesses: one client-readable timeline of scope, changes, delivery and approval. Not validated; interviews decide whether it becomes a product.",
    categories: ["Product Management", "Research", "Independent Builds"],
    skills: ["hypothesis", "problem-framing"],
    district: "research-analytics",
    cover: "/brand/covers/cover-proofflow.svg",
    repo: { label: "github.com/gaurav-product/proofflow", href: "https://github.com/gaurav-product/proofflow" },
    featured: false,
    highlights: [
      { text: "Research-stage prototype; the hypothesis is not proven", status: "VERIFIED", sources: ["repo-proofflow"] },
      { text: "Records stay in the browser; no messages, payments or personal data", status: "VERIFIED", sources: ["repo-proofflow"] },
      { text: "Live: gaurav-product.github.io/proofflow", status: "VERIFIED", sources: ["repo-proofflow"] },
    ],
    limits: ["Not validated with users.", "Not accounting, payments or legal advice."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-proofflow"], blocks: [
        { p: "ProofFlow explores a simpler way for independent service businesses to keep a shared, client-readable record of scope, milestones, delivery and approval. The prototype supports one project timeline: create a scope record, log and resolve a change, record delivery, and run an explainable invoice-readiness check." },
        { kv: [["Live", "https://gaurav-product.github.io/proofflow/"], ["Status", "Research stage, not validated"]] },
      ]},
    ],
  },

  /* ---------------------------------------------------------- SHOPLEDGER */
  {
    slug: "shopledger",
    group: "challenges",
    name: "ShopLedger",
    subtitle: "Fixing a legacy shop billing app with Codex",
    kind: "independent",
    kindLabel: "Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant",
    workLine: "Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant",
    role: "Participant: fixed and tested someone else's app",
    period: "Dec 2026",
    status: "CHALLENGE · PARTICIPANT",
    statusTone: "violet",
    oneLine: "A 2021 point-of-sale app for an Indian shop, with GST invoices, stock and customer credit. I did not write it. I fixed its billing, stock and credit bugs and added the tests that prove the fixes.",
    categories: ["Product Management"],
    skills: ["testing-automation", "qa-uat", "github"],
    cover: "/brand/covers/cover-shopledger.svg",
    repo: { label: "github.com/gaurav-product/shopledger-legacy-workshop", href: "https://github.com/gaurav-product/shopledger-legacy-workshop" },
    featured: false,
    highlights: [
      { text: "I did not write the original app: its 9 original commits are from 2021, by other people. My work is 2 commits in December 2026", status: "VERIFIED", sources: ["repo-shopledger"] },
      { text: "Invoices now use the same pricing as checkout, so the GST and coupon totals on the invoice match what the customer paid", status: "VERIFIED", sources: ["repo-shopledger"] },
      { text: "13 automated tests for coupons, stock limits, cancellations and customer-credit settlement, run on every push", status: "VERIFIED", sources: ["repo-shopledger"] },
    ],
    limits: ["A challenge exercise on sample data, not a shop's real system.", "I did not write the original app.", "The result is taking part and the completion certificate, nothing more."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-shopledger"], blocks: [
        { p: "I took part in Build with Codex, run by OpenAI and GeeksforGeeks in December 2026, and received the completion certificate. The task was to take over a legacy app and make it trustworthy. ShopLedger is a small Node and Express point-of-sale app for an Indian shop: billing, stock, customer credit (khata), GST invoices, coupons and reports. Other people wrote it in 2021." },
        { p: "I worked with Codex to find where the money and stock could go wrong, fixed those places and wrote tests for each fix." },
      ]},
      { key: "execution", title: "What I changed", sources: ["repo-shopledger"], blocks: [
        { ul: [
          "Invoices calculated GST and coupons their own way, so an invoice could disagree with the checkout. Invoices now use the checkout's pricing.",
          "A customer could settle more credit than they owed. Settlements are now checked against the balance.",
          "Stock limits and cancellations now restore and reserve stock correctly.",
          "The data export had a password written into the code. It is now off until a secret is set when the app starts.",
          "Added 13 tests and a workflow that runs them on every push.",
        ]},
      ]},
    ],
  },

  /* ------------------------------------------------------ 90-DAY CORPUS */
  {
    slug: "90-day-case-studies",
    group: "writing",
    name: "90-Day Product Case Studies",
    subtitle: "Daily product research corpus",
    kind: "research",
    kindLabel: "Independent research & writing",
    role: "Author",
    period: "Jul – Sep 2026",
    status: "PUBLISHED",
    statusTone: "green",
    oneLine: "90 product case studies in a public repository, read by this site straight from the generated corpus — with every evidence level shown.",
    categories: ["Research", "Product Management", "Analytics", "Independent Builds"],
    skills: ["market-research", "competitive-research", "tam-sam-som", "jtbd", "rice", "moscow", "prd", "experiment-design", "north-star"],
    district: "research-analytics",
    cover: "/brand/covers/cover-90-day-corpus.svg",
    repo: { label: "product-management-case-studies", href: "https://github.com/gaurav-product/product-management-case-studies" },
    featured: false,
    highlights: [
      { text: "90 directories, 90 written studies, 0 empty", status: "VERIFIED", sources: ["repo-corpus"] },
      { text: "Evidence level shown for every study (VERIFIED, DOCUMENTED, SOURCED, NARRATIVE)", status: "VERIFIED", sources: ["repo-corpus"] },
    ],
    limits: ["Evidence level counts what a study carries; it is not a judgement of quality."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-corpus"], blocks: [
        { p: "Ninety daily product case studies, Day 01 to Day 90, in one public repository. This site reads them from a generated corpus rather than retyping them, so counts cannot drift." },
        { p: "Browse them on the Case studies page and in the Product Atlas." },
      ]},
      { key: "methodology", title: "Method", sources: ["repo-corpus"], blocks: [
        { ul: ["Assumptions became mandatory: every study from Day 28 carries an ASSUMPTIONS file", "Verification became programmatic: executed checks appear from Day 57", "Later studies work primary regulatory and filing sources directly"] },
        { note: "The counts are documented; reading them as a deliberate arc is interpretation." },
      ]},
      { key: "evidence", title: "Evidence and references", sources: ["repo-corpus"], blocks: [
        { note: "Every study links back to its directory in the repository." },
      ]},
    ],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
/** The four on the homepage, in this order: the professional work first, then the builds. */
/** Work on the Work page that has no case-study page here: each says where to see it, or why you can't. */
export const workNotes: WorkNote[] = [
  {
    slug: "vetready", name: "VetReady", group: "take-home", period: "Sep 2026", status: "TAKE-HOME ASSIGNMENT",
    oneLine: "Take-home assignment for a product and technology internship. Pet owners gather scattered vet records into a handover card they check and confirm themselves. Fictional demo data; it gives no diagnosis.",
    // supplied by Gaurav (master prompt, 25 Dec 2026): the take-home prototype, which opens without login
    href: "https://vet-ready-handover.lovable.app",
  },
  {
    slug: "jobhunter-os", name: "JOBHUNTER OS", group: "tools", period: "Nov 2026", status: "PRIVATE TOOL",
    oneLine: "A private tool for running my own job search. It runs only on my computer.",
    linkNote: "Private tool: it holds real applications and contacts, so there is no link or screenshot.",
  },
  {
    slug: "gaurav-os", name: "Gaurav.OS", group: "tools", period: "Sep 2026 – now", status: "THIS SITE",
    oneLine: "This portfolio: React Router, prerendered pages, a 3D explore mode and Oz, a guide that answers from the site's own content.",
    href: "https://github.com/gaurav-product/portfolio",
  },
  {
    slug: "the-teardown", name: "The Teardown", group: "writing", period: "Weekly", status: "NEWSLETTER",
    oneLine: "A weekly LinkedIn newsletter. One product taken apart every week: what broke, why it broke, and what I would ship next as a PM.",
    href: "https://www.linkedin.com/newsletters/7488215816266584064/",
  },
];

/** Ideas I have written up but not built. Shown as one line at the end of the Work page. */
export const IDEAS_NOT_BUILT = [
  { name: "Interview Radar", href: "/ventures/interview-radar" },
  { name: "Repass", href: "/ventures/repass" },
];

export const FEATURED_ORDER = ["evamastu", "aaroh", "sehatbench", "careconnect"];
export const featuredProjects = FEATURED_ORDER.map((slug) => projects.find((p) => p.slug === slug)!).filter((p) => p?.featured);
