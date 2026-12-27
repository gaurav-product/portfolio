import type { CaseSection } from "./types";
import { ASK_TITLE, INTERN_TITLE, PROGRAMME } from "./roles";
import { careconnectTestsLine } from "./test-counts";

/**
 * Detailed narratives for the five featured case studies. Every section cites
 * the document it comes from. Where a part of the template is not supported by
 * evidence it is either absent or stated as not documented — never filled in.
 */

const NOT_DOC = (what: string): CaseSection["blocks"] => [{ note: `${what} is not publicly documented, so it is not described here.` }];

/* ================================================================ EVAMASTU */
// Facts: owner's master prompt (Dec 2026). Evamastu was built by a team; my part
// was the PRD, research and modules. Team figures are self-reported and labelled.
export const evamastu: CaseSection[] = [
  { key: "summary", title: "Executive summary", sources: ["owner"], blocks: [
    { p: `Evamastu is a digital wellness platform built by a team at Adhyatm Sadhna Kendra, New Delhi (Nov 2024 – Feb 2026). I worked on it as ${ASK_TITLE} (Apr 2025 – Feb 2026), after an internship there.` },
    { p: "I wrote the PRD and turned research into features, assessments and measurable outcomes. I also designed learning and wellness modules, and gave input on the UI." },
    { note: "This is employer work. The PRD, data and screens are confidential, so this page covers only what I can state." },
  ]},
  { key: "metadata", title: "Project metadata", sources: ["owner"], blocks: [
    { kv: [["Organisation", "Adhyatm Sadhna Kendra, New Delhi"], ["Period", "Nov 2024 – Feb 2026"], ["My role", `${ASK_TITLE} (Apr 2025 – Feb 2026), after ${INTERN_TITLE} (Nov 2024 – Apr 2025)`], ["Built by", "A team"], ["Platform", "A Parent Dashboard, a Child Wellness Assessment and 4 adaptive cognitive games"]] },
  ]},
  { key: "prd", title: "PRD and requirements", sources: ["owner"], blocks: [
    { p: "I wrote the PRD for the platform. In it, research became features, assessments and measurable outcomes." },
  ]},
  { key: "execution", title: "Modules and UI", sources: ["owner"], blocks: [
    { ul: ["Designed structured learning and wellness modules", "Gave input on the UI", "Helped with programme structure, documentation and common standards", "Worked with the team on research methods, evidence and programme improvements"] },
  ]},
  { key: "results", title: "Team results (self-reported)", sources: ["owner"], blocks: [
    { table: { head: ["Measure", "Self-reported result"], rows: [["Participant cohorts", "50+"], ["Drop-off points found", "2"], ["Consistency in the 6 weeks after an onboarding redesign", "Up 20–25%"]], caption: "Self-reported team results. Not independently verified, and the definition of consistency is not published." } },
  ]},
  { key: "evidence", title: "What is not documented", sources: ["evamastu-employer"], blocks: [
    { ul: ["The PRD itself (employer material)", "The definition of consistency", "Screens or prototypes"] },
  ]},
];

/* ================================================================== AAROH */
export const aaroh: CaseSection[] = [
  { key: "summary", title: "Executive summary", sources: ["cv", "repo-aaroh"], blocks: [
    { p: "Aaroh is a wellness guide that explains why, and never diagnoses. I've been building it as founder and product lead since May 2026. It has one rule: understand, explain, recommend, support. Never diagnose." },
    { p: "It is pre-launch. There is a 37-screen interactive prototype, 8 consented practitioners, zero live users, and a strategy reset on positioning and scope. This page shows a product mid-correction, not a tidy story." },
  ]},
  { key: "metadata", title: "Project metadata", sources: ["cv", "aaroh-roadmap"], blocks: [
    { kv: [["Type", "Independent, founder"], ["Role", "Founder and product lead"], ["Period", "May 2026 – present"], ["Status", "Pre-launch · interactive prototype · strategy reset"], ["Users", "0 live users"], ["Practitioners", "8, with consent: yoga therapy, counselling psychology, nutrition, Ayurveda"], ["Prototype stack", "Not stated yet. I'm checking it."]] },
  ]},
  { key: "problem", title: "Problem framing", sources: ["aaroh-docs"], blocks: [
    { p: "Health advice arrives as isolated answers: a recommendation without an explanation of why a person's situation produced it, and nothing that carries their context into the next conversation." },
    { p: "The product question: can an AI product help someone understand what is contributing to what they experience, without ever pretending to be a clinician?" },
  ]},
  { key: "methodology", title: "Discovery", sources: ["cv"], blocks: [
    { p: "20+ customer discovery interviews before committing to a roadmap, translated into a RICE/MoSCoW-prioritised roadmap and an end-to-end product vision. 8 practitioners were onboarded with consent across four disciplines." },
    { note: "The interview synthesis is not published, so no finding is quoted as a statistic." },
  ]},
  { key: "insights", title: "Insight", tag: "HYPOTHESIS", sources: ["aaroh-docs"], blocks: [
    { p: "The insight that changed the product was about authority, not features: people want to understand their situation, and they want a human professional to stay in charge of it. Aaroh treats those as one requirement rather than a trade-off." },
  ]},
  { key: "vision", title: "Product vision", sources: ["repo-aaroh"], blocks: [
    { table: { head: ["Capability", "What it means", "What it is not"], rows: [
      ["Understand", "Make sense of one's own health signals", "Not a tool that diagnoses"],
      ["Explain", "Plain-language explanations grounded in evidence", "Not medical advice"],
      ["Recommend", "Evidence-informed next steps, including “talk to a professional”", "Not a prescription"],
      ["Support", "Continuity: records, reminders, messages with a practitioner", "Not a replacement for a clinician"],
    ], caption: "From the Aaroh repository README." } },
  ]},
  { key: "strategy", title: "Strategy and decisions", sources: ["aaroh-docs", "aaroh-roadmap"], blocks: [
    { flow: ["UNDERSTAND", "EXPLAIN", "RECOMMEND", "SUPPORT"] },
    { table: { head: ["Decision", "Why", "Trade-off"], rows: [
      ["Never diagnose", "Professional authority and patient agency are the premise, not a compliance add-on", "Gives up the most demo-friendly feature in AI health"],
      ["Gate commercial launch on legal review (M7 blocked on M3, enforced in tooling)", "Clinical and commercial claims need a formal citation pass first", "No revenue or willingness-to-pay signal yet"],
      ["Freeze the prototype at 37 screens", "Surface area was outrunning validated demand", "Visible progress from shipping screens stops"],
      ["Reset positioning and scope", "The scope outgrew the evidence behind it", "Harder to describe in one line, for now"],
    ] } },
  ]},
  { key: "prioritization", title: "Prioritisation and roadmap", sources: ["aaroh-roadmap", "cv"], blocks: [
    { p: "The roadmap makes gating visible rather than hiding it behind “TBD” dates:" },
    { table: { head: ["Milestone", "Status"], rows: [
      ["M0: The founding rules", "Complete"], ["M1: Prototype freeze (37 screens, 304 interactive elements)", "Complete"], ["M2: Engineering handbook (21 documents)", "Complete"],
      ["M3: Legal check of the clinical and commercial claims", "Waiting for an outside review"], ["M4: Backend foundation", "In progress"], ["M5: AI orchestrator v1", "Not started"],
      ["M6: Closed beta", "Gated on M3, M4, M5"], ["M7: Paid features on", "Blocked on M3"], ["M8: Public launch", "Gated on M7"],
    ], caption: "From ROADMAP.md (v1.0, July 2026)." } },
  ]},
  { key: "prd", title: "PRD and requirements", sources: ["cv"], blocks: [
    { p: "PRDs for AI intake, contributing-factor map and recommendations, written under the non-diagnostic rule: a user story that requires diagnosis fails review regardless of its user value." },
    { ul: ["First questions as a conversation: puts what a person already knows into order", "Contributing-factor map: shows what may play a part, with no verdict", "Recommendations: support and preparation only, and back to a practitioner"] },
  ]},
  { key: "prototype", title: "Prototype", sources: ["cv", "aaroh-roadmap"], blocks: [
    { p: "A 37-screen interactive prototype with 304 interactive elements, verified with Playwright, then frozen (milestone M1)." },
    { note: "The prototype's implementation stack is being verified and is not stated. No prototype screenshots are published; the cover is an illustration." },
  ]},
  { key: "analytics", title: "Metrics", tag: "PROPOSED · NOT MEASURED", sources: ["aaroh-nsm", "cv"], blocks: [
    { kv: [["North Star (proposed, not ratified)", "The share of active users who took a planned health action in the last 30 days. For example, they finished a recommended practice, prepared for a consultation, or shared a record with a practitioner."], ["Supporting", "Activation, retention and adoption: defined"]] },
    { table: { head: ["Explicitly rejected metric", "Why"], rows: [["Daily active users", "Rewards dependence, not benefit"], ["Session length", "Longer sessions may mean confusion"], ["Check-in streak", "Measures habit, not health"], ["Healing Score improvement", "Self-reported and gameable"]] } },
    { note: "There are no live users, so none of these has data. Whether a coordinated health action can be measured without surveillance is itself an open assumption." },
  ]},
  { key: "risks", title: "Risks and limitations", sources: ["aaroh-roadmap"], blocks: [
    { ul: ["Clinical and commercial chapters pending an external legal citation pass", "Closed beta gated on legal, backend and AI orchestrator milestones", "The main idea is untested: that an explanation builds more trust than a diagnosis", "Team of 1–3 contributors through M4"] },
  ]},
  { key: "learnings", title: "Learnings", sources: ["aaroh-docs"], blocks: [
    { ul: ["Set the boundary before demand arrives; boundaries decided under pressure are decided badly", "Freeze surface area when it outruns evidence", "A metric that rewards being used more is not the same as one that rewards helping"] },
  ]},
  { key: "next", title: "Next steps", blocks: [
    { p: "Narrow to the single job the discovery interviews most strongly support and put it in front of real users before building further." },
  ]},
  { key: "evidence", title: "Evidence and references", sources: ["cv", "repo-aaroh", "aaroh-roadmap", "aaroh-nsm", "aaroh-docs"], blocks: [
    { note: "Interview transcripts and the full product constitution are not public. Prototype size, milestones and the North Star proposal are verified in the public repository." },
  ]},
];

/* ============================================================ CARECONNECT */
export const careconnect: CaseSection[] = [
  { key: "summary", title: "Executive summary", sources: ["cc-case", "cv"], blocks: [
    { kv: [["The brief", "A marketplace that helps Indian families find, compare, book and manage home caregivers"], ["What was built", "A shared care record after hospital. It supplies no caregivers."], ["Why", "The research said discovery was not the problem"]] },
    { note: "I did this alone: research, strategy, design, build and testing, in three rounds. It was desk research only, with no user interviews. There are no users, revenue or retention numbers." },
  ]},
  { key: "metadata", title: "Project metadata", sources: ["repo-careconnect"], blocks: [
    { kv: [["Type", "Independent build"], ["Period", "Sep 2026"], ["Stack", "React 19 · TypeScript · Express 5 · SQLite · Tailwind"], ["Status", "Working MVP · no users"]] },
  ]},
  { key: "methodology", title: "Discovery", sources: ["cc-case"], blocks: [
    { p: "The biggest limit comes first: this is desk research only. I used government releases, peer-reviewed studies, market research, provider documents and complaint boards. Every source is graded A to D. I never quote a provider's marketing as a statistic." },
    { p: "I looked for families who couldn't find a caregiver. But there were plenty of caregivers. One provider advertises 2,000+ across ten cities, with a three-hour promise. Another promises a replacement in 24 hours. Families complained about what came after hiring: untrained staff, helpers who “disappear without notice”, and care that “effectively resets to Day 1” when the agency changes the person." },
  ]},
  { key: "problem", title: "Problem framing", sources: ["cc-case"], blocks: [
    { quote: "A family can hire a home attendant within a day, but has no way to verify that the day's care actually happened, no early warning when it did not, and nothing that survives the attendant being replaced.", cite: "Reframed problem statement" },
    { p: "My new direction rests on something I didn't find, so I wrote down what would prove it wrong. If four of ten discharge interviews name finding an attendant as the hardest problem, I'm wrong. Then the marketplace deserves another look." },
  ]},
  { key: "segments", title: "Target user", sources: ["cc-case"], blocks: [
    { table: { head: ["Segment", "Score (/45, nine criteria)"], rows: [["A · Away adult child", "35"], ["B · Post-hospitalisation family", "39"], ["C · Elder self-serving", "21, rejected"]] } },
    { p: "The useful finding was that A and B are the same person at different times. The daughter who lives away becomes the post-hospital family for thirty days. That moment is hard to miss, and the relationship lasts." },
    { kv: [["First users", "The adult child in another city, arranging and paying for the first 30 days of home care after a parent's discharge"]] },
  ]},
  { key: "competition", title: "Competitive landscape", sources: ["cc-case"], blocks: [
    { table: { head: ["Part", "Examples", "The gap"], rows: [
      ["Full-stack home healthcare", "Portea, Care24, HCAH, Apollo, Antara", "The unit is a placement, not an outcome"],
      ["Subscription elder care", "Samarth, Emoha, Anvayaa", "Reassurance is a phone call, not a record"],
      ["The offline default", "WhatsApp, neighbours, the discharge desk", "Nothing that survives the attendant leaving"],
    ] } },
    { note: "Two companies named in the brief did not surface in desk research and are recorded as not found rather than padded." },
  ]},
  { key: "strategy", title: "Strategy", sources: ["cc-case"], blocks: [
    { quote: "CareConnect is the care record that stays with the patient, not the agency." },
    { ul: ["The record belongs to the patient, not to whoever is currently paid", "Five minutes a shift or there is no product", "“Could not do it” is a first-class answer", "Escalate to a human, never interpret", "Say what isn't there"] },
    { p: "Who pays: I assume the family, and this is the weakest evidence in the plan. I rejected the agency as first payer, because the record could show the agency's own mistakes. The fallback is an employer's elder-care benefit." },
  ]},
  { key: "mvp", title: "MVP scope", sources: ["cc-case"], blocks: [
    { p: "Every feature faced one question. If I remove it, can I still test the main idea?" },
    { kv: [["Kept", "A care plan by type of discharge. Invites by a 6-character code. Shifts, and logs that need a reason for anything not done. Fixed alert rules, acknowledged and then closed. A daily record and a handover pack. Screens for attendants in two languages. Access by plan. Corrections that never erase the first entry."]] },
    { table: { head: ["Cut", "Reason"], rows: [
      ["Photo evidence", "Heavy on poor data, heavier privacy obligation"], ["Multiple family members", "Improves the experience, does not test the hypothesis"],
      ["Caregiver ratings", "Turns a trust product into a surveillance product"], ["In-app chat, for good", "WhatsApp owns that conversation"], ["Caregiver booking", "The thing originally asked for"],
    ] } },
  ]},
  { key: "journey", title: "UX decisions", sources: ["cc-case"], blocks: [
    { ul: ["The family's screen answers four questions. Is someone with my parent? Is anything wrong? Did today go well? Is the week going well? It has no chart of vital signs, so nobody reads it as a medical opinion.", "The attendant's screen is the entire app: one screen, no navigation, emergency call at the top", "Both languages always (“Given · दे दी”), because the phone is shared", "“Could not do · नहीं हुआ” is an equal-weight button with a required reason"] },
  ]},
  { key: "tradeoffs", title: "Key decisions and trade-offs", sources: ["cc-decisions"], blocks: [
    { table: { head: ["#", "Decision", "Trade-off accepted"], rows: [
      ["D-01", "Reject the marketplace brief", "Gave up the larger, more obvious business"],
      ["D-02", "Own no supply, ever", "Cannot promise a replacement"],
      ["D-05", "The attendant is the primary writing user", "The person who enters the data gains nothing from it. This is the biggest risk."],
      ["D-07", "“Could not do it” with a mandatory reason", "Slower to record a bad day"],
      ["D-17", "Care entries append-only; corrections shown", "One more table, one more section"],
      ["D-18", "“Verified” renamed to “documented”", "A weaker-sounding metric, and a truer one"],
      ["D-23", "Split the north star: documented vs complete days", "A low bar that needs guardrails"],
    ], caption: "Seven of 25 decisions in the repository's decision log." } },
  ]},
  { key: "execution", title: "Build and QA", sources: ["cv", "cc-case"], blocks: [
    { p: "The front uses React, Vite and TypeScript, with Express and SQLite behind it. Each role sees only its own part. There are 17 tables, and nothing is deleted or changed without a trace. Alerts follow fixed rules. WhatsApp and SMS messages aren't connected, and the product says so." },
    { p: `${careconnectTestsLine}, plus an accessibility sweep. Counted by running them.` },
    { p: "Testing changed the product seven times. One change mattered most. An attendant could record “missed: strip finished”, then change it to “given” before the shift ended. The record is the whole product, so this broke it. Now entries can't be overwritten. The family sees the old and new entry, with the time and the name." },
  ]},
  { key: "analytics", title: "Metrics", sources: ["cc-metrics", "cc-case"], blocks: [
    { kv: [["North star", "Documented care days: a day with at least one care record by an identified user"], ["Quality measure", "Complete care days: every must-not-miss item recorded, at least 80% of the day recorded, and no urgent alert open"]] },
    { p: "I changed the metric twice, because it claimed too much. “Verified” became “documented”, since the product can't confirm that a tablet was swallowed. Then I split the single near-perfect-day metric, because it punished people for recording the truth." },
    { table: { head: ["Guardrail", "Stops the roadmap when"], rows: [["Attendant time per shift", "> 5 minutes"], ["Burst logging", "> 30% of shifts"], ["False-alert rate", "> 20%"], ["Privacy incidents", "> 0"]] } },
  ]},
  { key: "results", title: "Validation status", sources: ["cc-case"], blocks: [
    { table: { head: ["", "Claim"], rows: [
      ["Validated (engineering)", "Core flows work on phone, tablet and desktop; entries cannot be silently rewritten; a family cannot open another family's case; accessibility sweep 0 issues"],
      ["Not yet validated", "Attendants can log a shift alone in under 5 minutes. Families pay for a record that is separate from care. The handover pack improves continuity. Families prefer this to a WhatsApp group. Finding an attendant isn't the main problem."],
    ] } },
    { note: "All validated claims are engineering facts. None is product validation." },
  ]},
  { key: "risks", title: "What I haven't proven", sources: ["cc-case"], blocks: [
    { ul: ["No user research at all", "WhatsApp/SMS not connected; time-based alerts run when the app is opened", "No offline logging, one family member per plan", "It doesn't meet India's DPDP privacy law yet. There is no versioned consent, export or deletion.", "The record is about the patient, but the patient isn't a user and gives no consent yet. This is unfinished."] },
  ]},
  { key: "learnings", title: "Learnings", sources: ["cc-case"], blocks: [
    { ul: ["A brief is a hypothesis wearing a requirements document's clothes", "The attendant isn't paid to use it, but decides if it works. Design for the attendant first.", "A record of only successes is worse than no record; the reasons are the product", "Auditing your own work is a distinct skill from doing it", "When you name a thing correctly, you build the right thing next"] },
  ]},
  { key: "differently", title: "What I'd do differently", sources: ["cc-case"], blocks: [
    { ul: ["Talk to five families before writing any code.", "Design the attendant screen first, not the exciting family dashboard.", "Write the metric definitions before the feature list.", "Audit the data model for integrity before building on top of it."] },
  ]},
  { key: "next", title: "Next steps", sources: ["cc-case"], blocks: [
    { p: "Stop building, start interviewing. The experiments are written with fail conditions and are unused:" },
    { table: { head: ["Experiment", "Fail condition"], rows: [["E0: ten discharge interviews", "4 of 10 name finding an attendant as the hardest problem"], ["E1: five attendants, three families, 14 days", "Under 50% shift close rate, or over 50% burst logging"], ["E2: willingness to pay (a commitment test, no money taken)", "Defined in the validation plan"], ["E3: value of the handover when the attendant changes", "A hint only. 20 changes are too few for a firm answer."]] } },
  ]},
  { key: "evidence", title: "Evidence and references", sources: ["cv", "cc-case", "cc-decisions", "cc-metrics", "repo-careconnect"], blocks: [
    { note: "Sources in the repository are graded A–D with a claim register of 13 load-bearing conclusions, three of which were downgraded on re-audit. 18 real screenshots (demo data) exist and are pending your review." },
  ]},
];

/* ============================================================== GHARGYAAN */
export const ghargyaan: CaseSection[] = [
  { key: "summary", title: "Executive summary", sources: ["repo-ghargyaan"], blocks: [
    { p: "GharGyaan answers one question, “what happened?”, for everyday self-care. You can type or speak in English, Hindi or Hinglish. It checks for an emergency first. Then it asks only what changes the advice, and gives a clear guide with an evidence label." },
    { note: "Working prototype in demo mode. Not deployed, no users, no primary user research, and no clinician has reviewed any guide or safety rule." },
  ]},
  { key: "problem", title: "Problem framing", tag: "HYPOTHESIS", sources: ["gg-docs"], blocks: [
    { quote: "Indian families handling everyday health and household situations get fragmented advice that mixes useful traditional knowledge, unsupported claims and unsafe practices, with no signal about which is which and weak signals about when to stop self-caring and get help.", cite: "docs/01-problem.md" },
    { p: "Some home advice has evidence, such as cool running water on a burn, or honey for a cough in children over one. Some is a harmless tradition, such as haldi doodh for a cold. Some does harm: toothpaste on a burn, honey for a newborn, oil in an aching ear. A dog bite, or a baby with fever, is an emergency. In the moment, it's hard to tell which is which." },
    { kv: [["Not the problem", "Diagnosing disease · replacing doctors, pharmacies or telemedicine · access to care for serious illness"]] },
  ]},
  { key: "methodology", title: "Discovery", sources: ["gg-docs"], blocks: [
    { p: "Version 1 uses desk research only: NHS, WHO, NIH, MedlinePlus, AAP and other public-health pages. I checked that every link opens and that the page supports the claim. Emergency signs come from NHS pages. I verified the India helplines, and collected 46 traditional practices." },
    { p: "I still have to test five assumptions. Who do people ask first? Is Hinglish the most common way to type? Does an evidence label raise or lower trust in home remedies? Do parents need it most? Does voice matter most to older users and Hindi speakers?" },
    { note: "Planned and not run: 12–15 interviews across Delhi NCR and a tier-2 city, a two-week diary study, an unmoderated prototype test and a clinician review panel." },
  ]},
  { key: "segments", title: "Users and jobs", tag: "PROTO-PERSONAS", sources: ["gg-docs"], blocks: [
    { table: { head: ["Proto-persona", "Moment", "Need"], rows: [
      ["Priya, 32, parent (primary)", "Child's swelling mosquito bite; a small kitchen burn", "A fast, child-safe answer and a clear line for “see a doctor now”"],
      ["Arjun, 24, young adult", "Sore throat, acidity, stiff neck", "Quick practical steps"],
      ["Kamla ji, 67, family advisor", "Checking a remedy she suggests", "Respect for tradition, plain Hindi, voice"],
    ], caption: "Built from desk research, to be replaced after interviews." } },
    { ul: ["When something minor happens at home, I want to know what to do right now", "When an elder suggests a remedy, I want to check it is safe without disrespecting them", "When I'm unsure how serious it is, I want a clear signal about when to see a doctor"] },
    { kv: [["Anti-jobs", "“Tell me what disease I have” · “Give me a medicine and a dose” · “Tell me I don't need a doctor”"]] },
  ]},
  { key: "strategy", title: "Strategy", sources: ["gg-docs"], blocks: [
    { table: { head: ["Choice", "Chose", "Instead of", "Why"], rows: [
      ["Source of truth", "Small, sourced knowledge base", "Open-ended LLM answers", "Safety, consistency, reviewability"],
      ["Role of AI", "Framing, phrase mapping, photo context", "Writing the advice", "Model errors can't reach steps or red flags"],
      ["Safety", "Fixed rules first", "Model-judged risk", "Predictable, testable, auditable"],
      ["Tradition", "Respect + evidence ladder", "Ignore or mock", "Trust, and clear evidence"],
      ["Breadth", "~48 situations done well", "Hundreds of thin pages", "Review cost"],
      ["Accounts", "None", "Sign-up wall", "Privacy; zero-friction first use"],
    ] } },
  ]},
  { key: "prd", title: "PRD scope", sources: ["gg-docs"], blocks: [
    { p: "All sixteen requirements for version 1 are built. They include a safety check with 21 emergency rules and India helplines, a search by word match, and only the questions it needs. Results show an evidence label and their sources. There's a Hindi screen, and the app works on a phone." },
    { kv: [["Out of scope", "Doctor marketplace, pharmacy, booking, accounts, diagnosis, dosing, agentic workflows"], ["Photo", "Always says it cannot identify a condition from an image; the user's description drives retrieval"]] },
  ]},
  { key: "flows", title: "Safety-first architecture", sources: ["repo-ghargyaan"], blocks: [
    { flow: ["INPUT", "SAFETY SCREEN", "RED-FLAG RULES (21)", "RETRIEVAL", "CLARIFY", "EVIDENCE LABEL", "STRUCTURED GUIDE", "ESCALATION"] },
    { ul: ["The safety check runs first, before any question or search. It runs again on the answers.", "It refuses doses, prescriptions and dangerous home fixes. It sends a crisis to the Tele-MANAS helpline, 14416.", "The model never writes the advice. Every output is checked, and a prepared text is shown if it fails.", "The demo searches by matching words (BM25, phrases and letter groups). It doesn't search by meaning."] },
  ]},
  { key: "experimentation", title: "Evaluation", sources: ["repo-ghargyaan", "cv"], blocks: [
    { table: { head: ["Check", "Result"], rows: [
      ["Unit + evaluation tests", "214 / 214 pass (206 scenarios, 2 knowledge-base integrity, 6 output-validator)"],
      ["Safety suites", "Required to pass 100%"],
      ["New questions, round 1 (scored before fixes)", "37 / 42 (88%) · 1 safety miss"],
      ["New questions, round 2 (scored before fixes)", "21 / 28 (75%) · 3 safety misses"],
      ["Accessibility (axe-core WCAG 2 A/AA)", "0 violations on 9 pages and a result screen"],
    ] } },
    { note: "I used most of these tests while tuning, so 100% looks better than it is. New questions found four misses: signs of a stroke, an acid burn, a message from someone in crisis, and a seizure. All four are fixed and are now permanent tests. Word rules can still miss new phrasing." },
  ]},
  { key: "analytics", title: "Metrics", tag: "DEFINED · NO USER DATA", sources: ["gg-docs"], blocks: [
    { kv: [["North Star", "Useful self-care sessions: someone read a relevant, safe guide, and didn't tap “not my situation” or start again quickly"], ["Deliberately not optimised", "Time in the app, or sessions per user. A good result is often a short visit, or being sent to a doctor."], ["Guardrails", "Emergency false-negative rate (must trend to zero) · output-validator replacement rate · “not my situation” rate by guide"]] },
  ]},
  { key: "learnings", title: "Learnings", sources: ["gg-docs"], blocks: [
    { ul: ["Tests I tune against look too good. Now I keep some questions back, and I publish the first result.", "“Burn” can mean a health problem or a household one. Deciding which one first fixed a whole group of errors.", "Merging red-flag questions kept the safety value and halved the effort", "Showing weak sources helps the reader. 10 guides say that they have no verified source.", "Most traditional practices sit in between. Only 7 of 46 are “not recommended”, and 1 is “evidence-supported”.", "Fixing one word at a time breaks easily. I changed the rule itself, and now every test runs on every change."] },
  ]},
  { key: "risks", title: "What I haven't proven", sources: ["repo-ghargyaan"], blocks: [
    { ul: ["A prototype, not for real medical use", "No clinician review", "No users, interviews or usability tests", "10 guides lack a verified source", "Live AI mode written, not deployed", "Guide text is English; Hindi and Hinglish are supported for input and the interface"] },
  ]},
  { key: "evidence", title: "Evidence and references", sources: ["repo-ghargyaan", "gg-docs", "cv"], blocks: [
    { note: "Every number on this page is from the public repository. 7 real screenshots (demo mode) are pending your review." },
  ]},
];

/* ================================================================ PHONEPE */
export const phonepe: CaseSection[] = [
  { key: "summary", title: "Executive summary", sources: ["repo-phonepe"], blocks: [
    { note: `An academic case for the Future-Ready Product Management with Applied AI Program. I didn't work at, or for, PhonePe. The course supplied the funnel numbers. The A/B test was designed, not run.` },
    { p: "One feature, taken from segmentation to a growth experiment under a constraint carried on every page:" },
    { quote: "Smart Spend Coach does not know that a commitment is wasteful. It identifies transaction patterns that may indicate a commitment is worth reviewing. The user decides.", cite: "Capstone README" },
  ]},
  { key: "metadata", title: "Project metadata", sources: ["repo-phonepe"], blocks: [
    { kv: [["Type", "Academic capstone (Module 6)"], ["Period", "Aug 2026"], ["Data", "Case data supplied by the capstone"], ["Experiment", "Designed, not run"]] },
  ]},
  { key: "segments", title: "Segmentation and persona", sources: ["repo-phonepe"], blocks: [
    { kv: [["Primary persona", "Mid-career household financial managers, 33–45, tier-1/2 cities"], ["Secondary persona", "Young urban salaried professionals, 24–32"], ["Primary segmentation factor", "Expected retention (a hypothesis rating)"]] },
    { note: "The personas are my own judgement, and say so. No interviews or surveys stand behind them. The sizes of the groups are rough, because PhonePe publishes no monthly user or category numbers." },
  ]},
  { key: "prioritization", title: "Prioritisation", sources: ["repo-phonepe"], blocks: [
    { p: "I scored five opportunities with RICE in Airtable. I chose C2, Flagged Commitment + One-Tap Action (RICE 2.800)." },
  ]},
  { key: "prd", title: "PRD: detection and the one-tap action", sources: ["pp-prd"], blocks: [
    { kv: [["Base condition", "Same merchant at a regular interval for ≥3 consecutive charges (a PM-selected threshold)"], ["Review trigger T1", "The amount increased against the user's own previous charges"], ["Review trigger T2", "The charge resumed after a gap"], ["Never claimed", "Service usage, merchant-side status, trial status, or that a commitment is objectively unnecessary"]] },
    { table: { head: ["Option for the action", "Assessment"], rows: [
      ["A: apply a spending cap", "Rejected: a cap cannot constrain an identical monthly charge"],
      ["B: stop future auto-debits behind a confirmation", "Selected. I haven't verified that the platform can do it."],
      ["C: remind me to review", "Rejected: converts the insight into a future chore"],
      ["D: deep-link to mandate management, pre-selected", "Documented fallback; better on feasibility and safety"],
    ] } },
    { p: "Essential categories (insurance, EMIs, utilities, school fees) still get the insight but the action degrades to a reminder. The confirmation screen states that stopping auto-debits does not cancel the service with the merchant." },
  ]},
  { key: "prototype", title: "Prototype and usability", sources: ["repo-phonepe"], blocks: [
    { p: "I made a 5-screen Figma prototype and tested it with 7 real users. I kept three kinds of evidence apart: user tests (A), my own walkthrough (B) and an expert-style review (C). Only A counts as user evidence." },
    { kv: [["F-01 · Medium", "Testers searched ~12 seconds for the action entry"], ["F-02 · Medium", "“Is this cancelling the subscription?”"], ["Required High finding", "I didn't see one, so I didn't report one"]] },
  ]},
  { key: "analytics", title: "Pilot funnel analysis", tag: "CASE DATA", sources: ["pp-partc"], blocks: [
    { table: { head: ["#", "Stage", "Users", "Step conversion"], rows: [
      ["1", "Entry banner shown", "40,000", "—"], ["2", "Feature opened", "16,000", "40.0%"],
      ["3", "Onboarding / transaction-linking completed", "11,200", "70.0%"], ["4", "First personalised insight viewed", "9,520", "85.0%"],
      ["5", "Recommended action taken", "2,856", "30.0%"],
    ], caption: "30-day pilot, capstone-supplied, used exactly as given. End to end: 2,856 ÷ 40,000 = 7.14%." } },
    { p: "Step 1 to 2 loses more people. But at step 4 to 5, users had done everything asked and still didn't act. That step loses 70% of them, at the moment that matters most." },
  ]},
  { key: "experimentation", title: "Experiment design", tag: "DESIGNED, NOT RUN", sources: ["pp-partc"], blocks: [
    { kv: [
      ["Control", "Action entry below the evidence block"], ["Variant", "Same content and copy; the action as a persistent bar fixed to the bottom of the screen"],
      ["Primary", "Insight-to-Action Completion Rate: confirmed actions within 7 days ÷ insights first viewed (baseline 30.0%, case data)"],
      ["Secondary", "Median time from first view to confirmed action"], ["Guardrail", "Action Reversal Rate within 14 days. If it rises, I reject the new version, even if more people act."],
      ["Duration", "21 days: 14 enrolment + 7-day attribution tail; guardrail readable at day 35"],
    ] },
    { note: "A premise was corrected mid-way: the action button was always on screen, so the 12-second search was a salience problem, not a reach problem. The hypothesis was rewritten to match." },
  ]},
  { key: "tradeoffs", title: "Trade-offs and corrections", sources: ["repo-phonepe"], blocks: [
    { ul: ["An early PRD draft had a “usage signal” that PhonePe doesn't offer, so I removed it. Detection stayed with fixed rules. AI only supports the feature.", "An unsafe one-tap shortcut that bypassed confirmation was removed in QA", "A merchant-behaviour claim was removed from a user-facing screen", "Stale 600M/40M PhonePe figures were corrected to 700M/50M against the official release", "I don't propose a price, because I found no data on what people would pay"] },
  ]},
  { key: "learnings", title: "Learnings", sources: ["repo-phonepe"], blocks: [
    { ul: ["You fix this gap in the moment itself, with good timing and a clear message. More users won't fix it.", "Build the experiment on the evidence you have, and say which finding it rests on", "A guardrail that can veto a win is what makes it an experiment"] },
  ]},
  { key: "evidence", title: "Evidence and references", sources: ["repo-phonepe", "pp-prd", "pp-partc", "cv"], blocks: [
    { note: "Every claim in the capstone says what kind of evidence it has, such as case data, fact, my inference or not verified. The A/B test has no result." },
  ]},
];
