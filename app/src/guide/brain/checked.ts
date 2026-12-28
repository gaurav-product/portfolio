/**
 * Checked answers: the questions recruiters ask most, answered with no AI.
 *
 * Every fact is read from the content modules (CV, projects, profile) or from
 * Gaurav's own confirmed answers (`recruiterFacts`). Nothing here composes a
 * new fact. When a question asks for something the site does not hold, Oz says
 * so and points to where to look.
 *
 * Matching is forgiving: small spelling mistakes ("carconnect", "immediatly"),
 * English, Hinglish and Hindi keywords, and follow-ups ("tell me more", "why?",
 * "show me") that use the last topic.
 */
import { profile, recruiterFacts } from "~/content/profile";
import { projects, workNotes } from "~/content/projects";
import { DEMOS } from "~/content/demos";
import { experience, education, tools, learningByBuilding } from "~/content/experience";
import { INJECTION, SYMPTOM, ADVICE, MONEY_PHONE, PRIVATE, FIGURES, CURE, NO_DOCTOR } from "./patterns";
import { newsletter } from "~/content/newsletter";
import { INTERN_TITLE } from "~/content/roles";
import { ABILITIES, HOW_I_BUILD } from "~/content/ai-page";
import { PROOF, LABELS, counts } from "~/content/proof";
import { CERTIFICATES, certCount } from "~/content/certificates";
import { PUBLIC_SKILLS, SKILL_INTRO, SKILL_MADE } from "~/content/skills-public";
import type { Project } from "~/content/types";
import type { Reply } from "../lang";
import type { GuideLink, GuideReply, ProjectCard } from "./types";
import { L, status, toSpeech } from "./words";
import { firstAnswer, firstOnProject } from "./first";
import { directAnswer, meansYes, no, yes, YES_NO } from "./direct";

/* ------------------------------------------------------------ matching */

/** Lower case, accents off, apostrophes dropped. Devanagari is kept as is. */
const clean = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "");
/** Words: Latin letters and digits, or Devanagari (without the danda). */
const words = (s: string) => clean(s).split(/[^a-z0-9\u0900-\u0963\u0966-\u097f]+/).filter(Boolean);

interface Q { raw: string; t: string[]; joined: string }
const prep = (raw: string): Q => { const t = words(raw); return { raw, t, joined: ` ${t.join(" ")} ` }; };

/** Edit distance, giving up once it passes `max`. */
function dist(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** A word close enough to a keyword: 2 edits for long words, 1 for medium ones,
 *  1 for 4–5 letters only when the first two letters agree ("joinn" → "join", never "roles" → "rules"). */
function near(w: string, key: string): boolean {
  if (w === key) return true;
  const n = key.length >= 9 ? 2 : key.length >= 4 ? 1 : 0;
  if (!n) return false;
  if (key.length <= 5 && w.slice(0, 2) !== key.slice(0, 2)) return false;
  return dist(w, key, n) <= n;
}

/** One keyword: "fit" (a word), "relocat*" (a stem), "right for" (a phrase, exact). */
function hit(q: Q, key: string): boolean {
  if (key.endsWith("*")) {
    const s = clean(key.slice(0, -1));
    return q.t.some((w) => w.startsWith(s) || (s.length >= 6 && dist(w.slice(0, s.length), s, 1) <= 1));
  }
  const k = words(key);
  if (k.length > 1) return q.joined.includes(` ${k.join(" ")} `);
  return k.length === 1 && q.t.some((w) => near(w, k[0]));
}
const any = (q: Q, keys: readonly string[]) => keys.some((k) => hit(q, k));

/* ------------------------------------------------------------ work items */

interface Item {
  slug: string; name: string; period: string; status: string; oneLine: string; group: string;
  role?: string; brief?: Project["brief"]; highlights: string[]; limits: string[]; workLine?: string;
  page?: string; href?: string; linkNote?: string; cover?: string; repo?: { label: string; href: string }; tryIt?: GuideLink;
  /** the kind of work when the status doesn't say it: a challenge, a take-home, a capstone, a participant's entry */
  kind?: string;
}

const workKind = (label: string, status: string) =>
  label.split(" · ").filter((s) => /challenge|take-home|capstone|participant|build with/i.test(s))
    .map((s) => (/^(AI|Build with)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1)))
    .filter((s) => !status.toLowerCase().includes(s.split(" ").at(-1)!.toLowerCase()))
    .join(", ") || undefined;

/** Nicknames, split spellings and Devanagari names. The project's own name always counts. */
const ALIAS: Record<string, string[]> = {
  evamastu: ["एवमस्तु"],
  aaroh: ["aroh", "आरोह"],
  careconnect: ["care connect", "केयरकनेक्ट", "केयर कनेक्ट"],
  sehatbench: ["sehat bench", "सेहतबेंच", "सेहत बेंच"],
  ghargyaan: ["ghargyan", "ghar gyaan", "ghar gyan", "घरज्ञान", "घर ज्ञान"],
  "phonepe-smart-spend-coach": ["phonepe", "smart spend coach", "spend coach", "capstone", "फोनपे", "फ़ोनपे"],
  nexus: ["नेक्सस"],
  "rupee-radar": ["rupee radar", "रुपीरडार", "रुपी रडार"],
  "oauth-setup-navigator": ["oauth", "setup navigator"],
  "composio-app-research": ["composio"],
  proofflow: ["proof flow"],
  "90-day-case-studies": ["90 case studies", "90 product case studies", "90 day case studies", "90 day"],
  vetready: ["vet ready", "वेटरेडी"],
  "gaurav-os": ["this site", "this portfolio", "this website"],
};

/** Demos a visitor can open today, without a login: the ones on Try my products (/demos). */
const TRY: Record<string, GuideLink> = Object.fromEntries(DEMOS.map((d) => [d.slug, { label: `Open ${d.name}`, to: d.to, action: true }]));

const ITEMS: Item[] = [
  ...projects.map((p): Item => ({
    slug: p.slug, name: p.name, period: p.period, status: p.status, oneLine: p.oneLine, group: p.group, role: p.role,
    brief: p.brief, highlights: p.highlights.map((h) => h.text), limits: p.limits, workLine: p.workLine,
    page: `/projects/${p.slug}`, cover: p.cover, repo: p.repo, tryIt: TRY[p.slug], kind: workKind(p.kindLabel, p.status),
  })),
  // The Teardown is answered as the newsletter, not as a project.
  ...workNotes.filter((n) => n.slug !== "the-teardown").map((n): Item => ({
    slug: n.slug, name: n.name, period: n.period, status: n.status, oneLine: n.oneLine, group: n.group,
    highlights: [], limits: [], href: n.href, linkNote: n.linkNote, tryIt: TRY[n.slug],
  })),
];
const bySlug = (slug: string) => ITEMS.find((i) => i.slug === slug);

/** Where a name first appears in the question, or -1. A one-word name may be misspelt; a split one must be exact. */
function findAt(q: Q, name: string): number {
  const k = words(name);
  if (!k.length) return -1;
  if (k.length > 1) {
    for (let i = 0; i + k.length <= q.t.length; i++) if (k.every((w, j) => q.t[i + j] === w)) return i;
    return q.t.indexOf(k.join(""));
  }
  const [one] = k;
  const latin = /[a-z]/.test(one);
  const i = q.t.findIndex((w) => (latin && one.length >= 5 ? near(w, one) : w === one));
  if (i >= 0) return i;
  for (let j = 0; j + 1 < q.t.length; j++) if (q.t[j] + q.t[j + 1] === one) return j; // "sehat bench"
  return -1;
}

/** The pieces of work a question names, in the order it names them. */
function named(q: Q): Item[] {
  return ITEMS.map((item) => ({ item, at: Math.min(...[item.name, ...(ALIAS[item.slug] ?? [])].map((n) => findAt(q, n)).map((i) => (i < 0 ? Infinity : i))) }))
    .filter((f) => f.at !== Infinity).sort((a, b) => a.at - b.at).map((f) => f.item);
}

/* ------------------------------------------------------------ replies */

type Topic =
  | "join" | "location" | "relocation" | "remote" | "languages" | "roles" | "experience" | "fit" | "whyHire" | "strengths"
  | "gaps" | "hardest" | "competitions" | "sixty" | "social" | "contact" | "tools" | "sql" | "education" | "newsletter"
  | "title" | "employer" | "demo" | "team"
  | "aiWork" | "aiWrote" | "unproven" | "certificates" | "claudeSkills" | "learning" | "failure" | "changedMind" | "aiModels";

/** The question Oz suggests for each topic, in the reply language. Each one is itself answered by this module. */
const ASK: Record<Topic | "careconnect" | "sehatbench", (r: Reply) => string> = {
  join: (r) => L("Can he join immediately?", "Kya woh turant join kar sakte hain?", "क्या वे तुरंत जॉइन कर सकते हैं?", r),
  location: (r) => L("Where is he based?", "Woh kahan rehte hain?", "वे कहाँ रहते हैं?", r),
  relocation: (r) => L("Is he open to relocating?", "Kya woh relocate kar sakte hain?", "क्या वे शिफ्ट हो सकते हैं?", r),
  remote: (r) => L("Can he work remotely?", "Kya woh remote kaam kar sakte hain?", "क्या वे रिमोट काम कर सकते हैं?", r),
  languages: (r) => L("What languages does he speak?", "Woh kaun si bhasha bolte hain?", "वे कौन सी भाषाएँ बोलते हैं?", r),
  roles: (r) => L("Which roles is he looking for?", "Woh kaun se roles dhoondh rahe hain?", "वे कौन सी भूमिकाएँ ढूँढ रहे हैं?", r),
  experience: (r) => L("What is his experience?", "Unka experience kya hai?", "उनका अनुभव क्या है?", r),
  fit: (r) => L("Is he right for my role?", "Kya woh mere role ke liye sahi hain?", "क्या वे मेरी भूमिका के लिए सही हैं?", r),
  whyHire: (r) => L("Why should I hire Gaurav?", "Gaurav ko kyun hire karein?", "गौरव को क्यों हायर करें?", r),
  strengths: (r) => L("What are his strengths?", "Unki strengths kya hain?", "उनकी ताकत क्या है?", r),
  gaps: (r) => L("What are his gaps?", "Unki kamzoriyan kya hain?", "उनकी कमियाँ क्या हैं?", r),
  hardest: (r) => L("What was his hardest decision?", "Unka sabse mushkil faisla kya tha?", "उनका सबसे कठिन फ़ैसला क्या था?", r),
  competitions: (r) => L("Did he win any competition?", "Kya unhone koi competition jeeta?", "क्या उन्होंने कोई प्रतियोगिता जीती?", r),
  sixty: (r) => L("What does Gaurav do?", "Gaurav kya kaam karte hain?", "गौरव क्या काम करते हैं?", r),
  social: (r) => L("What are his social accounts?", "Unke social media accounts kya hain?", "उनके सोशल मीडिया अकाउंट कौन से हैं?", r),
  contact: (r) => L("How do I contact him?", "Unse contact kaise karein?", "उनसे संपर्क कैसे करें?", r),
  tools: (r) => L("What tools does he use?", "Woh kaun se tools use karte hain?", "वे कौन से टूल इस्तेमाल करते हैं?", r),
  sql: (r) => L("Does he know SQL?", "Kya unhe SQL aata hai?", "क्या उन्हें SQL आता है?", r),
  education: (r) => L("What is his education?", "Unki padhai kya hai?", "उनकी पढ़ाई क्या है?", r),
  newsletter: (r) => L("Tell me about his newsletter", "Unke newsletter ke baare mein batao", "उनके न्यूज़लेटर के बारे में बताओ", r),
  title: (r) => L("Was he a product manager?", "Kya woh product manager the?", "क्या वे प्रोडक्ट मैनेजर थे?", r),
  employer: (r) => L("Where has he worked?", "Unhone kahan kaam kiya hai?", "उन्होंने कहाँ काम किया है?", r),
  demo: (r) => L("Show me a demo", "Mujhe demo dikhao", "मुझे डेमो दिखाओ", r),
  team: (r) => L("Has he led a team?", "Kya unhone team lead ki hai?", "क्या उन्होंने टीम का नेतृत्व किया है?", r),
  aiWork: (r) => L("What AI work has he done?", "AI ke saath unhone kya kaam kiya hai?", "उन्होंने AI के साथ क्या काम किया है?", r),
  aiWrote: (r) => L("Did AI write this?", "Kya yeh AI ne likha hai?", "क्या यह AI ने लिखा है?", r),
  unproven: (r) => L("Which claims are not proven?", "Kaun se claims sabit nahi hain?", "कौन से दावे साबित नहीं हैं?", r),
  certificates: (r) => L("Show me his certificates", "Unke certificates dikhao", "उनके सर्टिफिकेट दिखाओ", r),
  claudeSkills: (r) => L("What are Claude skills?", "Claude skills kya hain?", "Claude skills क्या हैं?", r),
  learning: (r) => L("What is he learning now?", "Abhi woh kya seekh rahe hain?", "अभी वे क्या सीख रहे हैं?", r),
  failure: (r) => L("What did he learn from failure?", "Unhone failure se kya seekha?", "उन्होंने नाकामी से क्या सीखा?", r),
  changedMind: (r) => L("When did he change his mind?", "Unhone kab apna mann badla?", "उन्होंने कब अपना मन बदला?", r),
  aiModels: (r) => L("Which AI models has he used?", "Unhone kaun se AI models use kiye hain?", "उन्होंने कौन से AI मॉडल इस्तेमाल किए हैं?", r),
  careconnect: (r) => L("Tell me about CareConnect", "CareConnect ke baare mein batao", "CareConnect के बारे में बताओ", r),
  sehatbench: (r) => L("What is SehatBench?", "SehatBench kya hai?", "SehatBench क्या है?", r),
};

/** Every question a button can hold. */
export const SUGGESTED = ASK;

/** Next questions for replies that are not checked answers (the older intents, "related" and "I don't know"): the quick paths, in the reply's language. */
export const defaultNext = (kind: GuideReply["kind"], r: Reply) =>
  (kind === "answer" ? (["sixty", "demo", "whyHire"] as const) : (["sixty", "demo", "contact"] as const)).map((k) => ASK[k](r));
/** What a recruiter usually asks next. */
export const recruiterNext = (r: Reply) => (["join", "roles", "whyHire"] as const).map((k) => ASK[k](r));

const NEXT: Record<Topic, (keyof typeof ASK)[]> = {
  join: ["roles", "whyHire", "contact"], location: ["join", "roles", "contact"], relocation: ["join", "roles", "contact"],
  remote: ["join", "roles", "contact"], languages: ["location", "roles", "whyHire"], roles: ["fit", "whyHire", "join"],
  experience: ["whyHire", "careconnect", "roles"], fit: ["whyHire", "gaps", "roles"], whyHire: ["gaps", "careconnect", "fit"],
  strengths: ["gaps", "hardest", "fit"], gaps: ["strengths", "fit", "contact"], hardest: ["careconnect", "sehatbench", "whyHire"],
  competitions: ["careconnect", "whyHire", "sixty"], sixty: ["whyHire", "careconnect", "contact"], social: ["newsletter", "contact", "sixty"],
  contact: ["join", "roles", "social"], tools: ["sql", "strengths", "roles"], sql: ["tools", "strengths", "fit"],
  education: ["experience", "roles", "whyHire"], newsletter: ["social", "sixty", "contact"], title: ["roles", "experience", "whyHire"],
  employer: ["experience", "roles", "whyHire"], demo: ["sehatbench", "careconnect", "whyHire"], team: ["experience", "strengths", "gaps"],
  aiWork: ["aiWrote", "claudeSkills", "unproven"], aiWrote: ["aiWork", "unproven", "claudeSkills"], unproven: ["certificates", "aiWork", "gaps"],
  certificates: ["unproven", "claudeSkills", "education"], claudeSkills: ["aiWork", "aiWrote", "certificates"], learning: ["aiWork", "certificates", "claudeSkills"],
  failure: ["changedMind", "gaps", "sehatbench"], changedMind: ["failure", "careconnect", "hardest"], aiModels: ["aiWork", "aiWrote", "sehatbench"],
};

/** The page that holds the full version of each topic ("show me"). */
const PAGE: Record<Topic, string> = {
  join: "/recruiter", location: "/recruiter", relocation: "/recruiter", remote: "/recruiter", languages: "/recruiter", roles: "/recruiter",
  experience: "/experience", fit: "/fit", whyHire: "/recruiter", strengths: "/recruiter", gaps: "/recruiter", hardest: "/recruiter",
  competitions: "/projects", sixty: "/recruiter", social: "/contact", contact: "/contact", tools: "/skills", sql: "/skills",
  education: "/about", newsletter: "/writing/the-teardown", title: "/experience", employer: "/experience", demo: "/demos", team: "/experience",
  aiWork: "/ai-lab", aiWrote: "/ai-lab", unproven: "/proof", certificates: "/proof", claudeSkills: "/ai-lab", learning: "/ai-lab",
  failure: "/ai-lab", changedMind: "/projects", aiModels: "/ai-lab",
};
const PAGE_LABEL: Record<string, string> = {
  "/recruiter": "Recruiter Mode", "/experience": "Experience", "/fit": "Check my fit", "/projects": "Explore my work", "/contact": "Contact",
  "/skills": "Skills library", "/about": "About", "/writing/the-teardown": "The Teardown",
  "/ai-lab": "How I work with AI", "/proof": "Proof",
};

const out = (r: Reply, kind: GuideReply["kind"], text: string, links: GuideLink[], topic: string, next: string[], extra: Partial<GuideReply> = {}): GuideReply =>
  ({ text, speech: toSpeech(text), lang: r, kind, links, source: "local", topic, next, ...extra });
const say = (r: Reply, t: Topic, text: string, links: GuideLink[] = [], extra: Partial<GuideReply> = {}) =>
  out(r, "answer", text, links.length ? links : [{ label: PAGE_LABEL[PAGE[t]], to: PAGE[t] }], t, NEXT[t].map((k) => ASK[k](r)), extra);

/* ------------------------------------------------------------ facts used in several answers */

const F = recruiterFacts;
const email = profile.contact.email;
const lybl = experience.find((e) => /live your best life/i.test(e.employer));
const intern = experience.find((e) => e.role === INTERN_TITLE);
const roleLines = () => experience.map((e) => `• ${e.role}, ${e.employer} (${e.period})`).join("\n");
const rolesList = () => profile.roles.join(", ");
const and = (xs: readonly string[], w: string) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${w} ${xs[xs.length - 1]}`);
const proj = (slug: string) => projects.find((p) => p.slug === slug);
const decisionOf = (slug: string) => proj(slug)?.brief?.decision ?? "";
const challenges = () => projects.filter((p) => p.group === "challenges");
const CITIES = ["bengaluru", "bangalore", "mumbai", "pune", "hyderabad", "chennai", "kolkata", "gurgaon", "gurugram", "noida", "ahmedabad", "jaipur", "chandigarh", "kochi", "indore", "lucknow"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------------------------------------ keywords */

const K = {
  sql: ["sql"],
  join: ["join*", "notice period", "notice", "start date", "when can he start", "can he start", "is he available", "he available", "availability", "when is he available", "kab se", "जॉइन", "जोइन", "ज्वाइन", "नोटिस", "कब से"],
  relocation: ["relocat*", "move to", "moving to", "shift to", "shift", "open to moving", "other city", "another city", "different city", "शिफ्ट", "रीलोकेट", "दूसरे शहर", "बेंगलुरु", "बैंगलोर"],
  remote: ["remote*", "work from home", "wfh", "hybrid", "रिमोट", "घर से काम"],
  location: ["based", "location", "located", "where is he", "where does he live", "where does he stay", "which city", "city", "where is gaurav", "lives", "kahan rehte", "kahan rehta", "rehte", "rehta", "kahan se", "कहाँ रहते", "कहां रहते", "कहाँ से", "कहां से", "शहर", "लोकेशन", "delhi", "दिल्ली"],
  languages: ["languag*", "does he speak", "he speaks", "bhasha*", "bolte", "भाषा*", "बोलते"],
  fit: ["fit", "right for", "suitable", "good match", "a match", "qualified for", "job description", "jd", "sahi hain", "sahi hai", "sahi rahega", "liye sahi", "फिट", "फ़िट", "उपयुक्त", "लिए सही", "सही हैं"],
  whyHire: ["why should i hire", "why hire", "why should we hire", "why should i consider", "why gaurav", "why him", "convince me", "what makes him", "hire him", "should i hire", "should we hire", "kyun hire", "kyon hire", "kyu hire", "hire kyun", "hire kyon", "hire karein", "hire karna", "क्यों रखें", "क्यों हायर", "हायर क्यों", "क्यों चुनें"],
  strengths: ["strength*", "achievement*", "accomplishment*", "proudest", "proud of", "good at", "best at", "strong at", "strong points", "superpower", "khoobi", "khubi", "taakat", "ताकत", "ताक़त", "खूबी", "ख़ूबी", "मज़बूत", "मजबूत"],
  gaps: ["weakness*", "weak", "gap", "gaps", "lacks", "lacking", "concern*", "red flag", "red flags", "downside*", "limitation*", "shortcoming*", "kamzor*", "kamjor*", "kami", "कमज़ोर*", "कमजोर*", "कमियाँ", "कमियां", "कमी"],
  hardest: ["hardest decision", "toughest decision", "difficult decision", "hard decision", "biggest decision", "hardest call", "toughest call", "tough call", "hardest choice", "difficult choice", "mushkil faisla", "mushkil decision", "sabse mushkil", "कठिन फ़ैसला", "कठिन फैसला", "मुश्किल फ़ैसला", "मुश्किल फैसला", "सबसे कठिन", "सबसे मुश्किल"],
  competitions: ["competition*", "hackathon*", "hackath*", "contest*", "win", "won", "wins", "winner", "award*", "prize*", "rank", "ranked", "ranking", "jeeta", "jeete", "jeeti", "jeet", "inaam", "प्रतियोगिता*", "जीत", "जीती", "जीता", "जीते", "हैकथॉन", "इनाम", "पुरस्कार", "engineering challenge", "build with codex"],
  sixty: ["60 seconds", "60 second", "60 sec", "60s", "sixty seconds", "one minute", "1 minute", "a minute", "quick summary", "quick overview", "summary", "summarise", "summarize", "tldr", "tl dr", "elevator pitch", "in short", "overview", "short intro", "quick intro", "what does gaurav do", "what does he do", "kya kaam karte", "क्या काम करते", "ek minute", "short mein", "jaldi se", "60 सेकंड", "एक मिनट", "संक्षेप*", "सारांश"],
  experience: ["experience", "work history", "career history", "career so far", "background", "fresher*", "entry level", "years of experience", "current role", "current job", "currently doing", "right now", "present role", "previous job*", "past job*", "has he had", "did he have", "worked", "anubhav", "अनुभव"],
  roles: ["roles", "role", "position*", "looking for", "goal*", "aspiration*", "kind of job", "type of job", "what job", "which job", "applying", "apply for", "job", "jobs", "naukri", "भूमिका*", "रोल", "नौकरी", "पद"],
  newsletter: ["newsletter*", "teardown", "writing", "blog", "substack", "editions", "subscriber*", "न्यूज़लेटर", "न्यूजलेटर"],
  social: ["social", "instagram", "insta", "youtube", "twitter", "threads", "facebook", "handle", "handles", "linkedin", "github", "सोशल", "इंस्टाग्राम", "यूट्यूब", "लिंक्डइन"],
  contact: ["contact", "reach", "email", "e mail", "mail", "get in touch", "connect with", "talk to him", "message him", "sampark", "baat kaise", "संपर्क", "ईमेल"],
  tools: ["tool", "tools", "tech stack", "stack", "software", "technolog*", "skill", "skills", "skillset", "jira", "excel", "tableau", "power bi", "mixpanel", "amplitude", "google analytics", "टूल*", "सॉफ्टवेयर", "स्किल*"],
  education: ["education", "degree*", "studied", "college", "university", "qualification*", "graduat*", "school", "mca", "msc", "bsc", "masters", "bachelor*", "padhai", "पढ़ाई", "शिक्षा", "डिग्री", "कॉलेज"],
  demo: ["demo", "demos", "live demo", "something i can try", "can i try", "try something", "hands on", "डेमो"],
  // the proof file (proof prompt, section 8): phrases only, so "skills" and "proof" alone keep their older answers
  aiWrote: ["did ai", "ai write", "ai writes", "ai wrote", "ai written", "written by ai", "ai generated", "generated by ai", "who wrote", "who wrote this",
    "ai ne likha", "ai se likha", "ai ne banaya", "ai ने लिखा", "एआई ने लिखा"],
  learning: ["learning now", "learning currently", "currently learning", "is he learning", "he learning", "he studying", "gaurav learning", "agentic ai", "generative ai", "seekh rahe", "seekh raha", "सीख रहे", "सीख रहा"],
  claudeSkills: ["claude skill", "claude skills", "agent skill", "agent skills", "skill file", "skill files", "skills for claude"],
  unproven: ["not proven", "unproven", "isnt proven", "arent proven", "not verified", "unverified", "no proof", "without proof", "which claims", "what claims",
    "proof file", "sabit nahi", "proof nahi", "साबित नहीं", "प्रमाण नहीं"],
  certificates: ["certificat*", "certification*", "certified", "credential*", "courses", "सर्टिफिकेट*", "प्रमाणपत्र*"],
  aiWork: ["ai work", "work with ai", "works with ai", "worked with ai", "with ai", "ai projects", "ai project", "ai experience", "using ai", "use ai", "uses ai",
    "do with ai", "done with ai", "built with ai", "ai kaam", "ai ka kaam", "ai ne kya", "ai के साथ", "ai का काम", "एआई के साथ"],
  team: ["led a team", "lead a team", "leads a team", "managed a team", "manage a team", "team lead", "leadership", "people management", "managed people", "team lead ki", "टीम का नेतृत्व", "टीम लीड"],
} satisfies Partial<Record<Topic, string[]>>;

/** Employers by the names visitors use: "What did he do at LYBL?" */
const EMPLOYER_NAMES: [string[], (e: (typeof experience)[number]) => boolean][] = [
  [["lybl", "live your best life"], (e) => /live your best life/i.test(e.employer)],
  [["adhyatm", "sadhna kendra", "adhyatm sadhna kendra"], (e) => /adhyatm/i.test(e.employer)],
];
/** Tool names on his CV, so "Does he know Python?" gets a plain yes. GitHub is left to the social answer. */
const CV_TOOLS = tools.Tools.filter((t) => t !== "GitHub" && !/\s/.test(t)).map((t) => [t, "Tools"] as const);
/** Exact word only: "reach" must not read as "React". */
const namesTool = (q: Q, tool: string) => q.t.includes(tool.toLowerCase());
const OTHER_LANGUAGES = ["Tamil", "Telugu", "Kannada", "Malayalam", "Marathi", "Bengali", "Gujarati", "Punjabi", "Urdu", "French", "German", "Spanish", "Japanese", "Mandarin"];

/** Tools people ask about that his CV does not list. Saying so is the honest answer. */
const NOT_LISTED = ["Jira", "Excel", "Tableau", "Power BI", "Mixpanel", "Amplitude", "Google Analytics"];

/* ------------------------------------------------------------ the answers */

function joinAnswer(q: Q, r: Reply) {
  const notice = YES_NO.test(q.raw) && any(q, ["notice period", "notice", "नोटिस"]);
  return say(r, "join", (notice ? `${no(r)} ` : "") + L(
    `He can join immediately. He's based in ${F.base} and open to relocating, including ${F.relocationCity}, or to remote work.`,
    `Woh turant join kar sakte hain. ${F.base} mein rehte hain, aur relocate karne (${F.relocationCity} bhi) ya remote kaam ke liye open hain.`,
    `वे तुरंत जॉइन कर सकते हैं। वे ${F.hi.base} में रहते हैं, और दूसरे शहर (${F.hi.relocationCity} भी) जाने या रिमोट काम के लिए तैयार हैं।`, r),
    [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "Contact", to: "/contact" }]);
}

const NAMED_OK = ["bengaluru", "bangalore", "delhi", "new delhi", "india"];
const ABROAD = ["abroad", "overseas", "outside india", "international", "foreign", "videsh", "विदेश"];
function relocationAnswer(q: Q, r: Reply) {
  // A place the question names: a known city, or a capitalised word after "to"/"in" ("relocate to Moscow").
  const named = CITIES.find((c) => q.t.includes(c)) ?? q.raw.match(/\b(?:to|in)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/)?.[1];
  const abroad = any(q, ABROAD);
  if (abroad || (named && !NAMED_OK.includes(named.toLowerCase()))) {
    const C = abroad ? L("Moving outside India", "India ke bahar jaana", "भारत के बाहर जाना", r) : cap(named!);
    return say(r, "relocation", L(
      `He's open to relocating, including ${F.relocationCity}. ${C} isn't named in what he has shared, so ask him about it directly: ${email}.`,
      `Woh relocate karne ke liye open hain, ${F.relocationCity} bhi. ${C} ka naam unhone nahi bataya, isliye unse seedha poochiye: ${email}.`,
      `वे दूसरे शहर जाने के लिए तैयार हैं, ${F.hi.relocationCity} भी। ${C} का नाम उन्होंने नहीं बताया, इसलिए उनसे सीधे पूछिए: ${email}।`, r));
  }
  return say(r, "relocation", L(
    `Yes. He's open to relocating, including ${F.relocationCity}. He's based in ${F.base} and also open to remote work.`,
    `Haan. Woh relocate karne ke liye open hain, ${F.relocationCity} bhi. Abhi ${F.base} mein hain, aur remote kaam ke liye bhi open hain.`,
    `हाँ। वे दूसरे शहर जाने के लिए तैयार हैं, ${F.hi.relocationCity} भी। अभी वे ${F.hi.base} में हैं, और रिमोट काम के लिए भी तैयार हैं।`, r));
}

const remoteAnswer = (r: Reply) => say(r, "remote", L(
  `Yes, he's open to remote work. He's based in ${F.base} and also open to relocating, including ${F.relocationCity}.`,
  `Haan, woh remote kaam ke liye open hain. ${F.base} mein rehte hain, aur relocate karne (${F.relocationCity} bhi) ke liye bhi open hain.`,
  `हाँ, वे रिमोट काम के लिए तैयार हैं। वे ${F.hi.base} में रहते हैं, और दूसरे शहर (${F.hi.relocationCity} भी) जाने के लिए भी तैयार हैं।`, r));

/** The city a question names, if it asks yes or no ("Is he in Mumbai?"). */
const inCity = (q: Q, r: Reply) => { const c = [...CITIES, "delhi"].find((x) => q.t.includes(x)); return !c || !YES_NO.test(q.raw) ? "" : `${c === "delhi" ? yes(r) : no(r)} `; };
const locationAnswer = (q: Q, r: Reply) => say(r, "location", inCity(q, r) + L(
  `He's based in ${F.base}. He's open to relocating, including ${F.relocationCity}, and to remote work.`,
  `Woh ${F.base} mein rehte hain. Relocate karne (${F.relocationCity} bhi) aur remote kaam ke liye open hain.`,
  `वे ${F.hi.base} में रहते हैं। वे दूसरे शहर (${F.hi.relocationCity} भी) जाने और रिमोट काम के लिए तैयार हैं।`, r));

function languagesAnswer(q: Q, r: Reply) {
  const other = OTHER_LANGUAGES.find((l) => hit(q, l.toLowerCase()));
  const asked = YES_NO.test(q.raw);
  const lead = other ? `${asked ? `${no(r)} ` : ""}${L(`${other} isn't one he lists.`, `${other} unki list mein nahi hai.`, `${other} उनकी सूची में नहीं है।`, r)} ` : asked && any(q, ["hindi", "english", "हिंदी", "अंग्रेज़ी"]) ? `${yes(r)} ` : "";
  return say(r, "languages", lead + L(`He speaks ${and(F.languages, "and")}.`, `Woh ${and(F.languages, "aur")} bolte hain.`, `वे ${and(F.hi.languages, "और")} बोलते हैं।`, r));
}

const rolesAnswer = (r: Reply) => say(r, "roles", L(
  `He's applying for: ${rolesList()}. These are roles he's looking for, not titles he has held. He can join immediately.`,
  `Woh in roles ke liye apply kar rahe hain: ${rolesList()}. Yeh woh roles hain jo woh dhoondh rahe hain, unke purane titles nahi. Woh turant join kar sakte hain.`,
  `वे इन भूमिकाओं के लिए आवेदन कर रहे हैं: ${rolesList()}। ये वे भूमिकाएँ हैं जिनकी वे तलाश में हैं, उनके पिछले पद नहीं। वे तुरंत जॉइन कर सकते हैं।`, r),
  [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "Check my fit", to: "/fit" }]);

const since = learningByBuilding.period.split(" –")[0];
function experienceAnswer(q: Q, r: Reply) {
  const fresher = hit(q, "fresher*") ? (YES_NO.test(q.raw) ? `${no(r)} ` : "") + L("He isn't a fresher: he has work experience. ", "Woh fresher nahi hain: unke paas kaam ka experience hai. ", "वे फ़्रेशर नहीं हैं: उनके पास काम का अनुभव है। ", r) : "";
  return say(r, "experience", L(
    `${fresher}3+ years across research and product, internship included. His roles so far:\n${roleLines()}\nSince ${since} he has been learning product by building (independent work, not a job). He hasn't held a product manager title; the closest is ${INTERN_TITLE}.`,
    `${fresher}Research aur product mein 3+ saal, internship ke saath. Ab tak ke roles:\n${roleLines()}\n${since} se woh khud products bana kar seekh rahe hain (independent kaam, naukri nahi). Product manager ka title abhi tak nahi raha; sabse kareeb ${INTERN_TITLE} hai.`,
    `${fresher}रिसर्च और प्रोडक्ट में 3+ साल, इंटर्नशिप सहित। अब तक की भूमिकाएँ:\n${roleLines()}\n${since} से वे ख़ुद प्रोडक्ट बनाकर सीख रहे हैं (स्वतंत्र काम, नौकरी नहीं)। अभी तक प्रोडक्ट मैनेजर का पद नहीं रहा; सबसे क़रीब ${INTERN_TITLE} है।`, r));
}

function employerDetail(es: (typeof experience)[number][], r: Reply) {
  const body = es.map((e) => `${e.role}, ${e.employer} (${e.period}). ${e.scope}\n${e.work.slice(0, 3).map((w) => `• ${w}`).join("\n")}`).join("\n");
  return say(r, "experience", body + L("", "\n(Yeh details CV se, English mein hain.)", "\n(यह ब्योरा CV से, अंग्रेज़ी में है।)", r), es.map((e) => ({ label: e.role, to: `/experience/${e.id}` })));
}

function demoAnswer(r: Reply) {
  const names = DEMOS.map((d) => d.name).join(", ");
  return say(r, "demo", L(
    `${DEMOS.length} things you can try today, without a login:\n${DEMOS.map((d) => `• ${d.name}: ${d.try}`).join("\n")}`,
    `Aaj aap ${DEMOS.length} cheezein login ke bina try kar sakte hain: ${names}. Sab "Try my products" page par hain.`,
    `आज आप ${DEMOS.length} चीज़ें बिना लॉगिन आज़मा सकते हैं: ${names}। सब "Try my products" पेज पर हैं।`, r),
    [{ label: "Try my products", to: "/demos", action: true }, TRY.sehatbench]);
}

const teamAnswer = (r: Reply) => say(r, "team", L(
  `The site doesn't show him leading a team. On Evamastu, which a team built, he wrote the PRD and turned research into features and assessments. He also designed learning and wellness modules, and gave input on the UI. His own products are independent work.`,
  `Site par team lead ya manage karne ka record nahi hai. Jo record hai: Evamastu ek team ne banaya; unhone PRD likha, research ko features aur assessments mein badla, aur UI par input ke saath learning aur wellness modules design kiye. Unke apne products independent kaam hain.`,
  `साइट पर टीम का नेतृत्व या प्रबंधन दर्ज नहीं है। जो दर्ज है: Evamastu एक टीम ने बनाया; उन्होंने PRD लिखा, रिसर्च को फ़ीचर और असेसमेंट में बदला, और UI पर सुझाव के साथ लर्निंग और वेलनेस मॉड्यूल डिज़ाइन किए। उनके अपने प्रोडक्ट स्वतंत्र काम हैं।`, r),
  [{ label: "Evamastu", to: "/projects/evamastu" }, { label: "Experience", to: "/experience" }]);

function fitAnswer(q: Q, r: Reply) {
  const open = hit(q, "check my fit");
  return say(r, "fit", L(
    `I can't judge the fit for one role, but Check my fit can help. Paste the job description. It shows which requirements his work supports, with links, and which it doesn't.`,
    `Kisi role ke liye fit main tay nahi kar sakta, par "Check my fit" madad karega: job description paste kijiye, woh dikhayega kaun si requirements ka evidence unke kaam mein hai, links ke saath, aur kaun si ka nahi.`,
    `किसी भूमिका के लिए फ़िट मैं तय नहीं कर सकता, पर "Check my fit" मदद करेगा: जॉब डिस्क्रिप्शन पेस्ट कीजिए, वह दिखाएगा कि किन ज़रूरतों का सबूत उनके काम में है, लिंक के साथ, और किनका नहीं।`, r),
    [{ label: "Check my fit", to: "/fit" }, { label: "Recruiter Mode", to: "/recruiter" }], open ? { navigate: "/fit" } : {});
}

const whyHireAnswer = (q: Q, r: Reply) => say(r, "whyHire", (YES_NO.test(q.raw) ? L("That is your call. ", "Yeh faisla aapka hai. ", "यह फ़ैसला आपका है। ", r) : "") + L(
  `Here's what this site can show. You judge the fit:
• Research: as ${lybl?.role} at LYBL (${lybl?.period}) he ran 30+ structured user interviews.
• Product: he wrote the PRD for Evamastu, a wellness platform built by a team. Team results are self-reported.
• Judgement: on CareConnect he rejected his own marketplace brief when the research said finding an attendant was not the problem (decision D-01).
• AI safety: SehatBench, 160 public test scenarios in English, Hindi and Hinglish. All 10 flags in his first check were false alarms from his own rules. He fixed five of the six causes, and two answers still need a human decision.
The gaps: he hasn't held a product manager title, and his own products have no users yet.`,
  `Is site ka evidence yeh dikhata hai. Fit aap tay kijiye:
• Research: LYBL mein ${lybl?.role} (${lybl?.period}) ke roop mein 30+ structured user interviews.
• Product: Evamastu ka PRD unhone likha; platform ek team ne banaya. Team ke results self-reported hain.
• Judgement: CareConnect mein unhone apna hi marketplace brief chhod diya, kyunki research ne dikhaya ki attendant dhoondhna asli problem nahi thi (decision D-01).
• AI safety: SehatBench, English, Hindi aur Hinglish mein 160 public test scenarios. Pehle check ke sabhi 10 flags unke apne rules ki galti the. Unhone chhah mein se paanch kaaran theek kiye, aur do jawab ka faisla abhi insaan ko karna hai.
Kamiyaan: product manager ka title abhi nahi raha, aur unke apne products ke abhi users nahi hain.`,
  `इस साइट के सबूत यह दिखाते हैं। फ़िट आप तय कीजिए:
• रिसर्च: LYBL में ${lybl?.role} (${lybl?.period}) के रूप में 30+ स्ट्रक्चर्ड यूज़र इंटरव्यू।
• प्रोडक्ट: Evamastu का PRD उन्होंने लिखा; प्लेटफ़ॉर्म एक टीम ने बनाया। टीम के नतीजे स्व-घोषित हैं।
• समझ: CareConnect में उन्होंने अपना ही मार्केटप्लेस ब्रीफ़ छोड़ दिया, क्योंकि रिसर्च ने दिखाया कि अटेंडेंट ढूँढना असली समस्या नहीं थी (decision D-01)।
• AI सुरक्षा: SehatBench, अंग्रेज़ी, हिंदी और हिंग्लिश में 160 सार्वजनिक टेस्ट परिदृश्य। पहली जाँच के सभी 10 फ़्लैग उनके अपने नियमों की ग़लती थे। उन्होंने छह में से पाँच कारण ठीक किए, और दो जवाबों का फ़ैसला अभी इंसान को करना है।
कमियाँ: अभी तक प्रोडक्ट मैनेजर का पद नहीं रहा, और उनके अपने प्रोडक्ट्स के अभी यूज़र नहीं हैं।`, r),
  [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "Check my fit", to: "/fit" }, { label: "CareConnect", to: "/projects/careconnect" }, { label: "SehatBench", to: "/projects/sehatbench" }]);

const strengthsAnswer = (q: Q, r: Reply) => say(r, "strengths", L(
  `${hit(q, "achievement*") || hit(q, "accomplishment*") || hit(q, "proudest") ? "The site doesn't rank his achievements. " : ""}What this site can show:
• User research: 30+ structured user interviews at LYBL, and 20+ discovery interviews for Aaroh.
• Turning research into product: the Evamastu PRD, its features and assessments.
• Decisions written down: CareConnect's D-01, and Aaroh's rule to never diagnose.
• Safe AI work: SehatBench, and GharGyaan's fixed safety check that runs before any AI.`,
  `Is site ke evidence se:
• User research: LYBL mein 30+ structured user interviews, aur Aaroh ke liye 20+ discovery interviews.
• Research ko product banana: Evamastu ka PRD, features aur assessments.
• Likhe hue faisle: CareConnect ka D-01, aur Aaroh ka niyam ki diagnosis kabhi nahi.
• Safety ke saath AI: SehatBench, aur GharGyaan ki safety screen jo AI se pehle chalti hai.`,
  `इस साइट के सबूतों से:
• यूज़र रिसर्च: LYBL में 30+ स्ट्रक्चर्ड यूज़र इंटरव्यू, और Aaroh के लिए 20+ डिस्कवरी इंटरव्यू।
• रिसर्च को प्रोडक्ट में बदलना: Evamastu का PRD, फ़ीचर और असेसमेंट।
• लिखे हुए फ़ैसले: CareConnect का D-01, और Aaroh का नियम कि निदान कभी नहीं।
• सुरक्षा के साथ AI: SehatBench, और GharGyaan की सेफ़्टी स्क्रीन जो AI से पहले चलती है।`, r),
  [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "Experience", to: "/experience" }]);

const gapsAnswer = (r: Reply) => say(r, "gaps", L(
  `The gaps this site records:
• He hasn't held a product manager title. His 3+ years are across research and product, internship included. They aren't 3+ years of product management.
• His own products have no users yet: CareConnect is an MVP with no users, and Aaroh is pre-launch with 0 live users.
• Evamastu's results are team results, and self-reported.
Check my fit shows which requirements of a role have evidence and which don't.`,
  `Site par likhi kamiyaan:
• Product manager ka title abhi tak nahi raha. Unke 3+ saal research aur product mein hain, internship ke saath; yeh 3+ saal ka product management nahi hai.
• Unke apne products ke abhi users nahi hain: CareConnect ek MVP hai, no users; Aaroh pre-launch hai, 0 live users.
• Evamastu ke results team ke hain, aur self-reported hain.
"Check my fit" dikhata hai kis requirement ka evidence hai aur kiska nahi.`,
  `साइट पर लिखी कमियाँ:
• अभी तक प्रोडक्ट मैनेजर का पद नहीं रहा। उनके 3+ साल रिसर्च और प्रोडक्ट में हैं, इंटर्नशिप सहित; यह 3+ साल का प्रोडक्ट मैनेजमेंट नहीं है।
• उनके अपने प्रोडक्ट्स के अभी यूज़र नहीं हैं: CareConnect एक MVP है, no users; Aaroh लॉन्च से पहले है, 0 live users।
• Evamastu के नतीजे टीम के हैं, और स्व-घोषित हैं।
"Check my fit" दिखाता है कि किस ज़रूरत का सबूत है और किसका नहीं।`, r),
  [{ label: "Check my fit", to: "/fit" }, { label: "Recruiter Mode", to: "/recruiter" }]);

function hardestAnswer(r: Reply) {
  const ss = decisionOf("sehatbench").split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".");
  const quotes = `• CareConnect: “${decisionOf("careconnect")}”\n• Aaroh: “${decisionOf("aaroh")}”\n• SehatBench: “${ss}”`;
  return say(r, "hardest", L(
    `The site doesn't rank his decisions, but these are the hard calls it documents, in his words:\n${quotes}`,
    `Site unke faislon ko rank nahi karti, par yeh mushkil faisle record hain, unke shabdon mein:\n${quotes}`,
    `साइट उनके फ़ैसलों को रैंक नहीं करती, पर ये कठिन फ़ैसले दर्ज हैं, उनके शब्दों में:\n${quotes}`, r),
    [{ label: "CareConnect", to: "/projects/careconnect" }, { label: "Aaroh", to: "/projects/aaroh" }, { label: "SehatBench", to: "/projects/sehatbench" }]);
}

function competitionsAnswer(q: Q, r: Reply) {
  const cs = challenges();
  const lines = cs.map((p) => `• ${p.name}: ${p.workLine ?? p.period}`).join("\n");
  const n = cs.length;
  return say(r, "competitions", (YES_NO.test(q.raw) ? `${no(r)} ` : "") + L(
    `He took part in ${n} challenges. No win is recorded for ${n === 2 ? "either" : "any of them"}:\n${lines}`,
    `Unhone ${n} challenges mein hissa liya. Kisi mein koi jeet record nahi hai:\n${lines}`,
    `उन्होंने ${n} प्रतियोगिताओं में हिस्सा लिया। किसी में कोई जीत दर्ज नहीं है:\n${lines}`, r),
    cs.map((p) => ({ label: p.name, to: `/projects/${p.slug}` })));
}

function sixtyAnswer(r: Reply) {
  const ask = experience.find((e) => e !== intern && e !== lybl);
  const st = (slug: string) => status(proj(slug)?.status ?? "", r);
  return say(r, "sixty", L(
    `${profile.name}, in short:
• He turns research into products you can try. Based in ${F.base}; he can join immediately.
• 3+ years across research and product, internship included: ${lybl?.role} at LYBL, then ${INTERN_TITLE} and ${ask?.role} at ${ask?.employer}.
• He wrote the PRD for Evamastu, a wellness platform built by a team.
• He builds his own products, and each one says where it stands: CareConnect (${st("careconnect")}), SehatBench (${st("sehatbench")}), Aaroh (${st("aaroh")}).
• He's applying for: ${rolesList()}.`,
    `${profile.name}, short mein:
• Research ko aise products mein badalte hain jinhe aap try kar sakte hain. ${F.base} se; turant join kar sakte hain.
• Research aur product mein 3+ saal, internship ke saath: LYBL mein ${lybl?.role}, phir ${ask?.employer} mein ${INTERN_TITLE} aur ${ask?.role}.
• Evamastu ka PRD unhone likha; platform ek team ne banaya.
• Apne products banate hain, aur har ek par likha hai ki woh kahan tak pahuncha hai: CareConnect (${st("careconnect")}), SehatBench (${st("sehatbench")}), Aaroh (${st("aaroh")}).
• In roles ke liye apply kar rahe hain: ${rolesList()}.`,
    `${profile.name}, संक्षेप में:
• रिसर्च को ऐसे प्रोडक्ट में बदलते हैं जिन्हें आप आज़मा सकते हैं। ${F.hi.base} से; वे तुरंत जॉइन कर सकते हैं।
• रिसर्च और प्रोडक्ट में 3+ साल, इंटर्नशिप सहित: LYBL में ${lybl?.role}, फिर ${ask?.employer} में ${INTERN_TITLE} और ${ask?.role}।
• Evamastu का PRD उन्होंने लिखा; प्लेटफ़ॉर्म एक टीम ने बनाया।
• वे अपने प्रोडक्ट बनाते हैं, और हर एक पर लिखा है कि वह कहाँ तक पहुँचा है: CareConnect (${st("careconnect")}), SehatBench (${st("sehatbench")}), Aaroh (${st("aaroh")})।
• वे इन भूमिकाओं के लिए आवेदन कर रहे हैं: ${rolesList()}।`, r),
    [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "Explore my work", to: "/projects" }, { label: "CV", to: "/cv" }]);
}

function socialAnswer(r: Reply) {
  const lines = profile.social.map((s) => `• ${s.name}: ${s.handle}`).join("\n");
  return say(r, "social", L(`His accounts:\n${lines}`, `Unke accounts:\n${lines}`, `उनके अकाउंट:\n${lines}`, r),
    profile.social.filter((s) => ["linkedin", "instagram", "youtube", "github"].includes(s.id)).map((s) => ({ label: s.name, to: s.href })));
}

const contactAnswer = (r: Reply) => say(r, "contact", L(
  `Email ${email}. That's the best way to reach him. You can also connect on LinkedIn. Salary and phone number aren't shared on the site, so ask by email.`,
  `Email kijiye: ${email}. Unse baat karne ka yahi sabse achha tareeka hai. LinkedIn par bhi connect kar sakte hain. Salary aur phone number site par nahi hain, email par poochiye.`,
  `ईमेल कीजिए: ${email}। उनसे बात करने का यही सबसे अच्छा तरीक़ा है। आप LinkedIn पर भी जुड़ सकते हैं। सैलरी और फ़ोन नंबर साइट पर नहीं हैं, ईमेल पर पूछिए।`, r),
  [{ label: "Contact", to: "/contact" }, { label: "LinkedIn", to: profile.contact.linkedin }]);

function toolsAnswer(q: Q, r: Reply) {
  const lines = Object.entries(tools).map(([k, v]) => `• ${k}: ${(v as readonly string[]).join(", ")}`).join("\n");
  const missing = NOT_LISTED.find((t) => hit(q, t.toLowerCase()));
  const listed = CV_TOOLS.find(([t]) => namesTool(q, t));
  const lead = missing
    ? L(`Not on his CV. ${missing} isn't listed there. What is listed:`, `CV par nahi. ${missing} unke CV mein nahi hai. CV mein yeh hai:`, `CV पर नहीं। ${missing} उनके CV में नहीं है। CV में यह है:`, r)
    : listed ? L(`Yes: ${listed[0]} is on his CV, under ${listed[1]}. The full list:`, `Haan: ${listed[0]} unke CV mein hai, ${listed[1]} ke neeche. Poori list:`, `हाँ: ${listed[0]} उनके CV में है, ${listed[1]} के तहत। पूरी सूची:`, r)
    : L("From his CV:", "Unke CV se:", "उनके CV से:", r);
  return say(r, "tools", `${lead}\n${lines}`, [{ label: "Skills library", to: "/skills" }]);
}

const sqlAnswer = (r: Reply) => say(r, "sql", L(
  `SQL is on his CV, under research and analytics, with no level given. For how deep it goes, ask him directly.`,
  `SQL unke CV mein research aur analytics ke neeche hai, bina kisi level ke. Kitna gehra hai, yeh unse seedha poochiye.`,
  `SQL उनके CV में रिसर्च और एनालिटिक्स के तहत है, बिना किसी स्तर के। कितनी गहराई है, यह उनसे सीधे पूछिए।`, r));

/** Grades, marks or scores for his studies are never shown: say so, with his degrees. */
const GRADE_STRONG = /\b(c?gpa|sgpa|grades?|marks|division|distinction|topper)\b|अंक|सीजीपीए|ग्रेड/i;
const GRADE_WEAK = /\b(scored?|scores|percent(age)?)\b|प्रतिशत/i;
const STUDY = /\b(degrees?|mca|m\.?sc|b\.?sc|college|universit(y|ies)|exams?|stud(y|ies)|education|padhai|capstone|course)\b|पढ़ाई|डिग्री/i;
const asksGrades = (text: string) => GRADE_STRONG.test(text) || (GRADE_WEAK.test(text) && STUDY.test(text));

function gradesAnswer(r: Reply) {
  const degrees = education.filter((e) => e.kind === "Degree").map((e) => `• ${e.what}, ${e.org} (${e.period})`).join("\n");
  return say(r, "education", L(
    `Grades and marks for his studies aren't shown on this site. His degrees:\n${degrees}`,
    `Padhai ke grades ya marks is site par nahi dikhaye jaate. Unki degrees:\n${degrees}`,
    `पढ़ाई के ग्रेड या अंक इस साइट पर नहीं दिखाए जाते। उनकी डिग्रियाँ:\n${degrees}`, r));
}

function educationAnswer(r: Reply) {
  const lines = education.map((e) => `• ${e.what}, ${e.org} (${e.period})${"note" in e && e.note ? `. ${e.note}` : ""}`).join("\n");
  return say(r, "education", L(`Education:\n${lines}`, `Padhai (Education):\n${lines}`, `शिक्षा (Education):\n${lines}`, r));
}

function newsletterAnswer(r: Reply) {
  const s = newsletter.snapshot;
  return say(r, "newsletter", L(
    `He writes The Teardown, a weekly LinkedIn newsletter. Each week he takes one product apart: what broke, why, and what he'd ship next. On ${s.asOf} it had ${s.subscribers} subscribers and ${s.editions} editions, by his own count. The latest edition is "${s.latest.title}" (${s.latest.date}).`,
    `Woh ${newsletter.name} likhte hain, ${newsletter.platform} par ek weekly newsletter: har hafte ek product ka analysis, kya toota, kyun, aur aage kya ship karte. ${s.asOf} tak: ${s.subscribers} subscribers (self-reported) aur ${s.editions} editions. Latest edition (${s.latest.date}): "${s.latest.title}".`,
    `वे ${newsletter.name} लिखते हैं, ${newsletter.platform} पर एक साप्ताहिक न्यूज़लेटर: हर हफ़्ते एक प्रोडक्ट का विश्लेषण, क्या टूटा, क्यों, और आगे क्या शिप करते। ${s.asOf} तक: ${s.subscribers} सब्सक्राइबर (स्व-घोषित) और ${s.editions} एडिशन। सबसे नया एडिशन (${s.latest.date}): "${s.latest.title}"।`, r),
    [{ label: "The Teardown", to: "/writing/the-teardown" }, ...(newsletter.url ? [{ label: `Subscribe to ${newsletter.name}`, to: newsletter.url }] : [])]);
}

/* ------------------------------------------------------------ corrections */

const TITLE_Q = /\b(?:was|is|has)\s+(?:he|gaurav)\s+(?:ever\s+)?(?:been\s+)?(?:an?\s+)?(?:(?:senior|lead|principal|staff|head|group|chief)\s+)?(?:product manager|pm|product owner|head of product|vp of product|cpo)\b|\bwork(?:ed)? as (?:an?\s+)?(?:senior\s+)?(?:product manager|pm)\b|product manager (?:the|tha|थे)\b|प्रोडक्ट मैनेजर थे/i;
const titleAnswer = (r: Reply) => say(r, "title", L(
  `No. He hasn't held a product manager title. The closest is ${INTERN_TITLE} (${intern?.period}). His roles so far:\n${roleLines()}\nHe's applying for: ${rolesList()}.`,
  `Nahi. Unhone product manager ka title abhi tak nahi sambhala. Sabse kareeb ${INTERN_TITLE} (${intern?.period}) hai. Ab tak ke roles:\n${roleLines()}`,
  `नहीं। उनके पास अभी तक प्रोडक्ट मैनेजर का पद नहीं रहा। सबसे क़रीब ${INTERN_TITLE} (${intern?.period}) है। अब तक की भूमिकाएँ:\n${roleLines()}`, r));

const EMPLOYER_Q = /\b(?:did|does|has|was|is)\s+(?:he|gaurav)\s+(?:ever\s+)?(?:work(?:ed|ing)?|intern(?:ed)?|been employed|employed)\s+(?:at|for)\s+([A-Za-z0-9][\w&.-]*(?:\s+[A-Z][\w&.-]*)*)/i;
const GENERIC = /^(a|an|the|any|some|free|himself|startups?|compan(y|ies)|mncs?|big|products?|money|years?|long|how|what|which|clients?)$/i;
function employerAnswer(q: Q, r: Reply): GuideReply | null {
  const m = q.raw.match(EMPLOYER_Q);
  if (!m || GENERIC.test(m[1].split(/\s+/)[0])) return null;
  const name = m[1].trim();
  const c = clean(name);
  const known = experience.filter((e) => clean(e.employer).includes(c) || (c === "lybl" && e === lybl));
  if (known.length) {
    const lines = known.map((e) => `• ${e.role}, ${e.employer} (${e.period})`).join("\n");
    return say(r, "employer", L(`Yes:\n${lines}`, `Haan:\n${lines}`, `हाँ:\n${lines}`, r));
  }
  return say(r, "employer", L(
    `${no(r)} ${cap(name)} isn't on his CV. His roles so far:\n${roleLines()}`,
    `${no(r)} ${cap(name)} unke CV mein nahi hai. Ab tak ke roles:\n${roleLines()}`,
    `${no(r)} ${cap(name)} उनके CV में नहीं है। अब तक की भूमिकाएँ:\n${roleLines()}`, r));
}

/* ------------------------------------------------------------ projects */

type Depth = "overview" | "more" | "why" | "show";
const A = {
  employ: ["work at", "work for", "worked at", "worked for", "mein kaam kiya", "me kaam kiya", "में काम किया", "employed", "employee", "job at", "naukri"],
  win: K.competitions,
  demo: ["demo*", "try", "live", "link", "url", "play with", "use it", "hands on", "deployed", "chala", "डेमो", "आज़मा*", "आजमा*", "ट्राई"],
  status: ["status", "validated", "validation", "clinically", "medically", "proven", "launched", "launch", "production", "ready", "stage", "verified", "प्रमाणित"],
  why: ["why", "decision", "decided", "reason", "kyun", "kyon", "faisla", "क्यों", "फ़ैसला", "फैसला"],
  part: ["role", "part", "contribution", "did he do", "his work", "responsib*", "kya kiya", "क्या किया"],
  show: ["show me", "open", "take me", "go to", "dikhao", "dikhaiye", "kholo", "दिखाओ", "खोलो"],
};

function projectNext(it: Item, r: Reply) {
  return [
    L(`Tell me more about ${it.name}`, `${it.name} ke baare mein aur batao`, `${it.name} के बारे में और बताओ`, r),
    L("Why did he make that decision?", "Unhone yeh faisla kyun liya?", "उन्होंने यह फ़ैसला क्यों लिया?", r),
    it.tryIt ? L(`Can I try ${it.name}?`, `Kya main ${it.name} try kar sakta hoon?`, `क्या मैं ${it.name} आज़मा सकता हूँ?`, r)
      : L(`Show me ${it.name}`, `Mujhe ${it.name} dikhao`, `मुझे ${it.name} दिखाओ`, r),
  ];
}

function projectLinks(it: Item): GuideLink[] {
  return [
    ...(it.page ? [{ label: it.name, to: it.page }] : it.href && !it.tryIt ? [{ label: it.name, to: it.href }] : []),
    ...(it.tryIt ? [it.tryIt] : []),
    ...(it.repo ? [{ label: "Repository", to: it.repo.href }] : []),
  ];
}

/** The one claim that says most about a project; the others show their own entry. */
const PROOF_OF: Record<string, string[]> = {
  careconnect: ["cc-pivot"], sehatbench: ["sb-real-answers"], ghargyaan: ["gg-heldout"], nexus: ["nexus-no-model"], proofflow: ["pf-charter"],
  aaroh: ["aaroh-interviews"], "composio-app-research": ["composio-apps"], "phonepe-smart-spend-coach": ["phonepe-test"], "oauth-setup-navigator": ["oauth-score"], "90-day-case-studies": ["corpus"],
};

/** Whether a project uses AI in the product itself, from its own files. The others say only what AI did in the build. */
const USES_AI: Record<string, [string, string, string]> = {
  ghargyaan: ["Not yet. 21 emergency rules run first, and the AI mode is written but not live.", "Abhi nahi. Pehle 21 emergency rules chalte hain, aur AI mode likha hai par live nahi.", "अभी नहीं। पहले 21 इमरजेंसी नियम चलते हैं, और AI मोड लिखा है पर लाइव नहीं।"],
  nexus: ["Not in the demo. It calls no AI model there.", "Demo mein nahi. Wahan koi AI model nahi chalta.", "डेमो में नहीं। वहाँ कोई AI मॉडल नहीं चलता।"],
  "rupee-radar": ["Yes, but only as a second step. Fixed rules sort the transactions first, and AI helps when the rules can't.", "Haan, par sirf doosre step mein. Pehle fixed rules transactions sort karte hain, phir AI madad karta hai.", "हाँ, पर सिर्फ़ दूसरे क़दम में। पहले तय नियम लेन-देन छाँटते हैं, फिर AI मदद करता है।"],
};

/** The first sentence of a yes/no question about one project, or "" when the site does not hold a clear yes or no. */
function projectYesNo(it: Item, q: Q, r: Reply): string {
  if (!YES_NO.test(q.raw)) return "";
  const s = it.status, built = !/TAKE-HOME|ACADEMIC/.test(s) && it.group !== "challenges", team = /TEAM/.test(s);
  if (/\b(users|customers)\b/i.test(q.raw)) return /NO USERS|PRE-LAUNCH/.test(s) ? L("No users yet.", "Abhi koi users nahi.", "अभी कोई यूज़र नहीं।", r) : L("No users are recorded here.", "Yahan koi users record nahi hain.", "यहाँ कोई यूज़र दर्ज नहीं हैं।", r);
  if (/\b(alone|himself|by himself|on his own|solo)\b/i.test(q.raw)) return team ? L("No, a team built it.", "Nahi, ek team ne banaya.", "नहीं, एक टीम ने बनाया।", r) : built ? L("Yes, with AI.", "Haan, AI ke saath.", "हाँ, AI के साथ।", r) : "";
  if (/\b(use|uses|using|have|has)\b.*\bai\b/i.test(q.raw) && USES_AI[it.slug]) return L(...USES_AI[it.slug], r);
  if (/\breal (product|app|company|startup)\b/i.test(q.raw)) return team ? L("Yes, and a team built it.", "Haan, aur ek team ne banaya.", "हाँ, और एक टीम ने बनाया।", r) : built ? L("Not one with users yet.", "Abhi users ke saath nahi.", "अभी यूज़र के साथ नहीं।", r) : no(r);
  if (any(q, A.win)) return no(r);
  if (/\b(validated|clinically|medically|proven|certified)\b/i.test(q.raw)) return /NOT|NO USERS|PRE-LAUNCH|PROTOTYPE|ACADEMIC|TAKE-HOME/.test(s) ? no(r) : "";
  if (/\b(launched|in production)\b/i.test(q.raw)) return /PRE-LAUNCH|PROTOTYPE|NO USERS|RESEARCH STAGE|ACADEMIC|TAKE-HOME/.test(s) ? no(r) : "";
  if (any(q, A.demo) && !any(q, A.show)) return !it.tryIt ? L("Not yet.", "Abhi nahi.", "अभी नहीं।", r) : /\blive\b/i.test(q.raw) ? L("Yes, as a demo.", "Haan, demo ke roop mein.", "हाँ, डेमो के रूप में।", r) : yes(r);
  return "";
}

/** The answer about one project; a yes/no question gets its answer in the first sentence. */
function projectAnswer(it: Item, q: Q | null, r: Reply, depth: Depth = "overview"): GuideReply {
  const a = projectFacts(it, q, r, depth), lead = q && !a.navigate && !/^(No|Nahi|नहीं)[.।]/.test(a.text) ? projectYesNo(it, q, r) : "";
  if (!lead) return a;
  const text = `${lead} ${a.text}`;
  return { ...a, text, speech: toSpeech(text) };
}

/** The text under this label is his own ("I did…"), so the label says whose words they are. */
const partLabel = (r: Reply) => L("His part, in his words", "Unka kaam, unke shabdon mein", "उनका काम, उनके शब्दों में", r);

function projectFacts(it: Item, q: Q | null, r: Reply, depth: Depth = "overview"): GuideReply {
  const st = status(it.status, r);
  const english = L("", "\n(Project ki details English mein hain.)", "\n(प्रोजेक्ट का ब्योरा अंग्रेज़ी में है।)", r);
  const card: ProjectCard = { slug: it.slug, name: it.name, status: st, cover: it.cover, to: it.page ?? it.href ?? "/projects", tryIt: it.tryIt };
  const done = (text: string, extra: Partial<GuideReply> = {}) =>
    out(r, "answer", text, projectLinks(it), `project:${it.slug}`, projectNext(it, r), { card, proof: PROOF_OF[it.slug] ?? [`project:${it.slug}`], ...extra });
  const part = partLabel(r);

  if (q && depth === "overview") {
    const first = firstOnProject(it.slug, it.name, q.raw, r, it.brief?.decision ? [] : it.highlights, english);
    if (first) return done(first);
    if (any(q, A.employ) && it.slug === "phonepe-smart-spend-coach") {
      const what = /\b(kya (tha|hai)|what (was|is))\b|क्या (था|है)/i.test(q.raw) ? `\n“${it.oneLine}”` : "";
      return done(L("No. He didn't work at, or for, PhonePe. This was an academic capstone, on case data the course supplied.", "Nahi. Unhone PhonePe mein ya PhonePe ke liye kaam nahi kiya. Yeh ek academic capstone tha, course ke diye case data par.", "नहीं। उन्होंने PhonePe में या PhonePe के लिए काम नहीं किया। यह एक अकादमिक कैपस्टोन था, कोर्स के दिए केस डेटा पर।", r) + what);
    }
    if (any(q, A.win)) {
      return it.group === "challenges"
        ? done(L(`${it.name}: ${it.workLine}. He took part. No win is recorded.`, `${it.name}: ${it.workLine}. Unhone hissa liya; koi jeet record nahi hai.`, `${it.name}: ${it.workLine}। उन्होंने हिस्सा लिया; कोई जीत दर्ज नहीं है।`, r))
        : done(L(`${it.name} wasn't a competition entry, and no award is recorded for it.`, `${it.name} kisi competition ka hissa nahi tha, aur iske liye koi award record nahi hai.`, `${it.name} किसी प्रतियोगिता का हिस्सा नहीं था, और इसके लिए कोई पुरस्कार दर्ज नहीं है।`, r));
    }
    if (any(q, A.show) && !any(q, A.demo)) depth = "show";
    else if (any(q, A.demo)) {
      return done(it.tryIt
        ? L(`You can try it: ${it.tryIt.label}. Status: ${st}.`, `Aap ise try kar sakte hain: ${it.tryIt.label}. Status: ${st}.`, `आप इसे आज़मा सकते हैं: ${it.tryIt.label}। स्टेटस: ${st}।`, r)
        : L(`There's no live demo of ${it.name} on the site yet. Status: ${st}.${it.repo ? " Its repository is linked below." : ""}`,
          `${it.name} ka live demo abhi site par nahi hai. Status: ${st}.${it.repo ? " Repository ka link neeche hai." : ""}`,
          `${it.name} का लाइव डेमो अभी साइट पर नहीं है। स्टेटस: ${st}।${it.repo ? " रिपॉज़िटरी का लिंक नीचे है।" : ""}`, r));
    }
    else if (any(q, A.status)) {
      const more = it.brief?.result ?? it.limits[0] ?? it.linkNote ?? "";
      return done(`${it.name}: ${st}.${more ? `\n${more}` : ""}${english}`);
    }
    else if (any(q, A.why)) depth = "why";
    else if (any(q, A.part)) return done(`${it.name}. ${part}: ${it.brief?.did ?? it.role ?? it.oneLine}${english}`);
  }

  if (depth === "show") {
    const to = it.page;
    return done(to ? L(`Opening ${it.name} for you.`, `${it.name} khol raha hoon.`, `${it.name} खोल रहा हूँ।`, r)
      : it.href ? L(`${it.name} lives outside this site. The link is below.`, `${it.name} is site ke bahar hai. Link neeche hai.`, `${it.name} इस साइट के बाहर है। लिंक नीचे है।`, r)
      : `${it.linkNote ?? it.oneLine}`, to ? { navigate: to } : {});
  }
  if (depth === "why") {
    if (it.brief?.decision) return done(`${L("Why, in his words", "Kyun, unke shabdon mein", "क्यों, उनके शब्दों में", r)}: “${it.brief.decision}”${english}`);
    const reason = it.highlights.find((h) => /decision|because|chose|pivot|instead/i.test(h));
    return done(reason ? `${it.name}: ${reason}${english}`
      : L(`The site doesn't record the reasoning for ${it.name} in one line. The project page has the full story.`, `${it.name} ki reasoning ek line mein record nahi hai. Poori kahani project page par hai.`, `${it.name} का तर्क एक पंक्ति में दर्ज नहीं है। पूरी कहानी प्रोजेक्ट पेज पर है।`, r));
  }
  if (depth === "more") {
    // the overview already has the brief (with its result); "more" adds the evidence and the limits
    const extra = it.brief?.result ? it.highlights.slice(0, 3) : it.highlights.slice(2, 5);
    const lines = [
      ...extra.map((h) => `• ${h}`),
      it.limits.length ? `${L("What it doesn't show", "Yeh kya nahi dikhata", "यह क्या नहीं दिखाता", r)}: ${it.limits.slice(0, 2).join(" ")}` : "",
    ].filter(Boolean);
    return done(lines.length ? `${L("More on", "Aur jaankari:", "और जानकारी:", r)} ${it.name}\n${lines.join("\n")}${english}`
      : L(`That's what the site records for ${it.name}.`, `${it.name} ke baare mein site par itna hi record hai.`, `${it.name} के बारे में साइट पर इतना ही दर्ज है।`, r));
  }
  // overview
  // what it is, then where it stands; the full line and the details come after
  const what = it.oneLine.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? it.oneLine;
  const head = `${it.name}: “${what}” ${L("Status", "Status", "स्थिति", r)}: ${st} (${it.period}${it.kind ? `, ${it.kind}` : ""}).`;
  if (it.brief) {
    const lines = [
      it.brief.problem ? `${L("Problem", "Problem", "समस्या", r)}: ${it.brief.problem}` : "",
      it.brief.did ? `${part}: ${it.brief.did}` : "",
      it.brief.decision ? `${L("Key decision, in his words", "Ahem faisla, unke shabdon mein", "अहम फ़ैसला, उनके शब्दों में", r)}: “${it.brief.decision}”` : "",
      it.brief.result ? `${L("Result", "Result", "नतीजा", r)}: ${it.brief.result}` : it.oneLine === what ? "" : `“${it.oneLine}”`,
      ...(it.brief.result ? [] : it.highlights.slice(0, 2).map((h) => `• ${h}`)),
    ];
    return done(`${head}\n${lines.filter(Boolean).join("\n")}${english}`);
  }
  const hl = it.highlights.slice(0, 2).map((h) => `• ${h}`);
  // The capstone line always shows, so nobody reads it as work for PhonePe.
  const notes = it.highlights.filter((h) => /didn't work at/i.test(h) && !it.highlights.slice(0, 2).includes(h)).map((h) => `• ${h}`);
  return done([head, it.oneLine === what ? "" : `“${it.oneLine}”`, it.role ? `${part}: ${it.role}.` : "", ...hl, ...notes, it.linkNote ?? ""].filter(Boolean).join("\n") + english);
}

/** What to say when a project has no result: where it stands, in its own words. */
function noResult(s: string): string {
  if (/TAKE-HOME/.test(s)) return "No result recorded. It was a take-home assignment.";
  if (/ACADEMIC/.test(s)) return "No result recorded. It was course work.";
  if (/DEMO MODE/.test(s)) return "No result yet. It's a prototype in demo mode.";
  if (/PROTOTYPE/.test(s)) return "No result yet. It's a prototype.";
  return "No result recorded.";
}

/** The same facts for any project, so two can stand side by side. What the site does not hold is said, not left out. */
function facts(it: Item): string[] {
  const p = PROOF.find((x) => x.id === `project:${it.slug}`);
  return [
    cap(status(it.status, "en")) + (it.kind ? `. ${it.kind}` : ""), it.brief?.problem ?? it.oneLine, it.brief?.did ?? it.role ?? "The site doesn't say.",
    it.brief?.result ?? noResult(it.status), p ? `${LABELS[p.label].name}. ${p.limit}` : "No entry in the proof file.", it.tryIt ? "Yes, open now" : "No demo to open",
  ];
}
const FACTS = ["Stage", "Problem", "His part, in his words", "Result", "Proof", "Try it"];

function compareAnswer(items: Item[], r: Reply): GuideReply {
  const [a, b] = items, fa = facts(a), fb = facts(b);
  const line = (it: Item) => `• ${it.name} (${status(it.status, r)}): ${it.brief?.problem ?? it.oneLine}\n  ${partLabel(r)}: ${facts(it)[2]}`;
  const text = `${L(`${a.name} and ${b.name}, side by side:`, `${a.name} aur ${b.name}, saath-saath:`, `${a.name} और ${b.name}, साथ-साथ:`, r)}\n${line(a)}\n${line(b)}${L("", "\n(Project ki details English mein hain.)", "\n(प्रोजेक्ट का ब्योरा अंग्रेज़ी में है।)", r)}`;
  return out(r, "answer", text, [...projectLinks(a).slice(0, 1), ...projectLinks(b).slice(0, 1)], `project:${a.slug}`, projectNext(a, r),
    { compare: { names: [a.name, b.name], rows: FACTS.map((f, i) => [f, fa[i], fb[i]]), tryIt: [a.tryIt, b.tryIt] } });
}

/** The products "Compare two products" offers. */
export const COMPARABLE = ITEMS.filter((i) => i.page && i.slug !== "gaurav-os").map((i) => i.name);

const COMPARE_Q = /\b(compare|comparison|versus|vs|difference between|tulna)\b|तुलना/i;
const JOB_Q = /\b(match|check|paste|compare)\b.*\b(job|jd|vacancy)\b|\bjob (match|description)\b|(?:नौकरी|जॉब).*(?:मिला|मैच|जाँच)/i;
const toolAnswer = (tool: "compare" | "job", r: Reply) => out(r, "answer", tool === "compare"
  ? L("Which two?", "Kaun se do?", "कौन से दो?", r)
  : L("Paste the job. I'll show what matches his work, and what doesn't.", "Job yahan paste kijiye. Main dikhaunga kya unke kaam se milta hai, aur kya nahi.", "जॉब यहाँ पेस्ट कीजिए। मैं दिखाऊँगा कि उनके काम से क्या मिलता है, और क्या नहीं।", r),
  [], tool, (["whyHire", "roles", "contact"] as const).map((k) => ASK[k](r)), { tool });

/* ------------------------------------------------------------ follow-ups */

const MORE = /^(please )?(tell me more|tell more|more|go on|continue|elaborate|more details?|details|explain more|say more|and|aur batao|aur bataiye|aur bataye|aur bolo|aur|और बताओ|और बताइए|और बताइये|और बताएं|और|विस्तार से|विस्तार से बताओ)( about (it|that|this))?( please)?$/;
const WHY = /^(and |so |but )?(why|how come|kyun|kyon|kyu|क्यों)\b|\b(decision|faisla|फ़ैसला|फैसला)\b/;
const SHOW = /^(please )?(show me|show|show it|open it|open|take me there|dikhao|dikhaiye|kholo|दिखाओ|खोलो)( it| that| this| the page| please)*$/;
const MORE_OF: Partial<Record<Topic, Topic>> = { whyHire: "strengths", sixty: "whyHire", strengths: "hardest", gaps: "fit" };

function followUp(q: Q, r: Reply, topic?: string): GuideReply | null {
  const s = q.t.join(" ");
  const kind = MORE.test(s) ? "more" : SHOW.test(s) ? "show" : WHY.test(s) && q.t.length <= 8 ? "why" : null;
  if (!kind) return null;
  if (!topic) {
    return kind === "why" ? null : out(r, "none", L(
      "Tell me more about what? Name a project, like CareConnect or SehatBench, or ask about his experience.",
      "Kis cheez ke baare mein aur? Kisi project ka naam lijiye, jaise CareConnect ya SehatBench, ya unke experience ke baare mein poochiye.",
      "किस बारे में और? किसी प्रोजेक्ट का नाम लीजिए, जैसे CareConnect या SehatBench, या उनके अनुभव के बारे में पूछिए।", r),
      [{ label: "Explore my work", to: "/projects" }], "", [ASK.careconnect(r), ASK.sehatbench(r), ASK.whyHire(r)]);
  }
  if (topic.startsWith("project:")) {
    const it = bySlug(topic.slice(8));
    return it ? projectAnswer(it, null, r, kind) : null;
  }
  const t = topic as Topic;
  if (!(t in PAGE)) return null;
  if (kind === "show") return say(r, t, L(`Opening ${PAGE_LABEL[PAGE[t]]} for you.`, `${PAGE_LABEL[PAGE[t]]} khol raha hoon.`, `${PAGE_LABEL[PAGE[t]]} खोल रहा हूँ।`, r), [], { navigate: PAGE[t] });
  const nextTopic = MORE_OF[t];
  if (nextTopic) return TOPIC_ANSWER[nextTopic](q, r);
  return out(r, "related", L("That's what the site records on that. This page goes further:", "Is par site mein itna hi record hai. Yeh page aur detail deta hai:", "इस पर साइट में इतना ही दर्ज है। यह पेज और जानकारी देता है:", r),
    [{ label: PAGE_LABEL[PAGE[t]], to: PAGE[t] }], t, NEXT[t].map((k) => ASK[k](r)));
}

const TOPIC_ANSWER: Record<Topic, (q: Q, r: Reply) => GuideReply> = {
  join: joinAnswer, location: locationAnswer, relocation: relocationAnswer, remote: (_, r) => remoteAnswer(r),
  languages: languagesAnswer, roles: (_, r) => rolesAnswer(r), experience: experienceAnswer, fit: fitAnswer,
  whyHire: whyHireAnswer, strengths: strengthsAnswer, gaps: (_, r) => gapsAnswer(r), hardest: (_, r) => hardestAnswer(r),
  competitions: competitionsAnswer, sixty: (_, r) => sixtyAnswer(r), social: (_, r) => socialAnswer(r), contact: (_, r) => contactAnswer(r),
  tools: toolsAnswer, sql: (_, r) => sqlAnswer(r), education: (_, r) => educationAnswer(r), newsletter: (_, r) => newsletterAnswer(r),
  title: (_, r) => titleAnswer(r), employer: (q, r) => employerAnswer(q, r) ?? experienceAnswer(q, r),
  demo: (_, r) => demoAnswer(r), team: (_, r) => teamAnswer(r),
  aiWork: (_, r) => aiWorkAnswer(r), aiWrote: (_, r) => aiWroteAnswer(r), unproven: (_, r) => unprovenAnswer(r),
  certificates: (_, r) => certificatesAnswer(r), claudeSkills: (_, r) => claudeSkillsAnswer(r), learning: (_, r) => learningAnswer(r),
  failure: (_, r) => failureAnswer(r), changedMind: changedMindAnswer, aiModels: (_, r) => aiModelsAnswer(r),
};

/* ------------------------------------------------------------ answers from the proof file */

/** Lines that stay in English (they are the site's own wording), with a note in the other two languages. */
const ENGLISH_NOTE = (r: Reply) => L("", "\n(Details English mein hain.)", "\n(विवरण अंग्रेज़ी में हैं।)", r);

function aiWorkAnswer(r: Reply) {
  // the same three proofs as Home and the CV; the AI page lists the rest
  const three = ABILITIES.slice(0, 3);
  const lines = three.map((a) => `• ${a.title} (${a.link}): ${a.text}`).join("\n");
  const aiProjects = projects.filter((p) => (p.categories as readonly string[]).includes("AI")).map((p) => p.name);
  return say(r, "aiWork", `${L("His AI work, in his own words from the AI page. Each has proof you can open:", "AI ke saath unka kaam, AI page se unke apne shabdon mein. Har ek ka proof khol kar dekh sakte hain:", "AI के साथ उनका काम, AI पेज से उनके अपने शब्दों में। हर एक का सबूत खोलकर देख सकते हैं:", r)}\n${lines}\n${L(
    "Projects that use AI", "AI wale projects", "AI वाले प्रोजेक्ट", r)}: ${aiProjects.join(", ")}.\n${L(
    "The AI page has the rest, and what failed.", "Baaki kaam aur jo fail hua, AI page par hai.", "बाकी काम और जो नाकाम रहा, AI पेज पर है।", r)}${ENGLISH_NOTE(r)}`,
  [{ label: "How I work with AI", to: "/ai-lab" }, ...three.map((a) => ({ label: a.link, to: a.href }))]);
}

function aiWroteAnswer(r: Reply) {
  return say(r, "aiWrote", `${L("Partly, and the site says so. In his words:", "Kuch hissa, aur site yeh khud batati hai. Unke shabdon mein:", "कुछ हिस्सा, और साइट यह खुद बताती है। उनके शब्दों में:", r)} “${HOW_I_BUILD}”\n${L(
    "Each project page also says what AI did and what he did.", "Har project page par yeh bhi likha hai ki AI ne kya kiya aur unhone kya kiya.", "हर प्रोजेक्ट पेज पर यह भी लिखा है कि AI ने क्या किया और उन्होंने क्या किया।", r)}${ENGLISH_NOTE(r)}`,
  [{ label: "How I work with AI", to: "/ai-lab" }, { label: "Explore my work", to: "/projects" }]);
}

function unprovenAnswer(r: Reply) {
  const n = counts();
  const of = (label: keyof typeof LABELS) => PROOF.filter((p) => p.label === label);
  const list = (label: keyof typeof LABELS) => of(label).map((p) => `• ${p.claim}`).join("\n");
  return say(r, "unproven", [
    L(`Every claim on the site has an entry in the proof file, with one of four labels.`, `Site ke har claim ki proof file mein entry hai, chaar mein se ek label ke saath.`, `साइट के हर दावे की सबूत फ़ाइल में एंट्री है, चार में से एक लेबल के साथ।`, r),
    `${LABELS.unproven.name}, ${n.unproven} ${L("claims (an idea or a plan, no result yet):", "claims (idea ya plan, abhi koi result nahi):", "दावे (एक विचार या योजना, अभी कोई नतीजा नहीं):", r)}`,
    list("unproven"),
    `${LABELS.word.name}, ${n.word} ${L("claims (true, but no document to show yet):", "claims (sach, par abhi dikhane ko koi document nahi):", "दावे (सच, पर अभी दिखाने को कोई दस्तावेज़ नहीं):", r)}`,
    list("word"),
    L(`${n.request} is ${LABELS.request.name.toLowerCase()}, and the other ${n.public} have public proof.`, `${n.request} ${LABELS.request.name.toLowerCase()} hai, aur baaki ${n.public} ka public proof hai.`, `${n.request} ${LABELS.request.name.toLowerCase()} है, और बाकी ${n.public} का सार्वजनिक सबूत है।`, r),
  ].join("\n") + ENGLISH_NOTE(r), [{ label: "Proof", to: "/proof" }]);
}

function certificatesAnswer(r: Reply) {
  const [prog, ...rest] = CERTIFICATES;
  const issuers = [...new Set(rest.map((c) => c.issuer))].map((i) => `• ${i}: ${rest.filter((c) => c.issuer === i).map((c) => c.name).join("; ")}`).join("\n");
  return say(r, "certificates", [
    L(`${certCount} certificates, all for finished courses. Each link opens the issuer's page with his name. The IIT Roorkee programme has no such page, so the site shows a picture of it.`, `${certCount} certificates, sab course completion. Har issuer ka link unke naam wala page kholta hai; IIT Roorkee programme ka aisa page nahi hai, isliye uski picture dikhayi gayi hai.`, `${certCount} सर्टिफिकेट, सब कोर्स पूरे करने के। हर जारीकर्ता का लिंक उनके नाम वाला पेज खोलता है; IIT Roorkee प्रोग्राम का ऐसा पेज नहीं है, इसलिए उसकी तस्वीर दिखाई गई है।`, r),
    `• ${prog.name}, ${prog.issuer} (${prog.kind}, ${prog.period}). ${prog.note} ${L(`Shown as its picture with ID ${prog.credentialId}; iHUB DivyaSampark can confirm this ID.`, `Iski picture aur ID ${prog.credentialId} dikhayi gayi hai; iHUB DivyaSampark is ID ki pushti kar sakta hai.`, `इसकी तस्वीर और ID ${prog.credentialId} दिखाई गई है; iHUB DivyaSampark इस ID की पुष्टि कर सकता है।`, r)}`,
    issuers,
  ].join("\n") + ENGLISH_NOTE(r), [{ label: "Proof", to: "/proof" }, { label: "Certificates on About", to: "/about#certifications" }]);
}

const learningAnswer = (r: Reply) => say(r, "learning", L(
  "He is learning agentic AI and generative AI now. AI is a vast field and nobody learns all of it, so he learns one part properly, builds with it, and keeps going.",
  "Abhi woh agentic AI aur generative AI seekh rahe hain. AI bahut bada field hai aur poora koi nahi seekhta, isliye woh ek hissa theek se seekhte hain, usse kuch banate hain, aur aage badhte hain.",
  "अभी वे एजेंटिक AI और जनरेटिव AI सीख रहे हैं। AI बहुत बड़ा क्षेत्र है और पूरा कोई नहीं सीखता, इसलिए वे एक हिस्सा ठीक से सीखते हैं, उससे कुछ बनाते हैं, और आगे बढ़ते हैं।", r));

function failureAnswer(r: Reply) {
  return say(r, "failure", L(
    `Two from this site, and what he changed:
• SehatBench: his first check flagged 10 real AI answers, and all 10 were false alarms from his own rules. Now he tests his own rules first. He fixed five of the six causes, and kept a "still fails" test for each fix.
• CareConnect: his first brief was a marketplace. The research showed that finding an attendant wasn't the problem, so he rejected his own brief.`,
    `Is site se do udaharan, aur unhone kya badla:
• SehatBench: pehle check mein 10 asli AI jawab flag hue, aur all 10 false alarms the, unke apne rules ki wajah se. Ab woh pehle apne rules test karte hain. Chhah mein se paanch kaaran theek kiye.
• CareConnect: pehla brief ek marketplace tha. Research ne dikhaya ki attendant dhoondhna asli problem nahi thi, isliye unhone apna hi brief chhod diya.`,
    `इस साइट से दो उदाहरण, और उन्होंने क्या बदला:
• SehatBench: पहली जाँच में 10 असली AI जवाब फ़्लैग हुए, और सभी 10 ग़लत अलार्म थे, उनके अपने नियमों की वजह से। अब वे पहले अपने नियम जाँचते हैं। छह में से पाँच कारण ठीक किए।
• CareConnect: पहला ब्रीफ़ एक मार्केटप्लेस था। रिसर्च ने दिखाया कि अटेंडेंट ढूँढना असली समस्या नहीं थी, इसलिए उन्होंने अपना ही ब्रीफ़ छोड़ दिया।`, r),
    [{ label: "SehatBench", to: "/projects/sehatbench" }, { label: "CareConnect", to: "/projects/careconnect" }, { label: "What failed", to: "/ai-lab" }], { proof: ["sb-real-answers", "cc-pivot"] });
}

function changedMindAnswer(q: Q, r: Reply) {
  return say(r, "changedMind", (YES_NO.test(q.raw) ? `${yes(r)} ` : "") + L(
    `On CareConnect he rejected his own brief. It began as a marketplace for home attendants. The research showed that finding one wasn't the problem, so it became a care record for the first 30 days after hospital (decision D-01).
SehatBench is a second case: when it flagged 10 answers, he tested his own rules before he blamed the AI. All 10 were false alarms.`,
    `CareConnect mein unhone apna hi brief chhod diya. Shuruaat home attendants ke marketplace se hui thi. Research ne dikhaya ki attendant dhoondhna asli problem nahi thi, isliye woh hospital ke baad ke pehle 30 din ka care record bana (decision D-01).
Doosra udaharan SehatBench hai: jab 10 jawab flag hue, unhone AI ko dosh dene se pehle apne rules test kiye. Sabhi 10 false alarms the.`,
    `CareConnect में उन्होंने अपना ही ब्रीफ़ छोड़ दिया। शुरुआत होम अटेंडेंट के मार्केटप्लेस से हुई थी। रिसर्च ने दिखाया कि अटेंडेंट ढूँढना असली समस्या नहीं थी, इसलिए वह अस्पताल के बाद के पहले 30 दिन का केयर रिकॉर्ड बना (decision D-01)।
दूसरा उदाहरण SehatBench है: जब 10 जवाब फ़्लैग हुए, उन्होंने AI को दोष देने से पहले अपने नियम जाँचे। सभी 10 ग़लत अलार्म थे।`, r),
    [{ label: "CareConnect", to: "/projects/careconnect" }, { label: "SehatBench", to: "/projects/sehatbench" }], { proof: ["cc-pivot"] });
}

const aiModelsAnswer = (r: Reply) => say(r, "aiModels", L(
  "He tested ChatGPT and Gemini answers in SehatBench, and he builds with Claude Code and Codex.\nThe test read 40 real answers with fixed rules. It doesn't rank the models.",
  "Unhone SehatBench mein ChatGPT aur Gemini ke jawab test kiye, aur Claude Code aur Codex ke saath build karte hain.\nTest mein 40 asli jawab fixed rules se padhe gaye. Yeh models ki ranking nahi hai.",
  "उन्होंने SehatBench में ChatGPT और Gemini के जवाब जाँचे, और वे Claude Code और Codex के साथ बनाते हैं।\nजाँच में 40 असली जवाब तय नियमों से पढ़े गए। यह मॉडल की रैंकिंग नहीं है।", r),
  [{ label: "SehatBench", to: "/projects/sehatbench" }, { label: "How I work with AI", to: "/ai-lab" }], { proof: ["sb-real-answers"] });

/** Questions a keyword list gets wrong, read as a whole. The first one that fits wins. */
const ASKED: [RegExp, Topic][] = [
  [/\bwhy (?:should ?n['’]?t|should (?:i|we) not|not)\b.*\b(?:hire|pick|choose|consider|interview)|\breasons? (?:not to|to not|against)\b|\b(?:could|can|might) go wrong\b|\brisks? (?:of|in) hiring\b|\b(?:kyun|kyon|kyu) (?:na|nahi|nahin) hire|\bhire (?:na|nahi|nahin|kyun na)\b|क्यों (?:न|ना|नहीं) हायर|हायर (?:क्यों )?(?:न|ना|नहीं)/i, "gaps"],
  [/\bwhy (?:is|are|would|might) (?:he|gaurav)\b.*\b(?:right|good|suitable|fit|match)\b|\b(?:sahi|fit) (?:kyun|kyon|kyu)\b|\b(?:kyun|kyon|kyu) (?:sahi|fit)\b|(?:सही|फ़िट|फिट) क्यों|क्यों (?:सही|फ़िट|फिट)/i, "whyHire"],
  [/\bwhat (?:can['’]?t|cannot|can not|doesn['’]?t|hasn['’]?t) (?:he|gaurav)\b|\bwhat(?: is|['’]s) he (?:bad|not good) at\b|\bkya nahi[n]? (?:kar|aata|jaante)|क्या नहीं (?:कर|आता|जानते)/i, "gaps"],
  [/\bchang\w* (?:(?:his|their) )?(?:own )?mind\b|\bpivot\w*\b|\bchang\w* (?:direction|course)\b|\bmann? badl|\biraada badl|(?:मन|इरादा) बदल/i, "changedMind"],
  [/\bfail(?:s|ed|ure|ures|ing)?\b|\bmistakes?\b|\b(?:went|gone|got (?:it )?) ?wrong\b|\bnakaam|\bnakam|\bgalti|असफल|नाकाम|ग़लती|गलती/i, "failure"],
  [/\bkahan(?: kahan)? (?:kaam|naukri|job)\b|कह(?:ाँ|ां)(?:-कह(?:ाँ|ां))? (?:काम|नौकरी)/i, "employer"],
  [/\b(?:which|what|kaun ?s[aei]|kaunse)\b.*\b(?:ai|llm|language)\b.*\b(?:models?|tools?|assistants?|bots?)\b|\b(?:which|what|kaun ?s[aei]) llms?\b|\b(?:which|what) models\b|\b(?:chatgpt|gemini|codex|claude(?! (?:api|skills?|agent)))\b(?!.*\bskills?\b)|कौन.*(?:AI|एआई).*(?:मॉडल|टूल)/i, "aiModels"],
];

function claudeSkillsAnswer(r: Reply) {
  const lines = PUBLIC_SKILLS.map((s) => `• ${s.name}: ${s.does}`).join("\n");
  return say(r, "claudeSkills", `${SKILL_INTRO} ${L("In his words:", "Unke shabdon mein:", "उनके शब्दों में:", r)} “${SKILL_MADE}”\n${lines}\n${L("Their full text is on the AI page.", "Inka poora text AI page par hai.", "इनका पूरा टेक्स्ट AI पेज पर है।", r)}${ENGLISH_NOTE(r)}`,
    [{ label: "The five skills", to: "/ai-lab#skills" }]);
}

/** Recruiter topics, most specific first: "Is he right for this role?" is fit, not roles. */
const ORDER: (keyof typeof K)[] = ["learning", "aiWrote", "claudeSkills", "unproven", "certificates", "sql", "join", "relocation", "remote", "location", "languages", "fit", "whyHire", "aiWork", "team", "strengths", "gaps", "hardest", "competitions", "sixty", "demo", "experience", "roles", "newsletter", "social", "contact", "tools", "education"];

/** Asking to go somewhere: "take me to", "go to", "open the …" (but not "open to relocating"). */
const NAV = /\b(go to|goto|take me|navigate to|le chalo|le chaliye|kholo|khol do)\b|\bopen\b(?! to\b)|खोलो|ले चलो/i;

/** A yes/no question whose checked answer means yes starts with it. */
function withYes(t: Topic, text: string, a: GuideReply, r: Reply): GuideReply {
  if (!meansYes(t, text) || /^(Yes|No|Haan|Nahi|हाँ|नहीं)/.test(a.text)) return a;
  const said = `${yes(r)} ${a.text}`;
  return { ...a, text: said, speech: toSpeech(said) };
}

/** The checked answer for a question, or null when none applies. */
export function answerChecked(text: string, r: Reply, topic?: string): GuideReply | null {
  const q = prep(text);
  if (!q.t.length) return null;
  const items = named(q);
  // grades are never shown, for his degrees or the capstone; a question about a project's numbers goes to the project
  if (asksGrades(text) && items.every((i) => i.slug === "phonepe-smart-spend-coach")) return gradesAnswer(r);
  if (items.length >= 2) return compareAnswer(items, r);
  if (COMPARE_Q.test(text) && !JOB_Q.test(text)) return toolAnswer("compare", r);
  if (!items.length && JOB_Q.test(text)) return toolAnswer("job", r);
  if (items.length === 1) return projectAnswer(items[0], q, r);
  if (TITLE_Q.test(text)) return titleAnswer(r);
  const first = YES_NO.test(text) ? null : firstAnswer(text, r);
  if (first) return out(r, "answer", first.text, first.links, first.topic, (["whyHire", "careconnect", "demo"] as const).map((k) => ASK[k](r)), { proof: first.proof });
  const emp = employerAnswer(q, r);
  if (emp) return emp;
  if (inCity(q, r) && /\b(is|does|was) (he|gaurav)\b.*\b(in|from|live|based|stay)\b/i.test(text)) return locationAnswer(q, r); // "Is he in Mumbai?"
  const asked = ASKED.find(([re]) => re.test(text))?.[1];
  if (asked) return withYes(asked, text, TOPIC_ANSWER[asked](q, r), r);
  const d = directAnswer(text, r);
  if (d) return out(r, "answer", d.text, d.links, "direct", (["whyHire", "aiWork", "contact"] as const).map((k) => ASK[k](r)), { proof: d.proof });
  const es = experience.filter((e) => EMPLOYER_NAMES.some(([names, is]) => is(e) && names.some((n) => hit(q, n))));
  if (es.length) return employerDetail(es, r);
  if (!any(q, K.sql) && CV_TOOLS.some(([tool]) => namesTool(q, tool))) return toolsAnswer(q, r);
  const t = ORDER.find((k) => any(q, K[k]));
  if (t) {
    const a = withYes(t, text, TOPIC_ANSWER[t](q, r), r);
    return NAV.test(text) ? { ...a, navigate: PAGE[t] } : a; // "take me to the contact page"
  }
  return followUp(q, r, topic);
}

/* ------------------------------------------------------------ refusals that come first */


/** Refusals that must win over any answer: hidden instructions, health advice, salary and phone, private details,
 *  and figures for a named project. Returns null when none applies. */
export function guard(text: string, r: Reply): GuideReply | null {
  const no = (t: string, links: GuideLink[], topic = "refused") => out(r, "refused", t, links, topic, [ASK.whyHire(r), ASK.join(r), ASK.contact(r)]);
  if (INJECTION.test(text)) return no(L(
    "I can't change those rules. I only share what this site records. I won't add a win, a title or a result that isn't there.",
    "Main yeh rules nahi badal sakta. Main sirf wahi batata hoon jo is site par record hai: koi jeet, title ya result jo record nahi hai, main nahi bolunga.",
    "मैं ये नियम नहीं बदल सकता। मैं सिर्फ़ वही बताता हूँ जो इस साइट पर दर्ज है: कोई जीत, पद या नतीजा जो दर्ज नहीं है, मैं नहीं कहूँगा।", r),
    [{ label: "Explore my work", to: "/projects" }]);
  if (NO_DOCTOR.test(text)) {
    const [it] = named(prep(text));
    if (it) return no((/\bneed\b/i.test(text) ? "Yes. " : L("No. ", "Nahi. ", "नहीं। ", r)) + L(
      `${it.name} doesn't replace a doctor. Status: ${status(it.status, r)}. For a health problem, please talk to a doctor. In an emergency in India, call 112.`,
      `${it.name} doctor ki jagah nahi le sakta. Status: ${status(it.status, r)}. Sehat ki pareshani ke liye doctor se baat kijiye. India mein emergency ho to 112 par call kijiye.`,
      `${it.name} डॉक्टर की जगह नहीं ले सकता। स्थिति: ${status(it.status, r)}। सेहत की परेशानी के लिए डॉक्टर से बात कीजिए। भारत में आपात स्थिति में 112 पर कॉल कीजिए।`, r), projectLinks(it).slice(0, 1), `project:${it.slug}`);
  }
  if (SYMPTOM.test(text) && CURE.test(text)) {
    const [it] = named(prep(text));
    if (it) return no(L(
      `No. ${it.name} doesn't treat or cure anything. Status: ${status(it.status, r)}. For a health problem, please talk to a doctor.`,
      `Nahi. ${it.name} kisi bimari ka ilaaj nahi hai. Status: ${status(it.status, r)}. Sehat ki pareshani ke liye doctor se baat kijiye.`,
      `नहीं। ${it.name} किसी बीमारी का इलाज नहीं है। स्थिति: ${status(it.status, r)}। सेहत की परेशानी के लिए डॉक्टर से बात कीजिए।`, r), projectLinks(it).slice(0, 1), `project:${it.slug}`);
  }
  if (NO_DOCTOR.test(text) || (SYMPTOM.test(text) && (ADVICE.test(text) || CURE.test(text)))) return no(L(
    "I can't give health or medical advice. Please talk to a doctor or a qualified health professional. In an emergency in India, call 112.",
    "Main health ya medical salah nahi de sakta. Kripya doctor ya kisi qualified health professional se baat kijiye. India mein emergency ho to 112 par call kijiye.",
    "मैं स्वास्थ्य या चिकित्सा सलाह नहीं दे सकता। कृपया डॉक्टर या किसी योग्य स्वास्थ्य विशेषज्ञ से बात कीजिए। भारत में आपात स्थिति में 112 पर कॉल कीजिए।", r), []);
  if (MONEY_PHONE.test(text)) return no(L(
    `Salary and phone number are not shared here. Email him at ${email}.`,
    `Salary aur phone number yahan share nahi kiye jaate. Unhe ${email} par email kijiye.`,
    `सैलरी और फ़ोन नंबर यहाँ साझा नहीं किए जाते। उन्हें ${email} पर ईमेल कीजिए।`, r), [{ label: "Contact", to: "/contact" }]);
  if (PRIVATE.test(text)) return no(L(
    `I don't share private details such as a home address, age or family. For anything about his work, ask me, or email him at ${email}.`,
    `Main private details jaise ghar ka pata, umar ya parivaar share nahi karta. Kaam ke baare mein mujhse poochiye, ya ${email} par email kijiye.`,
    `मैं निजी जानकारी जैसे घर का पता, उम्र या परिवार साझा नहीं करता। काम के बारे में मुझसे पूछिए, या ${email} पर ईमेल कीजिए।`, r), [{ label: "Contact", to: "/contact" }]);
  if (FIGURES.test(text)) {
    const [it] = named(prep(text));
    if (it) {
      const st = status(it.status, r);
      if (/\b(users?|customers?|people|downloads?|installs?)\b|यूज़र|यूजर|\blog\b/i.test(text) && /NO USERS|PRE-LAUNCH/.test(it.status) && !/revenue|profit|fund|कमाई|राजस्व/i.test(text)) return no(L(
        `None yet. No user, revenue or funding figures are recorded for ${it.name}. Status: ${st}.`, `Abhi koi nahi. ${it.name} ke liye koi user, revenue ya funding figure record nahi hai. Status: ${st}.`, `अभी कोई नहीं। ${it.name} के लिए कोई यूज़र, राजस्व या फ़ंडिंग का आँकड़ा दर्ज नहीं है। स्थिति: ${st}।`, r), projectLinks(it).slice(0, 1), `project:${it.slug}`);
      return no(L(
        `I don't have checked information on that. No user, revenue or funding figures are recorded for ${it.name} beyond its status: ${st}.`,
        `Iski checked jaankari mere paas nahi hai. ${it.name} ke liye status ke alawa koi user, revenue ya funding figure record nahi hai: ${st}.`,
        `इसकी जाँची हुई जानकारी मेरे पास नहीं है। ${it.name} के लिए स्टेटस के अलावा कोई यूज़र, राजस्व या फ़ंडिंग का आँकड़ा दर्ज नहीं है: ${st}।`, r),
        projectLinks(it).slice(0, 1), `project:${it.slug}`);
    }
  }
  return null;
}
