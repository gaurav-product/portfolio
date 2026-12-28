/**
 * Questions whose first sentence has to answer them: how many case studies, which one to read, his work in health,
 * how a product decides, what AI did, what interviews showed. Every fact is one the content modules hold.
 */
import names from "~/data/generated/study-names.json";
import { aiUse } from "~/content/ai-use";
import type { Reply } from "../lang";
import type { GuideLink } from "./types";
import { L } from "./words";

export interface First { text: string; links: GuideLink[]; topic: string; proof?: string[] }

const STUDIES = { label: "Case studies", to: "/case-studies" }, EXP = { label: "Experience", to: "/experience" };
const page = (label: string, slug: string) => ({ label, to: `/projects/${slug}` });

const STUDY = /\bcase stud(?:y|ies)\b|केस स्टड/i;
const COUNT = /\bhow many\b|\bnumber of\b|\bkitn[aei]\b|कितन/i;
const WHICH = /\bwhich\b|\bwhat\b|\brecommend|\bread first\b|\bkaun|\bkonsi\b|कौन/i;
/** The archive's own categories, by the words a visitor uses. */
const CATEGORY: [RegExp, string][] = [[/\bfin-?tech\b|\bpayments?\b|\bbanking\b|फ़िनटेक|फिनटेक/i, "Fintech"], [/\bhealth\w*|हेल्थ/i, "Healthcare"], [/\bsaas\b/i, "SaaS"], [/\bmarketplaces?\b/i, "Marketplace"], [/\bconsumer\b/i, "Consumer"], [/\bai\b|एआई/i, "AI"]];

function studies(q: string, r: Reply): First | null {
  if (!STUDY.test(q)) return null;
  const cat = CATEGORY.find(([re]) => re.test(q))?.[1], list = cat ? names.filter((s) => s.category === cat) : [];
  if (cat && list.length && (WHICH.test(q) || COUNT.test(q))) {
    const some = list.slice(0, 8), n = `${list.length} ${cat === "Fintech" || cat === "Healthcare" ? cat.toLowerCase() : cat}`;
    const lines = some.map((s) => `• ${s.company}`).join("\n"), more = list.length > some.length;
    return { topic: "studies", links: [STUDIES, ...some.slice(0, 3).map((s) => ({ label: s.company, to: `/research/${s.day}` }))], text: L(
      `There are ${n} case studies. The site doesn't rank them, so pick a company you know${more ? ". Here are eight" : ""}:\n${lines}`,
      `${n} case studies hain. Site inhe rank nahi karti, isliye jis company ko aap jaante hain, wahan se shuru kijiye${more ? ". Aath yeh hain" : ""}:\n${lines}`,
      `${n} केस स्टडी हैं। साइट इन्हें रैंक नहीं करती, इसलिए जिस कंपनी को आप जानते हैं, वहाँ से शुरू कीजिए${more ? "। आठ ये हैं" : ""}:\n${lines}`, r) };
  }
  if (!COUNT.test(q)) return null;
  return { topic: "studies", links: [STUDIES], proof: ["corpus"], text: L(
    `${names.length}. They are about other companies' products, not his own. AI helped him research and write them.`,
    `${names.length}. Yeh doosri companies ke products par hain, unke apne products par nahi. Research aur likhne mein AI ne madad ki.`,
    `${names.length}। ये दूसरी कंपनियों के प्रोडक्ट्स पर हैं, उनके अपने प्रोडक्ट्स पर नहीं। रिसर्च और लिखने में AI ने मदद की।`, r) };
}

/** "How much healthcare experience does he have?" (a yes/no question gets its yes in direct.ts) */
const HEALTH = /\b(?:health\w*|wellness|medical)\b|हेल्थ|स्वास्थ्य|वेलनेस/i, EXPERIENCE = /\bexperience\b|\banubhav\b|\bbackground\b|अनुभव/i;
const health = (q: string, r: Reply): First | null => (!HEALTH.test(q) || !EXPERIENCE.test(q) ? null : { topic: "experience", proof: ["role-ask"], links: [EXP, page("CareConnect", "careconnect"), page("SehatBench", "sehatbench")], text: L(
  `In wellness, from two jobs and his own projects. The site doesn't count those years separately.
• Adhyatm Sadhna Kendra: he wrote the PRD for Evamastu, a wellness platform built by a team, and designed wellness modules.
• Live Your Best Life, a US wellness company: he led product research and developed wellness modules.
• His own projects: CareConnect (MVP, no users yet), SehatBench (not medically validated), GharGyaan (prototype in demo mode) and Aaroh (pre-launch).`,
  `Wellness mein, do naukriyon aur apne projects se. Site in saalon ko alag se nahi ginti.
• Adhyatm Sadhna Kendra: Evamastu ka PRD likha, jo ek team ne banaya, aur wellness modules design kiye.
• Live Your Best Life, ek US wellness company: product research lead ki aur wellness modules banaye.
• Apne projects: CareConnect (MVP, abhi koi users nahi), SehatBench (medically validated nahi), GharGyaan (demo mode mein prototype) aur Aaroh (pre-launch).`,
  `वेलनेस में, दो नौकरियों और अपने प्रोजेक्ट से। साइट इन सालों को अलग से नहीं गिनती।
• Adhyatm Sadhna Kendra: Evamastu का PRD लिखा, जिसे एक टीम ने बनाया, और वेलनेस मॉड्यूल डिज़ाइन किए।
• Live Your Best Life, अमेरिका की एक वेलनेस कंपनी: प्रोडक्ट रिसर्च का नेतृत्व किया और वेलनेस मॉड्यूल बनाए।
• अपने प्रोजेक्ट: CareConnect (MVP, अभी कोई यूज़र नहीं), SehatBench (चिकित्सकीय रूप से प्रमाणित नहीं), GharGyaan (डेमो मोड में प्रोटोटाइप) और Aaroh (लॉन्च से पहले)।`, r) });

const INTERVIEW = /\binterviews?\b|इंटरव्यू/i, LEARN = /\b(?:learn\w*|found|find|findings?|show(?:ed|n)?|said|say|seekh\w*|pata chala)\b|सीख|पता चला/i;
/** English already has this answer in content/kb.ts; these are the same facts. */
const interviews = (q: string, r: Reply): First | null => (r === "en" || !INTERVIEW.test(q) || !LEARN.test(q) ? null : { topic: "interviews", proof: ["lybl-interviews"], links: [EXP, page("Aaroh", "aaroh")], text: L("",
  `Interview notes private hain, isliye site findings ko numbers ki tarah nahi likhti. Jo record hai:
• Live Your Best Life mein 30+ structured user interviews. Pata chala ki log onboarding mein kahan ruk jaate hain. Recommendations 3 bade feature iterations mein use hui.
• Aaroh ke liye roadmap se pehle 20+ discovery interviews.`,
  `इंटरव्यू के नोट्स निजी हैं, इसलिए साइट नतीजों को आँकड़ों की तरह नहीं लिखती। जो दर्ज है:
• Live Your Best Life में 30+ स्ट्रक्चर्ड यूज़र इंटरव्यू। पता चला कि लोग ऑनबोर्डिंग में कहाँ रुक जाते हैं। सुझाव 3 बड़े फ़ीचर बदलावों में इस्तेमाल हुए।
• Aaroh के लिए रोडमैप से पहले 20+ डिस्कवरी इंटरव्यू।`, r) });

const USES_AI = /(?:\bai\b|एआई).*(?:\bkaise\b|\buse\b|\bistemal\b|\bistemaal\b|कैसे|इस्तेमाल|उपयोग|यूज़)/i;
/** English has its answer on the AI page's own words (aiWork); this says the same in Hinglish and Hindi. */
const howAi = (q: string, r: Reply): First | null => (r === "en" || !USES_AI.test(q) ? null : { topic: "aiWork", proof: ["ai-use:gaurav-os"], links: [{ label: "How I work with AI", to: "/ai-lab" }, page("SehatBench", "sehatbench"), page("GharGyaan", "ghargyaan")], text: L("",
  `Do tarah se:
• Banane mein: Claude Code aur Codex zyadatar code likhte hain. Problem chunna, rules banana aur result check karna unka kaam hai.
• Products mein: rules pehle, AI baad mein. GharGyaan mein 21 emergency rules AI se pehle chalte hain. Nexus mein AI optional hai, aur uska jawab source se check hota hai.
SehatBench mein unhone ChatGPT aur Gemini ke 40 asli jawab bhi check kiye. In products ke abhi asli users nahi hain.`,
  `दो तरह से:
• बनाने में: Claude Code और Codex ज़्यादातर कोड लिखते हैं। समस्या चुनना, नियम बनाना और नतीजा जाँचना उनका काम है।
• प्रोडक्ट में: नियम पहले, AI बाद में। GharGyaan में 21 इमरजेंसी नियम AI से पहले चलते हैं। Nexus में AI वैकल्पिक है, और उसका जवाब स्रोत से जाँचा जाता है।
SehatBench में उन्होंने ChatGPT और Gemini के 40 असली जवाब भी जाँचे। इन प्रोडक्ट्स के अभी असली यूज़र नहीं हैं।`, r) });

/** The first of these that fits a question naming no project, or null. */
export const firstAnswer = (q: string, r: Reply): First | null => studies(q, r) ?? health(q, r) ?? interviews(q, r) ?? howAi(q, r);

/* ------------------------------------------------------------ about one project */

const HOW = /^\s*how (?:does|do|did|is|are)\b|\bkaise\b|कैसे/i;
const AI_DID = /\bwhat (?:did|has|does) ai\b|\bwhat (?:was|is) ai['’]?s (?:part|role)\b|\b(?:part|role) of ai\b|\bai ne kya\b|\bai ka (?:kya )?(?:role|kaam)\b|(?:AI|एआई) (?:ने क्या|का (?:काम|रोल))/i;

const NEXUS_HOW = (r: Reply) => L(
  `With fixed rules. The demo calls no AI model. It looks for four things:
• A conflict: two sources disagree, for example on an interview date.
• A change: something moved, and your calendar still shows the old time.
• A commitment: you promised something, and there's no sign it was sent.
• Missing information: something was asked for, and it isn't there.
It shows you the exact source text. You decide.`,
  `Fixed rules se. Demo mein koi AI model nahi chalta. Yeh chaar cheezein dhoondhta hai:
• Conflict: do sources alag baat kehte hain, jaise interview ki date par.
• Change: kuch badla, par calendar mein purana time hai.
• Commitment: aapne kuch bhejne ka vaada kiya, par bhejne ka koi nishaan nahi.
• Missing information: kuch maanga gaya tha, aur woh mila nahi.
Nexus source ka asli text dikhata hai. Faisla aapka hai.`,
  `तय नियमों से। डेमो में कोई AI मॉडल नहीं चलता। यह चार चीज़ें ढूँढता है:
• टकराव: दो स्रोत अलग बात कहते हैं, जैसे इंटरव्यू की तारीख़ पर।
• बदलाव: कुछ बदला, पर कैलेंडर में पुराना समय है।
• वादा: आपने कुछ भेजने का वादा किया, पर भेजने का कोई निशान नहीं।
• अधूरी जानकारी: कुछ माँगा गया था, और वह मिला नहीं।
Nexus स्रोत का असली टेक्स्ट दिखाता है। फ़ैसला आपका है।`, r);

/** The text for a question about one project that its usual card would not answer first, or null. */
export function firstOnProject(slug: string, name: string, q: string, r: Reply, facts: string[], english: string): string | null {
  if (slug === "careconnect" && INTERVIEW.test(q) && LEARN.test(q)) return L(
    "Those interviews haven't run yet. What he learned came from desk research: finding an attendant wasn't the problem. Families can't check that the day's care happened.\nThe interviews that would test his new direction are still to come.",
    "Woh interviews abhi hue nahi hain. Jo seekha, desk research se seekha: attendant dhoondhna asli problem nahi thi. Parivaar yeh check nahi kar paate ki din ki dekhbhaal hui ya nahi.\nUnki nayi disha ko test karne wale interviews abhi baaki hain.",
    "वे इंटरव्यू अभी हुए नहीं हैं। जो सीखा, डेस्क रिसर्च से सीखा: अटेंडेंट ढूँढना असली समस्या नहीं थी। परिवार यह जाँच नहीं पाते कि दिन की देखभाल हुई या नहीं।\nउनकी नई दिशा को परखने वाले इंटरव्यू अभी बाकी हैं।", r);
  const use = aiUse(slug);
  if (AI_DID.test(q) && use.ai) return `${name}\n${L("What AI did", "AI ne kya kiya", "AI ने क्या किया", r)}: ${use.ai}${use.me ? `\n${L("What he did, in his words", "Unhone kya kiya, unke shabdon mein", "उन्होंने क्या किया, उनके शब्दों में", r)}: ${use.me}` : ""}${english}`;
  if (!HOW.test(q)) return null;
  if (slug === "nexus" && !/\b(?:built|build|made|make|bana\w*)\b|बना/i.test(q)) return NEXUS_HOW(r);
  return /\b(?:decides?|works?|checks?|knows?|kaam karta|tay|decide|pata)\b|तय|काम करता|जाँच|पता/i.test(q) && facts.length ? `${name}:\n${facts.slice(0, 3).map((f) => `• ${f}`).join("\n")}${english}` : null;
}

/* ------------------------------------------------------------ words without meaning */

const SHAPE = /^\s*(?:who|what|when|where|which|why|how|is|are|was|were|does|do|did|has|have|had|can|could|will|would|should|tell|show|give|open|explain|describe|list|write|make|send|find|help|compare|summari[sz]e|translate|say|any)\b|\b(?:he|his|him|gaurav\w*|kya|kaun|kab|kahan|kyun|kyon|kaise|kitn[aei]|batao|bataiye|unka|unke|unki|unhone|usne|uska|uske|woh)\b|गौरव|क्या|कौन|कब|कहाँ|कहां|क्यों|कैसे|कितन|बताओ|बताइए|उनक|उन्हों|उसक|वे /i;
/** Small words that carry no subject. A message of nothing else asks nothing. */
const FILLER = new Set(("a an the of to in on at is it and or but so ok okay yes no hmm um uh please " +
  "kya wo woh jo haan han nahi phir fir accha acha aur hai hain toh to na ji bas ab yeh ye ka ke ki ko se mein").split(" "));
export function unclear(q: string): boolean {
  const w = q.toLowerCase().match(/[a-z0-9\u0900-\u097f]+/g) ?? [];
  return !w.length || w.every((x) => FILLER.has(x)) || (w.length > 1 && !SHAPE.test(q));
}
export const UNCLEAR = (r: Reply) => L("I didn't understand that. Ask it another way, or try one of these.", "Main samjha nahi. Dobara alag tarah se poochiye, ya inmein se kuch chuniye.", "मैं समझा नहीं। दूसरी तरह से पूछिए, या इनमें से कुछ चुनिए।", r);
