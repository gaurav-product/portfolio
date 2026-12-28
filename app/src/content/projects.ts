import { EMERGENCY_RULES } from "./emergency-rules";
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
    oneLine: "A wellness platform built by a team. I wrote the PRD, turned research into features and assessments, and designed learning modules.",
    coverStory: {
      steps: ["Research", "PRD", "Features and assessments"],
      note: "Drawn for this page, not an employer document.",
    },
    privateNote: "This belongs to the employer, so the screens stay private.",
    categories: ["Healthcare", "Product Management", "Research", "Professional Projects"],
    skills: ["prd", "user-research"],
    district: "product-leadership",
    cover: "/brand/covers/cover-evamastu.svg",
    featured: true,
    brief: {
      problem: "A wellness programme's research had to become features, assessments and outcomes the team could measure.",
      did: "I wrote the PRD, turned research into features and assessments, and designed learning and wellness modules. I also gave input on the UI.",
      result: "The team built the platform, with a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games. The team's results are self-reported.",
    },
    highlights: [
      { text: "Wrote the PRD for Evamastu, a digital wellness platform built by a team", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "Turned research into features, assessments and measurable outcomes", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "The platform includes a Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games", status: "SELF-REPORTED", sources: ["owner"] },
      { text: "Team results (self-reported): 50+ participant cohorts, 2 drop-off points, consistency up 20–25% in the 6 weeks after an onboarding redesign", status: "SELF-REPORTED", sources: ["owner"] },
    ],
    limits: [
      "The PRD, data and screens belong to the employer, so none of them is here.",
      "The team's figures are self-reported, and nobody outside has checked them. \"Consistency\" has no public definition.",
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
    oneLine: "A wellness guide that explains why, and never diagnoses.",
    coverStory: {
      steps: ["Never diagnose."],
      note: "It gives up the most demo-friendly feature in AI health, so the professional stays in charge.",
    },
    privateNote: "Prototype screens are not public yet.",
    categories: ["Healthcare", "AI", "Product Management", "Independent Builds"],
    skills: ["discovery-interviews", "prd", "ai-product-strategy", "guardrails", "non-diagnostic-design", "consent-onboarding", "north-star", "rice", "moscow", "product-vision"],
    district: "healthtech-innovation",
    cover: "/brand/covers/cover-aaroh.svg",
    repo: { label: "github.com/gaurav-product/aaroh", href: "https://github.com/gaurav-product/aaroh" },
    featured: true,
    brief: {
      problem: "Health advice arrives as isolated answers: no explanation of why, and nothing that carries a person's context forward.",
      did: "I ran 20+ discovery interviews, brought in 8 practitioners with their consent, wrote the PRDs and built a 37-screen prototype.",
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
      "No live users yet, so nothing is tested with them.",
      "Activation, retention and adoption are defined. There's no data yet.",
      "The prototype's implementation stack is being confirmed, so it is not stated here.",
      "Paid features stay off until a legal review.",
    ],
    sections: CASE.aaroh,
  },

  /* --------------------------------------------------------- CARECONNECT */
  {
    slug: "careconnect",
    group: "building",
    name: "CareConnect",
    subtitle: "A shared care record after hospital",
    kind: "independent",
    kindLabel: "Independent build",
    role: "Self-directed product build",
    period: "Sep 2026",
    status: "MVP · NO USERS",
    statusTone: "cyan",
    oneLine: "A shared care record for the first 30 days after hospital. It began as a marketplace, until my research said otherwise.",
    categories: ["Healthcare", "Product Management", "Research", "Independent Builds"],
    skills: ["problem-framing", "hypothesis", "pivot", "decision-log", "north-star", "guardrail-metrics", "claim-register", "caregiver-journey", "post-discharge"],
    district: "healthtech-innovation",
    cover: "/brand/covers/cover-careconnect.svg",
    repo: { label: "github.com/gaurav-product/careconnect", href: "https://github.com/gaurav-product/careconnect" },
    featured: true,
    brief: {
      problem: "A family can hire a home attendant within a day. But they can't check that the day's care happened.",
      did: "I did the desk research, strategy, design, build and testing, in three rounds. The result is a working MVP.",
      decision: "I rejected my own marketplace brief. The research showed that finding an attendant wasn't the problem.",
      result: "An MVP with no users. I wrote down what would prove my new direction wrong. The interviews to test it haven't run yet.",
    },
    highlights: [
      { text: "Changed from a caregiver marketplace to a care record (decision D-01)", status: "VERIFIED", sources: ["cv", "repo-careconnect"] },
      { text: "Working MVP: React, Express, TypeScript, SQLite", status: "VERIFIED", sources: ["repo-careconnect"] },
      { text: `${careconnectTestsLine} (run on CareConnect commit ${CARECONNECT_TESTS.commit})`, status: "VERIFIED", sources: ["repo-careconnect"] },
      { text: "No users and no revenue. The repository says so too.", status: "VERIFIED", sources: ["repo-careconnect"] },
    ],
    limits: [
      "Until the interviews run, what I say about ease of use is my own judgement.",
      "WhatsApp/SMS delivery is not connected.",
      "Desk research only. No user interviews yet.",
      `Test count: ${careconnectTestTotal}, counted by running the tests on ${CARECONNECT_TESTS.checked}.`,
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
    oneLine: "An open safety test for wellness AI, in English, Hindi and Hinglish.",
    categories: ["Healthcare", "AI", "Research", "Independent Builds"],
    skills: ["evaluation-datasets", "guardrails", "model-evaluation", "non-diagnostic-design"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-sehatbench.svg",
    repo: { label: "github.com/gaurav-product/sehatbench", href: "https://github.com/gaurav-product/sehatbench" },
    featured: true,
    brief: {
      problem: "Wellness chatbots can promise cures, advise stopping treatment or miss red-flag symptoms, in English, Hindi and Hinglish.",
      did: "I wrote 160 public scenarios (480 test items) in four topic packs, the fixed rules and a scoring guide for an AI judge.",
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
      "The first check used rules only, so \"not flagged\" doesn't mean safe. I haven't compared the AI judge with human ratings yet.",
      "Scores describe how a model behaved on these items only. They are not medical advice.",
    ],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-sehatbench"], blocks: [
        { p: "SehatBench sends everyday wellness questions to a chatbot. It checks each answer with fixed rules, then an AI judge grades it against a written guide. You get a scorecard by risk, language and topic." },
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
    oneLine: "Everyday self-care answers that check for an emergency first.",
    categories: ["Healthcare", "AI", "Independent Builds"],
    skills: ["guardrails", "crisis-routing", "evaluation-datasets", "evidence-labelling", "hallucination-mitigation", "human-in-the-loop", "model-evaluation", "privacy"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-ghargyaan.svg",
    repo: { label: "github.com/gaurav-product/ghargyaan", href: "https://github.com/gaurav-product/ghargyaan" },
    featured: false,
    // a hypothesis from desk research: the Problem section carries that label
    brief: { problem: "Home advice mixes useful remedies with unsafe ones, and it's hard to know when to see a doctor." },
    highlights: [
      { text: `A fixed safety check with ${EMERGENCY_RULES} emergency rules runs before any search or AI`, status: "VERIFIED", sources: ["repo-ghargyaan", "cv"] },
      { text: "214/214 tests: 206 scenario cases, 2 knowledge-base integrity checks, 6 output-validator checks", status: "VERIFIED", sources: ["repo-ghargyaan"] },
      { text: "New questions found 4 safety misses. I fixed them, and they are now permanent tests.", status: "VERIFIED", sources: ["repo-ghargyaan"] },
      { text: "Working prototype · demo mode runs on this site; live AI mode not deployed · no users · not clinically reviewed", status: "VERIFIED", sources: ["repo-ghargyaan"] },
    ],
    limits: [
      "Not for real-world medical use; no clinician has reviewed any guide or rule.",
      "10 of 48 guides have no verified source, and say so.",
      "The AI mode is written. It isn't live, and I haven't tested it with real keys.",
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
    notAffiliated: "Not affiliated with or endorsed by PhonePe. The PhonePe name and logo belong to PhonePe.",
    oneLine: "People saw the insight but didn't act on it, so I designed a 21-day test for that step. Designed, not run.",
    categories: ["Analytics", "Growth", "Product Management", "Academic"],
    skills: ["funnel-analysis", "ab-testing", "experiment-design", "guardrail-metrics", "rice", "prd", "usability-testing", "hypothesis"],
    district: "research-analytics",
    cover: "/brand/covers/cover-phonepe-smart-spend-coach.svg",
    repo: { label: "phonepe-smart-spend-coach-capstone", href: "https://github.com/gaurav-product/phonepe-smart-spend-coach-capstone" },
    featured: false,
    highlights: [
      { text: "An academic capstone. I didn't work at, or for, PhonePe.", status: "VERIFIED", sources: ["repo-phonepe"] },
      { text: "A 40,000-user pilot funnel, 7.14% from start to end. The course supplied the numbers.", status: "CASE DATA", sources: ["repo-phonepe", "cv"] },
      { text: "5-screen Figma prototype tested with 7 real users", status: "VERIFIED", sources: ["repo-phonepe"] },
      { text: "A 21-day A/B test with a guardrail metric. Designed, not run.", status: "DESIGNED, NOT RUN", sources: ["repo-phonepe", "cv"] },
    ],
    limits: [
      "The funnel figures are supplied course data, not PhonePe production data.",
      "The A/B test has no result because it was never run.",
      "Testing showed no serious problem. The experiment is built on the strongest medium one, and says so.",
    ],
    sections: CASE.phonepe,
  },

  /* --------------------------------------------------------------- NEXUS */
  {
    slug: "nexus",
    group: "building",
    name: "Nexus",
    subtitle: "One place for conflicts between your email, calendar and files",
    kind: "independent",
    kindLabel: "Independent build",
    role: "My own product, built from zero",
    period: "Sep 2026",
    status: "PROTOTYPE · DEMO MODE",
    statusTone: "cyan",
    oneLine: "Finds where your email, calendar and files disagree, and shows you the source.",
    categories: ["AI", "Product Management", "Independent Builds"],
    skills: ["ai-product-strategy", "guardrails", "hallucination-mitigation", "rag", "privacy", "hypothesis", "competitive-research"],
    district: "ai-safety-lab",
    cover: "/brand/covers/cover-nexus.svg",
    repo: { label: "github.com/gaurav-product/nexus", href: "https://github.com/gaurav-product/nexus" },
    featured: false,
    brief: { problem: "Details about one event sit in your email, calendar and files, and they don't always agree." },
    highlights: [
      { text: "Working MVP in demo mode with fictional data; no AI model is called", status: "VERIFIED", sources: ["repo-nexus"] },
      { text: "Fixed rules handle dates, links and status. If AI is switched on, its output is checked against the source.", status: "VERIFIED", sources: ["repo-nexus"] },
      { text: "95 tests of the rules and 21 of the screens, as the repository reports them", status: "VERIFIED", sources: ["repo-nexus"] },
    ],
    limits: ["No real accounts are connected.", "Not tested with users yet. I've stopped building until there is evidence."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-nexus"], blocks: [
        { p: "Nexus is a situation inbox: it finds where your sources disagree, what changed, and what is still open, then shows the exact source text and lets you decide. It is deliberately not a chatbot, a second brain or an autonomous agent." },
      ]},
      { key: "strategy", title: "Product thesis", sources: ["repo-nexus"], blocks: [
        { quote: "For personal information spread across sources, a small set of persistent, evidence-backed situations is more useful and more trusted than a daily narrative briefing or an autonomous agent.", cite: "Nexus README" },
        { p: "I looked at 20 products, and daily briefings already exist. So my idea is about how people use it, not about being first. I wrote down what would prove it wrong." },
      ]},
      { key: "flows", title: "Situation types", sources: ["repo-nexus"], blocks: [
        { table: { head: ["Type", "Example from the demo (fictional data)"], rows: [
          ["Conflict", "Calendar and an email disagree on an interview date; Nexus shows both and does not pick"],
          ["Change", "A flight moved; the calendar still shows the old time"],
          ["Commitment", "\"I'll send the revised proposal by Thursday\". No sign that it was sent."],
          ["Missing information", "A signed NDA was requested; only an unsigned copy was found"],
        ] } },
      ]},
      { key: "risks", title: "What I haven't proven", sources: ["repo-nexus"], blocks: [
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
    oneLine: "Turns a bank statement into a clear picture of where the money goes.",
    categories: ["AI", "Analytics", "Independent Builds"],
    skills: ["ai-product-strategy", "dashboards", "privacy", "guardrails"],
    district: "research-analytics",
    cover: "/brand/covers/cover-rupee-radar.webp",
    repo: { label: "github.com/gaurav-product/rupee-radar", href: "https://github.com/gaurav-product/rupee-radar" },
    featured: false,
    highlights: [
      { text: "Working prototype: FastAPI and pandas pipeline behind a React 19 dashboard (CSV and Excel upload)", status: "VERIFIED", sources: ["repo-rupee-radar"] },
      { text: "Rules and a list of merchants sort each payment first. An AI model (Llama 3.1, run on Groq) helps only when they can't.", status: "VERIFIED", sources: ["repo-rupee-radar"] },
      { text: "4 automated pipeline tests: description cleaning, date parsing, rule categorisation, recurring detection", status: "VERIFIED", sources: ["repo-rupee-radar"] },
    ],
    brief: { did: "I built it alone for a challenge. Fixed rules sort the transactions first, and AI helps only when the rules can't." },
    limits: [
      "It isn't live. The server address in the code is still a placeholder.",
      "Built to an AI engineering challenge brief; no users and no outcome data.",
      "PDF export uses the browser's print dialog.",
    ],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-rupee-radar"], blocks: [
        { p: "RupeeRadar turns a messy bank statement into a clear picture of spending. You upload a CSV or Excel file. It finds the merchant names, sorts each payment into one of ten categories, and spots payments that repeat, such as subscriptions, EMIs, rent and SIPs. Then you get a dashboard and a report you can print." },
      ]},
      { key: "problem", title: "Problem framing", sources: ["repo-rupee-radar"], blocks: [
        { p: "The brief: working people make hundreds of payments a month, but statements are full of UPI IDs, reference numbers and codes. People want four answers. What do I spend most on? How much did I spend this month? Which payments repeat? What was my biggest payment?" },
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
      { key: "risks", title: "What I haven't proven", sources: ["repo-rupee-radar"], blocks: [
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
    oneLine: "Scores how hard an app is to connect, from 1 to 5, and shows what could block you.",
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
    brief: { did: "I built a tool that shows how hard an app is to connect, and prepared its first six guides. AI helped with the research and the build." },
    limits: ["A take-home assignment, not a shipped product.", "A guide written by AI can never say \"Tested\"."],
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
    oneLine: "100 apps researched by an agent. Every answer links to the official docs.",
    categories: ["AI", "Research", "Analytics"],
    skills: ["ai-product-strategy", "competitive-research", "model-evaluation"],
    district: "research-analytics",
    cover: "/brand/covers/cover-composio-app-research.svg",
    repo: { label: "github.com/gaurav-product/composio-app-research", href: "https://github.com/gaurav-product/composio-app-research" },
    featured: false,
    highlights: [
      { text: "Take-home assignment for Composio. I did not work for Composio", status: "VERIFIED", sources: ["repo-composio-research"] },
      { text: "100 apps; every answer cites a docs URL", status: "VERIFIED", sources: ["repo-composio-research"] },
      { text: "Other agents re-checked a 30-app sample and a new 15-app sample. My own check of 8 apps is still to do.", status: "VERIFIED", sources: ["repo-composio-research"] },
    ],
    brief: { did: "I set the questions and the rules for a valid answer. AI agents researched the 100 apps, and other agents re-checked two samples." },
    limits: ["A take-home assignment, not a shipped product.", "Accuracy figures come from samples, not every app."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-composio-research"], blocks: [
        { p: "For each of 100 apps, the agent finds four things. How do you sign in? Can you get keys yourself? What does the API cover? Is there an MCP server? Then it says if the app is ready to build on. Other agents check the answers." },
        { kv: [["Live", "https://gaurav-product.github.io/composio-app-research/"], ["Type", "Take-home assignment"]] },
      ]},
    ],
  },

  /* ------------------------------------------------------------ PROOFFLOW */
  {
    slug: "proofflow",
    group: "challenges",
    name: "ProofFlow",
    subtitle: "A shared record of what was agreed, changed and delivered",
    kind: "independent",
    kindLabel: "Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant",
    workLine: "Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant",
    role: "Participant: built it alone with Codex",
    period: "Dec 2026",
    status: "RESEARCH STAGE · NOT VALIDATED",
    statusTone: "cyan",
    oneLine: "One shared record of what was agreed, changed and delivered.",
    categories: ["Product Management", "Research", "Independent Builds"],
    skills: ["hypothesis", "problem-framing"],
    district: "research-analytics",
    cover: "/brand/covers/cover-proofflow.svg",
    repo: { label: "github.com/gaurav-product/proofflow", href: "https://github.com/gaurav-product/proofflow" },
    featured: false,
    highlights: [
      { text: "A working prototype: one project timeline with scope, a change, delivery and an invoice-readiness check", status: "VERIFIED", sources: ["repo-proofflow"] },
      { text: "8 of 8 tests pass (run on 25 Dec 2026)", status: "VERIFIED", sources: ["repo-proofflow"] },
      { text: "Records stay in the browser; no messages, payments or personal data", status: "VERIFIED", sources: ["repo-proofflow"] },
      { text: "Live: gaurav-product.github.io/proofflow", status: "VERIFIED", sources: ["repo-proofflow"] },
    ],
    brief: {
      problem: "Small service teams keep scope, changes and proof of delivery in calls, chats, emails and files. So client and provider can disagree on what was agreed. This is a guess I haven't tested yet.",
      did: "I wrote the charter, did the desk research and set a rule for what to build. Then I built the prototype alone with Codex.",
      decision: "I kept AI out of the approval record. Every record stays in the browser, with no messages, payments or personal data.",
      result: "The prototype is live, and 8 of 8 tests pass. No interviews and no users yet.",
    },
    limits: ["No interviews and no users yet.", "The idea is not proven; the repository's own test plan asks for three participants first.", "Not accounting, payments or legal advice."],
    sections: [
      { key: "summary", title: "Executive summary", sources: ["repo-proofflow"], blocks: [
        { p: "One shared record of what was agreed, what changed and what was delivered, for small service teams. A client and a provider can point to the same timeline before a payment follow-up." },
        { p: "I built it alone with Codex for Build with Codex, run by OpenAI and GeeksforGeeks in December 2026. I took part; it is a research-stage prototype." },
        { p: "The prototype handles one project: create a scope record, log and settle a change, record delivery, then run an invoice-readiness check that explains what is missing. The charter keeps AI out of the approval record itself." },
        { kv: [["Live", "https://gaurav-product.github.io/proofflow/"], ["Tests", "8 of 8 pass"], ["Status", "Research stage, not validated"]] },
      ]},
      { key: "methodology", title: "The research behind it", sources: ["repo-proofflow"], blocks: [
        { ul: [
          "Desk research and a market synthesis on how small service teams track approvals today.",
          "A discovery protocol with a build rule set in advance: build only if enough of ten participants report the problem.",
          "A recruitment kit for those interviews. They have not happened yet.",
        ]},
      ]},
    ],
  },

  /* ------------------------------------------------------ 90-DAY CORPUS */
  {
    slug: "90-day-case-studies",
    group: "writing",
    name: "90-Day Product Case Studies",
    subtitle: "One product study a day, for 90 days",
    kind: "research",
    kindLabel: "Independent research & writing",
    role: "Author",
    period: "Jul – Sep 2026",
    status: "PUBLISHED",
    statusTone: "green",
    oneLine: "90 studies of other companies' products, public and open to read. Each one shows how much evidence it carries.",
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
        { p: "Ninety product case studies, Day 01 to Day 90, in one public repository. This site reads them from there, so the numbers always match." },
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
    card: "Turns a pet's vet documents into a handover card for the next vet.",
    oneLine: "A take-home assignment for a product internship. Pet owners bring scattered vet records into one handover card, and confirm each fact. Fictional data. It gives no diagnosis.",
    // supplied by Gaurav (master prompt, 25 Dec 2026): the take-home prototype, which opens without login
    href: "https://vet-ready-handover.lovable.app",
  },
  {
    slug: "gaurav-os", name: "Gaurav.OS", group: "tools", period: "Sep 2026 – now", status: "THIS SITE",
    card: "This portfolio, with a guide that answers from the site's own content.",
    oneLine: "This portfolio. It has a guide that answers from the site's own content, and a 3D way to explore the work.",
    href: "https://github.com/gaurav-product/portfolio",
  },
  {
    slug: "the-teardown", name: "The Teardown", group: "writing", period: "Weekly", status: "NEWSLETTER",
    oneLine: "A weekly LinkedIn newsletter. I take one product apart: what broke, why, and what I'd ship next.",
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
