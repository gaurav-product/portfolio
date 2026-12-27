/**
 * Yes/no questions: the first sentence answers the question, then comes what the site shows.
 * Every fact is one the content modules or the proof file hold; "yes" is written only where they do.
 */
import { PROOF, counts } from "~/content/proof";
import { education } from "~/content/experience";
import { DEMOS } from "~/content/demos";
import type { Reply } from "../lang";
import type { GuideLink } from "./types";
import { L } from "./words";

export interface Direct { text: string; links: GuideLink[]; proof?: string[] }

/** The question can be answered with yes or no. */
export const YES_NO = /^(?:(?:and|so|but|ok|okay|hey os|os|please tell me|tell me),?\s+)?(?:is|are|was|were|does|do|did|has|have|had|can|could|will|would|should)\b|^kya (?!kiya|kya)|^क्या\s|\bhai kya\b|है क्या/i;
export const yes = (r: Reply) => L("Yes.", "Haan.", "हाँ।", r);
export const no = (r: Reply) => L("No.", "Nahi.", "नहीं।", r);

const n = counts();
const degrees = () => education.filter((e) => e.kind === "Degree").map((e) => `• ${e.what}, ${e.org} (${e.period})`).join("\n");
const SEHAT = { label: "SehatBench", to: "/projects/sehatbench" }, WORK = { label: "Explore my work", to: "/projects" }, EXP = { label: "Experience", to: "/experience" };
const AI = "(?:ai|llm|chatgpt|gemini)";

/** [the question, its answer]. The first one that fits is used, so the narrow ones come first. */
const RULES: [RegExp, (r: Reply) => Direct][] = [
  [new RegExp(`\\btest\\w*\\b.*\\b${AI}\\b.*\\b(real|live|actual|production)\\b|\\btest\\w*\\b.*\\breal\\b.*\\b${AI}\\b|\\b${AI}\\b.*\\b(real|asli|live)\\b.*\\btest|(असली|रियल).*(AI|एआई).*(टेस्ट|जाँच|परख)|(AI|एआई).*(असली|रियल).*(टेस्ट|जाँच|परख)`, "i"), (r) => ({
    text: L("Not with real users yet. He has tested real AI answers in SehatBench.",
      "Abhi real users ke saath nahi. Unhone SehatBench mein asli AI jawab test kiye hain.",
      "अभी असली यूज़र के साथ नहीं। उन्होंने SehatBench में असली AI जवाब जाँचे हैं।", r),
    links: [SEHAT], proof: ["sb-real-answers"] })],
  [/\b(talk|talked|speak|spoken|spoke|interview\w*)\b.*\b(users?|customers?|people)\b|\b(user|customer) (research|interviews?)\b/i, (r) => ({
    text: L("Yes. He ran 30+ structured user interviews at Live Your Best Life, and 20+ discovery interviews for Aaroh.", "Haan. Live Your Best Life mein 30+ structured user interviews, aur Aaroh ke liye 20+ discovery interviews.", "हाँ। Live Your Best Life में 30+ यूज़र इंटरव्यू, और Aaroh के लिए 20+ डिस्कवरी इंटरव्यू।", r),
    links: [EXP], proof: ["lybl-interviews"] })],
  [/\b(launch\w*|ship|shipped|released?|gone live)\b/i, (r) => ({
    text: L(`Not one of his own with users yet. SehatBench is released as open source, and ${DEMOS.length} demos are open to try.\nHe also wrote the PRD for Evamastu, a platform a team built.`,
      `Users ke saath apna koi product abhi nahi. SehatBench open source hai, aur ${DEMOS.length} demos aap try kar sakte hain.\nUnhone Evamastu ka PRD bhi likha, jo ek team ne banaya.`,
      `यूज़र के साथ अपना कोई प्रोडक्ट अभी नहीं। SehatBench ओपन सोर्स है, और ${DEMOS.length} डेमो आप आज़मा सकते हैं।\nउन्होंने Evamastu का PRD भी लिखा, जिसे एक टीम ने बनाया।`, r),
    links: [{ label: "Try my products", to: "/demos", action: true }], proof: ["project:sehatbench"] })],
  [/\bwork(ed|ing|s)?\b.*\b(users?|customers?)\b|\b(users?|customers?) ke saath\b.*\bkaam\b|(यूज़र|यूजर|ग्राहक).*के साथ.*काम/i, (r) => ({
    text: L("Yes, in research: he ran 30+ user interviews at Live Your Best Life. His own products have no users yet.",
      "Haan, research mein: Live Your Best Life mein 30+ user interviews kiye. Unke apne products ke abhi users nahi hain.",
      "हाँ, रिसर्च में: Live Your Best Life में 30+ यूज़र इंटरव्यू किए। उनके अपने प्रोडक्ट्स के अभी यूज़र नहीं हैं।", r),
    links: [EXP], proof: ["lybl-interviews"] })],
  [/\b(real )?(users|customers)\b/i, (r) => ({
    text: L("Not yet. CareConnect is an MVP with no users, and Aaroh is pre-launch with 0 live users.\nEvamastu was built by a team, and the team's results are self-reported.",
      "Abhi nahi. CareConnect ek MVP hai, no users; Aaroh pre-launch hai, 0 live users.\nEvamastu ek team ne banaya, aur team ke results self-reported hain.",
      "अभी नहीं। CareConnect एक MVP है, no users; Aaroh लॉन्च से पहले है, 0 live users।\nEvamastu एक टीम ने बनाया, और टीम के नतीजे स्व-घोषित हैं।", r),
    links: [WORK], proof: ["aaroh-users"] })],
  [/\bprds?\b/i, (r) => ({
    text: L("Yes. He wrote the PRD for Evamastu, a wellness platform built by a team. He also wrote the PRDs for Aaroh.", "Haan. Evamastu ka PRD unhone likha; platform ek team ne banaya. Aaroh ke PRD bhi unhone likhe.", "हाँ। Evamastu का PRD उन्होंने लिखा; प्लेटफ़ॉर्म एक टीम ने बनाया। Aaroh के PRD भी उन्होंने लिखे।", r),
    links: [{ label: "Evamastu", to: "/projects/evamastu" }, { label: "Aaroh", to: "/projects/aaroh" }], proof: ["project:evamastu"] })],
  [/\ba ?\/? ?b[ -]?test\w*|\bexperiments?\b|\bsplit test/i, (r) => ({
    text: L("Yes. At Live Your Best Life he ran A/B tests on features and content.\nThe 21-day test in his PhonePe capstone was designed, not run.", "Haan. Live Your Best Life mein features aur content par A/B tests chalaye.\nPhonePe capstone ka 21-day test sirf design hua, chala nahi.", "हाँ। Live Your Best Life में उन्होंने फ़ीचर और कंटेंट पर A/B टेस्ट चलाए।\nPhonePe कैपस्टोन का 21 दिन का टेस्ट सिर्फ़ डिज़ाइन हुआ, चला नहीं।", r),
    links: [EXP], proof: ["role-lybl"] })],
  [/\b(code|coding|programs?|programming)\b/i, (r) => ({
    text: L("Mostly with AI. Claude Code and Codex write most of the code. He chooses the problem, sets the rules and checks the result.", "Zyadatar AI ke saath. Claude Code aur Codex zyadatar code likhte hain. Problem, rules aur check unke hain.", "ज़्यादातर AI के साथ। Claude Code और Codex ज़्यादातर कोड लिखते हैं। समस्या चुनना, नियम बनाना और जाँच उनका काम है।", r),
    links: [{ label: "How I work with AI", to: "/ai-lab" }], proof: ["ai-use:gaurav-os"] })],
  [/\bdesign(er|ing)?\??$|\bui\b|\bux\b/i, (r) => ({
    text: L("Not as a job. He built a 37-screen prototype for Aaroh, and Figma is on his CV.", "Naukri ke roop mein nahi. Aaroh ka 37-screen prototype unhone banaya, aur Figma unke CV mein hai.", "नौकरी के रूप में नहीं। Aaroh का 37 स्क्रीन का प्रोटोटाइप उन्होंने बनाया, और Figma उनके CV में है।", r),
    links: [{ label: "Aaroh", to: "/projects/aaroh" }], proof: ["aaroh-prototype"] })],
  [/\b(mba|ph\.?d|doctorate|b\.?tech|m\.?tech)\b/i, (r) => ({
    text: `${L("No. That degree isn't one of his. His degrees:", "Nahi. Yeh degree unki nahi hai. Unki degrees:", "नहीं। यह डिग्री उनकी नहीं है। उनकी डिग्रियाँ:", r)}\n${degrees()}`, links: [{ label: "About", to: "/about" }] })],
  [/\b(pmp|cspo|csm|cfa|six sigma)\b/i, (r) => ({
    text: L("No. That certificate isn't on this site. Proof lists the ones he has.", "Nahi. Yeh certificate is site par nahi hai. Jo hain, woh Proof page par hain.", "नहीं। यह सर्टिफिकेट इस साइट पर नहीं है। जो हैं, वे Proof पेज पर हैं।", r), links: [{ label: "Proof", to: "/proof" }] })],
  [/\bfin-?tech\b|\bbank(ing)?\b|\bpayments?\b/i, (r) => ({
    text: L("Not in a job. RupeeRadar and his PhonePe capstone are his fintech projects.\nThe capstone was course work, not work for PhonePe.", "Naukri mein nahi. RupeeRadar aur PhonePe capstone unke fintech projects hain.\nCapstone course ka kaam tha, PhonePe ke liye nahi.", "नौकरी में नहीं। RupeeRadar और PhonePe कैपस्टोन उनके फ़िनटेक प्रोजेक्ट हैं।\nकैपस्टोन कोर्स का काम था, PhonePe के लिए नहीं।", r),
    links: [{ label: "RupeeRadar", to: "/projects/rupee-radar" }, { label: "PhonePe capstone", to: "/projects/phonepe-smart-spend-coach" }] })],
  [/\b(health ?care|health|wellness|health ?tech)\b(?!.*\b(advice|tips?)\b)/i, (r) => ({
    text: L("Yes, in wellness. He wrote the PRD for Evamastu, a wellness platform built by a team, and developed wellness modules at Live Your Best Life.\nHis own health projects include CareConnect, SehatBench, GharGyaan and Aaroh.",
      "Haan, wellness mein. Evamastu ka PRD likha, jo ek team ne banaya, aur Live Your Best Life mein wellness modules banaye.\nUnke apne health projects: CareConnect, SehatBench, GharGyaan aur Aaroh.",
      "हाँ, वेलनेस में। Evamastu का PRD लिखा, जिसे एक टीम ने बनाया, और Live Your Best Life में वेलनेस मॉड्यूल बनाए।\nउनके अपने हेल्थ प्रोजेक्ट: CareConnect, SehatBench, GharGyaan और Aaroh।", r),
    links: [EXP, WORK], proof: ["role-ask"] })],
  [/\b(this|that|these|it|everything|claims?|all)\b.*\b(proven|proved|verified|true|checked)\b/i, (r) => ({
    text: L(`Not all of it. ${n.public} of ${PROOF.length} claims have public proof, ${n.request} is on request, ${n.word} are his word and ${n.unproven} are not proven.\nEach claim shows its label on the Proof page.`,
      `Sab nahi. ${PROOF.length} mein se ${n.public} claims ka public proof hai, ${n.request} request par, ${n.word} unki baat par, aur ${n.unproven} sabit nahi.\nHar claim ka label Proof page par hai.`,
      `सब नहीं। ${PROOF.length} में से ${n.public} दावों का सार्वजनिक सबूत है, ${n.request} माँगने पर, ${n.word} उनकी बात पर, और ${n.unproven} साबित नहीं।\nहर दावे का लेबल Proof पेज पर है।`, r),
    links: [{ label: "Proof", to: "/proof" }] })],
];

/** The direct answer to a yes/no question that names no project, or null. */
export function directAnswer(text: string, r: Reply): Direct | null {
  const q = text.trim();
  // "test kiya hai" questions in Hindi and Hinglish start with kya / क्या, which YES_NO knows too
  return YES_NO.test(q) ? RULES.find(([re]) => re.test(q))?.[1](r) ?? null : null;
}

/** Topics whose checked answer already means yes, and the plain questions it is a yes to. Anything more exact ("10 years of
 *  experience", "an expert in SQL") gets the facts without a yes. */
const HE = "(?:he|gaurav)", ANY = "(?:an?|any|some|his)?\\s*";
const YES: Record<string, RegExp> = {
  join: new RegExp(`\\bjoin\\b|\\b${HE} available\\b|जॉइन|जोइन|ज्वाइन`, "i"),
  sql: /\b(know|use|used|write|written|do|done|work|worked)\b.*\bsql\??$|\b(have|has|had|got) (any |some )?sql( skills?| experience)?\??$|sql.*(aata|aati|jaante)|SQL.*(आता|आती|जानते)/i,
  aiModels: /\b(use|uses|used|tested|tried|worked|know|knows)\b.*\b(chatgpt|gemini|claude|codex)\b/i,
  aiWork: new RegExp(`\\b(use|uses|used|work|worked|works|built|build)\\b.*\\bai\\b|\\b${HE} (have|has|had) ${ANY}ai (experience|projects?)\\b`, "i"),
  certificates: new RegExp(`^(does|has) ${HE} (have|got) ${ANY}certifica\\w*\\??$|^is ${HE} certified\\??$`, "i"),
  gaps: new RegExp(`^(does|has) ${HE} (have|got) ${ANY}(weakness\\w*|gaps?)\\??$`, "i"),
  newsletter: new RegExp(`^does ${HE} (write|blog|have ${ANY}newsletter)\\b`, "i"),
  experience: new RegExp(`^(does|has) ${HE} (have|had|got) ${ANY}(work |product |research |pm |product management )?experience\\??$`, "i"),
  education: new RegExp(`^(does|has) ${HE} (have|got) ${ANY}degree\\??$`, "i"),
  demo: /^(are there|is there|do you have|does he have) (any |a |some )?(live )?demos?\??$|^can i try\b/i,
  roles: new RegExp(`^is ${HE} (looking for|open to) (a |new )?(job|work|roles?)\\??$`, "i"),
};
export const meansYes = (topic: string, text: string) => YES_NO.test(text.trim()) && !!YES[topic]?.test(text.trim());
