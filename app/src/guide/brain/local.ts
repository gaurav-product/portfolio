/**
 * The local brain: grounded, deterministic and on-device. It never composes new
 * facts. Every name, status, role, date and figure below is read from the
 * portfolio's content modules at runtime, and anything those modules do not
 * contain is answered with the refusal line. Questions about figures the
 * portfolio does not hold (revenue, users, salary, clinical validation…) are
 * refused before anything else is matched, exactly like Ask Gaurav.
 */
import { ask } from "~/lib/ask";
import { NO_EVIDENCE_TERMS } from "~/content/kb";
import { hasTerm } from "~/lib/text";
import { profile } from "~/content/profile";
import { projects } from "~/content/projects";
import { experience, education, tools } from "~/content/experience";
import { newsletter } from "~/content/newsletter";
import { ventures, VENTURES_NOTE, MODEL_NOTE } from "~/content/ventures";
import { worlds, type Cluster } from "~/content/universe";
import type { Block } from "~/content/types";
import type { Reply } from "../lang";
import type { Brain, GuideLink, GuideReply } from "./types";
import { status, lc, toSpeech } from "./words";
import { YES_NO, yes } from "./direct";
import { pageAsked } from "../pages";
import { answerChecked, guard, defaultNext, recruiterNext } from "./checked";

export const REFUSAL: Record<Reply, string> = {
  en: "I don't have checked information on that. You can ask Gaurav directly.",
  hinglish: "Iski checked jaankari mere paas nahi hai. Aap Gaurav se seedha pooch sakte hain.",
  hi: "इसकी जाँची हुई जानकारी मेरे पास नहीं है। आप गौरव से सीधे पूछ सकते हैं।",
};

export const GREETING: Record<Reply, string> = {
  en: "Hi, I'm OS.\nI know Gaurav's work, and I show the proof. English, Hindi and Hinglish.",
  hinglish: "Namaste, main OS hoon.\nMain Gaurav ka kaam jaanta hoon, aur proof dikhata hoon. English, Hindi aur Hinglish.",
  hi: "नमस्ते, मैं OS हूँ।\nमैं गौरव का काम जानता हूँ, और सबूत दिखाता हूँ। अंग्रेज़ी, हिंदी और हिंग्लिश।",
};

/** Plain text for display and speech from the portfolio's content blocks. */
export function blocksToText(blocks: Block[]): string {
  return blocks.map((b) =>
    "p" in b ? b.p : "ul" in b ? b.ul.map((x) => `• ${x}`).join("\n") : "ol" in b ? b.ol.map((x, i) => `${i + 1}. ${x}`).join("\n") :
    "note" in b ? `Note: ${b.note}` : "flow" in b ? b.flow.join(" → ") : "kv" in b ? b.kv.map(([k, v]) => `${k}: ${v}`).join("\n") :
    "quote" in b ? `“${b.quote}”` : "table" in b ? b.table.rows.map((r) => r.join(" — ")).join("\n") : "").filter(Boolean).join("\n");
}
export { toSpeech };

const PAGES: { keys: RegExp; to: string; label: string; also?: GuideLink }[] = [
  ...projects.map((p) => ({ keys: new RegExp(`\\b${p.name.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").slice(0, 2).join(" ")}\\b|${p.slug.replace(/-/g, "[ -]?")}`, "i"), to: `/projects/${p.slug}`, label: p.name })),
  { keys: /\b(project )?worlds?\b|\bbuildings?\b/i, to: "/worlds", label: "the project worlds" },
  { keys: /\b(projects?|work|portfolio)\b|प्रोजेक्ट/i, to: "/projects", label: "Explore my work" },
  { keys: /\bcase stud(y|ies)\b/i, to: "/case-studies", label: "Case studies" },
  { keys: /\b(experience|career|jobs?)\b|अनुभव/i, to: "/experience", label: "Experience" },
  { keys: /\babout\b|परिचय/i, to: "/about", label: "About" },
  { keys: /\bcontact\b|संपर्क/i, to: "/contact", label: "Contact" },
  { keys: /\b(cv|resume|résumé)\b/i, to: "/cv", label: "CV" },
  { keys: /\brecruiter\b/i, to: "/recruiter", label: "Recruiter Mode" },
  { keys: /\bresearch\b/i, to: "/case-studies", label: "Case studies" },
  { keys: /\b(ai lab|lab)\b/i, to: "/ai-lab", label: "AI Lab" },
  ...ventures.map((v) => ({ keys: new RegExp(v.name.replace(/ /g, "[ -]?"), "i"), to: `/ventures/${v.slug}`, label: `${v.name} (concept)`, also: { label: `Visit ${v.name} in 3D`, to: `/ventures/${v.slug}/world`, action: true } })),
  { keys: /\b(emerging ventures?|ventures?|concepts? in development)\b/i, to: "/ventures", label: "Emerging Ventures" },
  { keys: /\b(earth|globe)\b|पृथ्वी|अर्थ/i, to: "/universe?at=earth", label: "the 90 case studies on the 3D Earth" },
  { keys: /\b(universe|solar system|planets?)\b|सौर/i, to: "/universe", label: "the Gaurav.OS solar system" },
  { keys: /\bexplore( mode)?\b|\b3d\b|\bcity\b/i, to: "/explore", label: "Explore Mode" },
  { keys: /\bskills?\b/i, to: "/skills", label: "Skills library" },
  { keys: /\bproduct thinking\b|\btools?\b/i, to: "/product-thinking", label: "Product Thinking" },
  { keys: /\b(newsletter|teardown)\b.*\b3d\b|\b3d\b.*\b(newsletter|teardown)\b/i, to: "/writing/the-teardown/3d", label: `${newsletter.name} in 3D` },
  { keys: /\bnewsletter\b|\bteardown\b/i, to: "/writing/the-teardown", label: newsletter.name, also: { label: "See it in 3D", to: "/writing/the-teardown/3d", action: true } },
];
const NAV_VERB = /\b(open|go to|goto|take me|show me|navigate|le chalo|le chaliye|kholo|khol do|dikhao|dikhaiye)\b|खोलो|दिखाओ|ले चलो/i;

const has = (t: string, re: RegExp) => re.test(t);
const L = (en: string, hinglish: string, hi: string, r: Reply) => (r === "en" ? en : r === "hinglish" ? hinglish : hi);
const reply = (r: Reply, kind: GuideReply["kind"], text: string, links: GuideLink[] = [], extra: Partial<GuideReply> = {}): GuideReply =>
  ({ text, speech: toSpeech(text), lang: r, kind, links, source: "local", ...extra });

/** Intent answers built from content modules. Returns null when no intent applies. */
function intent(q: string, r: Reply): GuideReply | null {
  const t = q.toLowerCase();
  const live = projects.filter((p) => p.kind !== "research");

  // explicit language switch
  if (/^(please )?(speak|talk|reply|answer|bolo|baat karo)?\s*(in )?(hindi|english)( please| mein| me| main| mein bolo)?[.!]*$/i.test(q.trim()) || /^(हिंदी|हिन्दी|अंग्रेज़ी)( में)?( बोलो)?$/.test(q.trim()))
    return reply(r, "answer", L("Sure, I'll reply in English.", "Theek hai, ab main Hinglish mein jawab dunga.", "ठीक है, अब मैं हिंदी में जवाब दूँगा।", r));

  // Product Universe clusters: "show me Gaurav's healthcare projects", "explore the AI projects"
  const CL: [RegExp, Cluster][] = [[/\bhealth ?(care|tech)?\b|हेल्थ/i, "Healthcare"], [/\b(ai|artificial intelligence)\b/i, "AI"], [/\b(fintech|finance|money|payments?)\b/i, "Fintech"]];
  const cl = /\b(projects?|work|builds?|products?)\b|प्रोजेक्ट/i.test(q) ? CL.find(([re]) => re.test(q)) : undefined;
  if (cl && !/\b(experience|skills?)\b/i.test(q)) {
    // the projects' own categories, so no project is left out; fintech has no category of its own, so its worlds stand in
    const cat = cl[1] === "Fintech" ? null : (cl[1] as string);
    const items = cat
      ? projects.filter((p) => (p.categories as readonly string[]).includes(cat)).map((p) => ({ name: p.name, what: "", st: p.status, to: `/projects/${p.slug}` }))
      : worlds.filter((d) => d.cluster === cl[1]).map((d) => ({ name: d.name, what: `: ${lc(d.category)}`, st: d.status, to: d.worldPath }));
    const lines = items.map((d) => `• ${d.name}${d.what} (${status(d.st, r)})`).join("\n");
    const name = { Healthcare: ["healthcare", "healthcare", "हेल्थकेयर"], AI: ["AI", "AI", "AI"], Fintech: ["fintech", "fintech", "फ़िनटेक"] }[cl[1] as "Healthcare" | "AI" | "Fintech"];
    const built = YES_NO.test(q) && /\b(built|build|made|make|created)\b/i.test(q) && items.length ? `${yes(r)} ` : "";
    return reply(r, "answer", built + L(`His ${name[0]} work, each with its real status:\n${lines}`, `Unka ${name[1]} kaam, asli status ke saath:\n${lines}`, `उनका ${name[2]} काम, हर एक अपने असली स्टेटस के साथ:\n${lines}`, r),
      items.map((d) => ({ label: d.name, to: d.to })).slice(0, 4));
  }

  // Emerging Ventures: concepts, never presented as built products
  const vt = ventures.find((v) => new RegExp(v.name.replace(/ /g, "[ -]?"), "i").test(q));
  if (vt && !NAV_VERB.test(q)) {
    return reply(r, "answer", L(
      `${vt.name} is a ${vt.status.toLowerCase()} (${vt.category}): “${vt.vision}” ${vt.solution} ${VENTURES_NOTE} Business-model ideas are ${MODEL_NOTE.toLowerCase()}`,
      `${vt.name} abhi sirf ek idea hai (${vt.category}): “${vt.vision}” Yeh bana nahi hai, aur iske koi users nahi hain.`,
      `${vt.name} एक शुरुआती कॉन्सेप्ट है (${vt.category}): “${vt.vision}” यह अभी बना नहीं है, लॉन्च नहीं हुआ और वैलिडेट नहीं हुआ है।`, r),
      [{ label: "Read the concept", to: `/ventures/${vt.slug}` }, { label: `Visit ${vt.name} in 3D`, to: `/ventures/${vt.slug}/world`, action: true }]);
  }
  if (/\b(emerging ventures?|ventures?|startup (ideas?|concepts?)|concepts?|what('?s| is) next|next chapter)\b/i.test(q) && !NAV_VERB.test(q)) {
    const lines = ventures.map((v) => `• ${v.name}: ${v.category} — “${v.vision}”`).join("\n");
    return reply(r, "answer", L(`Two ideas on paper. Neither is built or tested yet:\n${lines}`, `Do ideas abhi sirf kaagaz par hain. Dono bane ya test nahi hue:\n${lines}`, `दो आइडिया अभी सिर्फ़ काग़ज़ पर हैं। दोनों बने या जाँचे नहीं गए:\n${lines}`, r),
      [{ label: "Emerging Ventures", to: "/ventures" }, ...ventures.map((v) => ({ label: v.name, to: `/ventures/${v.slug}` }))]);
  }

  // navigation: "open RupeeRadar", "take me to the CV"
  if (has(t, NAV_VERB) || has(q, NAV_VERB)) {
    const page = PAGES.find((p) => p.keys.test(q));
    if (page) return reply(r, "answer", L(`Opening ${page.label} for you.`, `${page.label} khol raha hoon.`, `${page.label} खोल रहा हूँ।`, r), [{ label: page.label, to: page.to }, ...(page.also ? [page.also] : [])], { navigate: page.to });
  }

  // greetings and identity
  if (/^(hi|hii+|hello|hey|hey there|yo|namaste|namaskar|hola)\b,?( (oz|os|o s))?[!. ]*$/i.test(q.trim()) || /^(नमस्ते|नमस्कार)/.test(q.trim()))
    return reply(r, "answer", GREETING[r]);
  if (/\b(who (are you|is (oz|os))|what are you|your name|are you gaurav|are you (a )?(bot|ai|human))\b|tum kaun|aap kaun|kaun ho|तुम कौन|आप कौन/i.test(q))
    return reply(r, "answer", L(
      `I'm OS, the guide on this site. I'm not Gaurav. I only share answers he has checked. Ask me about his products, his experience or how to reach him.`,
      `Main OS hoon, is site ka guide. Main Gaurav nahi hoon. Main sirf wahi batata hoon jo unhone check kiya hai. Products, experience ya contact ke baare mein poochiye.`,
      `मैं OS हूँ, इस साइट का गाइड। मैं गौरव नहीं हूँ। मैं सिर्फ़ वही बताता हूँ जो उन्होंने जाँचा है। प्रोडक्ट, अनुभव या संपर्क के बारे में पूछिए।`, r));

  // recruiter
  if (/\b(i'?m|i am|as) an? (recruiter|hiring manager|hr)\b|\brecruiter\b|\bhiring\b|recruiter hoon|हायरिंग|रिक्रूटर/i.test(q))
    return reply(r, "answer", L(
      `Welcome. Recruiter Mode has the 30-second overview and the CV on one page. Gaurav is available to interview now, and he's in New Delhi.`,
      `Welcome. Recruiter Mode mein 30-second overview aur CV ek hi page par hai. Gaurav abhi interview ke liye available hain, aur New Delhi mein hain.`,
      `स्वागत है। Recruiter Mode में 30 सेकंड का ओवरव्यू और CV एक ही पेज पर है। गौरव अभी इंटरव्यू के लिए उपलब्ध हैं।`, r),
      [{ label: "Recruiter Mode", to: "/recruiter" }, { label: "CV", to: "/cv" }], { next: recruiterNext(r) });

  // projects list (generated from the project data, so it never goes stale)
  if (/\b(projects?|what (has|did) he (build|built|make|made)|built|portfolio work)\b|projects? (kya|kaun)|प्रोजेक्ट/i.test(q) && !/\b(strongest|best)\b/i.test(q)) {
    const lines = live.map((p) => `• ${p.name}: ${lc(p.subtitle)} (${status(p.status, r)})`).join("\n");
    return reply(r, "answer", L(`Here are his ${live.length} projects, each with its real status:\n${lines}`, `Yeh rahe unke ${live.length} projects, har ek apne asli status ke saath:\n${lines}`, `ये रहे उनके ${live.length} प्रोजेक्ट्स, हर एक अपने असली स्टेटस के साथ:\n${lines}`, r),
      [{ label: "Explore my work", to: "/projects" }]);
  }

  // about Gaurav
  if (/\b(tell me about|who is|about) (gaurav|him)\b|\bintroduce\b|gaurav (ke baare|kaun)|गौरव (के बारे|कौन)/i.test(q))
    return reply(r, "answer", L(
      `${profile.name} turns research into products you can try. Based in ${profile.location}. ${profile.summary.split(". ").slice(0, 2).join(". ")}.`,
      `${profile.name} research ko aise products mein badalte hain jinhe aap try kar sakte hain. ${profile.location} se. Research aur product mein 3+ saal (internship ke saath), aur Evamastu ke liye unhone PRD likha. Evamastu ek team ne banaya.`,
      `${profile.name} रिसर्च को ऐसे प्रोडक्ट में बदलते हैं जिन्हें आप आज़मा सकते हैं। रिसर्च और प्रोडक्ट में 3+ साल (इंटर्नशिप सहित), और Evamastu के लिए उन्होंने PRD लिखा। Evamastu एक टीम ने बनाया।`, r),
      [{ label: "About", to: "/about" }, { label: "Experience", to: "/experience" }]);

  // product management experience
  if (/\b(product (management )?experience|pm experience|work experience|career|roles?|jobs?)\b|experience (kya|kitna)|अनुभव/i.test(q)) {
    const lines = experience.map((e) => `• ${e.role}, ${e.employer} (${e.period})`).join("\n");
    return reply(r, "answer", L(`His roles so far:\n${lines}\nThat is 3+ years across research and product, internship included. Since March 2026 he has been learning product by building (independent work, not a job).`, `Ab tak ke roles:\n${lines}\nResearch aur product mein 3+ saal, internship ke saath. March 2026 se woh khud products bana kar seekh rahe hain (independent kaam, naukri nahi).`, `अब तक की भूमिकाएँ:\n${lines}\nरिसर्च और प्रोडक्ट में 3+ साल, इंटर्नशिप सहित। मार्च 2026 से वे ख़ुद प्रोडक्ट बनाकर सीख रहे हैं (स्वतंत्र काम, नौकरी नहीं)।`, r),
      [{ label: "Experience", to: "/experience" }]);
  }

  // AI work
  if (/\b(ai|artificial intelligence|llm|machine learning)\b.*\b(work|experience|projects?|experiments?)\b|\b(ai (kaam|projects?))\b|एआई/i.test(q)) {
    const ai = live.filter((p) => p.categories.includes("AI"));
    const lines = ai.map((p) => `• ${p.name}: ${lc(p.subtitle)} (${status(p.status, r)})`).join("\n");
    return reply(r, "answer", L(`His AI work starts with safety and with the question of where AI helps:\n${lines}`, `Unka AI kaam safety ke saath design kiya gaya hai:\n${lines}`, `उनका AI काम सुरक्षा को ध्यान में रखकर बनाया गया है:\n${lines}`, r),
      [{ label: "AI Lab", to: "/ai-lab" }]);
  }

  // suitability for PM roles: only verified points
  if (/\b(suitable|why (should we )?hire|good fit|right fit|strengths?)\b|kyun hire|क्यों/i.test(q))
    return reply(r, "answer", L(
      `I can't judge the fit for you. This site shows that he wrote the PRD for Evamastu, a platform built by a team. He also ran 30+ structured user interviews, and built SehatBench, an open safety test for wellness AI. The case studies show how he thinks.`,
      `Fit main tay nahi kar sakta. Site yeh dikhati hai: Evamastu ka PRD (platform team ne banaya), 30+ structured user interviews, aur SehatBench. Unki soch case studies mein dekh sakte hain.`,
      `फ़िट का फ़ैसला मैं नहीं कर सकता। साइट यह दिखाती है: Evamastu का PRD (प्लेटफ़ॉर्म एक टीम ने बनाया), 30+ यूज़र इंटरव्यू, और SehatBench। उनकी सोच केस स्टडीज़ में देख सकते हैं।`, r),
      [{ label: "Case studies", to: "/case-studies" }, { label: "Recruiter Mode", to: "/recruiter" }]);

  // where to see the work
  if (/\b(where can i (see|find)|see his work|show (me )?(his )?work)\b|kaam (kahan|dikhao)|काम कहाँ/i.test(q))
    return reply(r, "answer", L(`Start with "Explore my work" for every project as a chapter, or Recruiter Mode for the one-page overview. The 90 research case studies are on the Case studies page.`, `"Explore my work" mein har project hai, aur Recruiter Mode mein ek page ka overview. 90 case studies Case studies page mein hain.`, `"Explore my work" में हर प्रोजेक्ट है, और Recruiter Mode में एक पेज का ओवरव्यू।`, r),
      [{ label: "Explore my work", to: "/projects" }, { label: "Recruiter Mode", to: "/recruiter" }, { label: "Case studies", to: "/case-studies" }]);

  // newsletter
  if (/\b(newsletter|teardown|write|writing|linkedin posts?)\b/i.test(q))
    return reply(r, "answer", (/^does (he|gaurav) (write|blog)\b/i.test(q) ? `${yes(r)} ` : "") + L(`He writes ${newsletter.name}, a ${newsletter.cadence.toLowerCase()} ${newsletter.platform} newsletter on ${newsletter.tagline.toLowerCase()}. ${newsletter.subscribers} subscribers, as he reports it.`, `Woh ${newsletter.name} likhte hain, ${newsletter.platform} par ek weekly newsletter. ${newsletter.subscribers} subscribers, unke bataye anusaar.`, `वे ${newsletter.name} लिखते हैं, ${newsletter.platform} पर एक साप्ताहिक न्यूज़लेटर।`, r),
      newsletter.url ? [{ label: `Subscribe to ${newsletter.name}`, to: newsletter.url }] : []);

  // contact
  if (/\b(contact|reach|email|e-mail|hire him|get in touch|connect)\b|sampark|baat kaise|संपर्क|ईमेल/i.test(q))
    return reply(r, "answer", L(`Email ${profile.contact.email}, or connect on LinkedIn. He's ${profile.availability.toLowerCase()}.`, `Email karein: ${profile.contact.email}, ya LinkedIn par connect karein. Woh abhi interview ke liye available hain.`, `ईमेल करें: ${profile.contact.email}, या LinkedIn पर जुड़ें।`, r),
      [{ label: "Contact", to: "/contact" }, { label: "LinkedIn", to: profile.contact.linkedin }]);

  // education
  if (/\b(education|degree|study|studied|college|university|qualification)\b|padhai|पढ़ाई|शिक्षा/i.test(q)) {
    const lines = education.map((e) => `• ${e.what}, ${e.org} (${e.period})`).join("\n");
    return reply(r, "answer", L(`Education:\n${lines}`, `Padhai:\n${lines}`, `शिक्षा:\n${lines}`, r), [{ label: "About", to: "/about" }]);
  }

  // tools
  if (/\b(tools?|technolog(y|ies)|tech stack|software|stack)\b|kaun se tools|टूल/i.test(q)) {
    const lines = Object.entries(tools).map(([k, v]) => `• ${k}: ${(v as readonly string[]).slice(0, 6).join(", ")}`).join("\n");
    return reply(r, "answer", L(`From his CV:\n${lines}`, `Unke CV se:\n${lines}`, `उनके CV से:\n${lines}`, r), [{ label: "Skills library", to: "/skills" }]);
  }
  return null;
}

const NOTE_EN: Record<Exclude<Reply, "en">, string> = {
  hinglish: "(Yeh verified jawab abhi English mein hai.)",
  hi: "(यह सत्यापित जवाब अभी अंग्रेज़ी में है।)",
};

/** Private details the guard answers with its own, more precise check ("PhonePe" is not "phone"). */
const GUARDED = new Set(["phone number", "phone", "address", "age", "married", "religion", "package"]);

/** `topic` is what the last answer was about, so "tell me more" or "why?" can follow it. */
/** Every reply ends with three useful next questions; one without its own gets the quick paths. */
export function answerLocally(text: string, r: Reply, topic?: string): GuideReply {
  const a = answer(text, r, topic);
  return a.next?.length ? a : { ...a, next: defaultNext(a.kind, r) };
}

function answer(text: string, r: Reply, topic?: string): GuideReply {
  const q = text.trim().slice(0, 500).replace(/\bphone\s+pe\b/gi, "PhonePe");
  if (!q) return reply(r, "none", L("Ask me about Gaurav's work.", "Gaurav ke kaam ke baare mein poochiye.", "गौरव के काम के बारे में पूछिए।", r));
  // 1. refusals: hidden instructions, health advice, salary and phone, private details, figures for a project
  const g = guard(q, r);
  if (g) return g;
  // 2. refuse other unsupported asks before anything is matched
  if (NO_EVIDENCE_TERMS.some((t) => !GUARDED.has(t) && hasTerm(q, t)) || /revenue|users? count|salary|कमाई|सैलरी|kitna kamate/i.test(q))
    return reply(r, "refused", REFUSAL[r], [{ label: "Contact", to: "/contact" }]);
  // a page asked for by its name: "take me to proof"
  const page = pageAsked(q);
  if (page) return reply(r, "answer", L(`Opening ${page.label} for you.`, `${page.label} khol raha hoon.`, `${page.label} खोल रहा हूँ।`, r), [page], { navigate: page.to });
  // 3. checked answers for the questions recruiters ask most
  const c = answerChecked(q, r, topic);
  if (c) return c;
  // 4. intents built from content data
  const i = intent(q, r);
  if (i) return i;
  // 5. the verified Ask Gaurav answers (English source text)
  const a = ask(q);
  if (a.kind === "refused") return reply(r, "refused", REFUSAL[r], [{ label: "Contact", to: "/contact" }]);
  if (a.kind === "answer") {
    const body = blocksToText(a.entry.answer);
    const text = r === "en" ? body : `${NOTE_EN[r]}\n${body}`;
    return { text, speech: toSpeech(body), lang: r === "en" ? "en" : r, kind: "answer", links: a.entry.links, source: "local" };
  }
  if (a.kind === "related") {
    const links = a.hits.slice(0, 3).map((h) => ({ label: h.title, to: h.to }));
    return reply(r, "related", L("I don't have a short answer for that. These pages may help:", "Iska chhota jawab mere paas nahi hai. Yeh pages madad kar sakte hain:", "इसका छोटा जवाब मेरे पास नहीं है। ये पेज मदद कर सकते हैं:", r), links);
  }
  return reply(r, "none", REFUSAL[r], [{ label: "Explore my work", to: "/projects" }, { label: "Contact", to: "/contact" }]);
}

export const localBrain: Brain = {
  name: "local",
  async answer({ text, reply: r, topic }) { return answerLocally(text, r, topic); },
};
