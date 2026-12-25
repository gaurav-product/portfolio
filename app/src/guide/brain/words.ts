import type { Reply } from "../lang";

/** Pick the line for the reply language. */
export const L = (en: string, hinglish: string, hi: string, r: Reply) => (r === "en" ? en : r === "hinglish" ? hinglish : hi);

/** Status words in Hindi / Hinglish, keyed by the portfolio's own status labels. */
const STATUS: Record<string, Record<Reply, string>> = {
  "SHIPPED": { en: "shipped", hi: "शिप हो चुका", hinglish: "shipped" },
  "PRE-LAUNCH · PROTOTYPE": { en: "pre-launch prototype", hi: "लॉन्च से पहले का प्रोटोटाइप", hinglish: "pre-launch prototype" },
  "MVP · NO USERS": { en: "MVP, no users yet", hi: "MVP, अभी कोई यूज़र नहीं", hinglish: "MVP, abhi koi users nahi" },
  "PROTOTYPE · DEMO MODE": { en: "prototype in demo mode", hi: "डेमो मोड में प्रोटोटाइप", hinglish: "demo mode mein prototype" },
  "PROTOTYPE · NOT DEPLOYED": { en: "prototype, not deployed", hi: "प्रोटोटाइप, अभी डिप्लॉय नहीं", hinglish: "prototype, abhi deploy nahi" },
  "ACADEMIC CASE": { en: "academic case study", hi: "अकादमिक केस स्टडी", hinglish: "academic case study" },
  "PUBLISHED": { en: "published", hi: "प्रकाशित", hinglish: "published" },
  "PROFESSIONAL · TEAM PRODUCT": { en: "team product, his PRD and modules", hi: "टीम का प्रोडक्ट, उनका PRD और मॉड्यूल", hinglish: "team product, unka PRD aur modules" },
  "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED": { en: "open source v0.1.0, not medically validated", hi: "ओपन सोर्स v0.1.0, चिकित्सकीय रूप से प्रमाणित नहीं", hinglish: "open source v0.1.0, medically validated nahi" },
  "TAKE-HOME ASSIGNMENT": { en: "take-home assignment", hi: "टेक-होम असाइनमेंट", hinglish: "take-home assignment" },
  "CHALLENGE · PARTICIPANT": { en: "challenge entry, participant", hi: "प्रतियोगिता में हिस्सा, प्रतिभागी", hinglish: "challenge entry, participant" },
  "PRIVATE TOOL": { en: "private tool", hi: "निजी टूल", hinglish: "private tool" },
  "THIS SITE": { en: "this site", hi: "यही साइट", hinglish: "yahi site" },
  "RESEARCH STAGE · NOT VALIDATED": { en: "research-stage prototype, not validated", hi: "रिसर्च चरण का प्रोटोटाइप, प्रमाणित नहीं", hinglish: "research-stage prototype, validated nahi" },
};
export const status = (s: string, r: Reply) => STATUS[s]?.[r] ?? s.toLowerCase();
/** "Digital mindfulness platform" → "digital mindfulness platform", but keep acronyms ("AI", "MVP"). */
export const lc = (s: string) => s.replace(/^([A-Z])([a-z])/, (_, a, b) => a.toLowerCase() + b);

/** Speech: no bullets, arrows or URLs; capped so the guide never reads a whole page aloud. */
export function toSpeech(text: string, max = 420): string {
  let s = text.replace(/https?:\/\/\S+/g, "").replace(/•\s*/g, "").replace(/→/g, ", then ").replace(/[“”]/g, "").replace(/\n+/g, ". ")
    .replace(/×/g, " by ").replace(/\s+/g, " ").replace(/\.\s*\./g, ".").trim();
  if (s.length > max) s = s.slice(0, max).replace(/[^.!?।]*$/, "").trim() || s.slice(0, max);
  return s;
}
