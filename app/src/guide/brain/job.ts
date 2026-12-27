import type { Match } from "~/lib/fit";
import type { Reply } from "../lang";
import type { GuideReply } from "./types";
import { L } from "./words";

export const EXAMPLE_JOB = "- Write PRDs and user stories\n- Run user interviews and turn them into features\n- Test LLM features before launch\n- 5 years managing a sales team";
/** The five groups, best match first. The words are the ones a sentence can end with: "3 on his CV, no level given". */
export const LEVELS: { level: Match["level"]; name: string; count: [en: string, hinglish: string, hi: string] }[] = [
  { level: "work", name: "In his work", count: ["in his work", "unke kaam mein", "उनके काम में"] },
  { level: "part", name: "Partly", count: ["partly", "kuch had tak", "कुछ हद तक"] },
  { level: "cv", name: "On his CV, no level given", count: ["on his CV, no level given", "unke CV mein, bina level ke", "उनके CV में, बिना स्तर के"] },
  { level: "case-studies", name: "Only in case studies", count: ["only in case studies", "sirf case studies mein", "सिर्फ़ केस स्टडी में"] },
  { level: "none", name: "Not on this site", count: ["not on this site", "is site par nahi", "इस साइट पर नहीं"] },
];

/** The answer to a pasted job. No score: it counts lines, and it says when a match rests on his word alone. */
export function jobReply(job: Match[], r: Reply): GuideReply {
  const at = r === "en" ? 0 : r === "hinglish" ? 1 : 2;
  const counts = LEVELS.map((l) => ({ n: job.filter((m) => m.level === l.level).length, says: l.count[at] })).filter((c) => c.n);
  const text = !job.length
    ? L("I found no requirements in that text. Put one on each line.", "Is text mein koi requirement nahi mili. Har line mein ek likhiye.", "इस टेक्स्ट में कोई ज़रूरत नहीं मिली। हर लाइन में एक लिखिए।", r)
    : `${L(job.length === 1 ? "I read 1 requirement:" : `I read ${job.length} requirements:`, `Maine ${job.length} requirements padhi:`, `मैंने ${job.length} ज़रूरतें पढ़ीं:`, r)} ${counts.map((c) => `${c.n} ${c.says}`).join("; ")}.`;
  return { text, speech: text, lang: r, kind: job.length ? "answer" : "none", source: "local", topic: "fit", job, links: [{ label: "Contact", to: "/contact" }],
    next: [L("What are his gaps?", "Unki kamzoriyan kya hain?", "उनकी कमियाँ क्या हैं?", r), L("Can he join immediately?", "Kya woh turant join kar sakte hain?", "क्या वे तुरंत जॉइन कर सकते हैं?", r)] };
}
