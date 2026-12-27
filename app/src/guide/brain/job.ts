import type { Match } from "~/lib/fit";
import type { Reply } from "../lang";
import type { GuideReply } from "./types";
import { L } from "./words";

export const EXAMPLE_JOB = "- Write PRDs and user stories\n- Run user interviews and turn them into features\n- Test LLM features before launch\n- 5 years managing a sales team";
export const LEVELS: { level: Match["level"]; name: string }[] = [
  { level: "work", name: "In his work" }, { level: "case-studies", name: "Only in case studies" }, { level: "none", name: "Not on this site" },
];

/** The answer to a pasted job. No score: it counts lines, and it says when a match rests on his word alone. */
export function jobReply(job: Match[], r: Reply): GuideReply {
  const n = (level: Match["level"]) => job.filter((m) => m.level === level).length, [work, studies, none] = LEVELS.map((l) => n(l.level));
  const text = !job.length
    ? L("I found no requirements in that text. Put one on each line.", "Is text mein koi requirement nahi mili. Har line mein ek likhiye.", "इस टेक्स्ट में कोई ज़रूरत नहीं मिली। हर लाइन में एक लिखिए।", r)
    : [L(`${work} of ${job.length} match his work.`, `${job.length} mein se ${work} unke kaam se milti hain.`, `${job.length} में से ${work} उनके काम से मिलती हैं।`, r),
      studies ? L(`${studies} only in case studies.`, `${studies} sirf case studies mein.`, `${studies} सिर्फ़ केस स्टडी में।`, r) : "",
      none ? L(`${none} not on this site.`, `${none} is site par nahi.`, `${none} इस साइट पर नहीं।`, r) : ""].filter(Boolean).join(" ");
  return { text, speech: text, lang: r, kind: job.length ? "answer" : "none", source: "local", topic: "fit", job, links: [{ label: "Contact", to: "/contact" }],
    next: [L("What are his gaps?", "Unki kamzoriyan kya hain?", "उनकी कमियाँ क्या हैं?", r), L("Can he join immediately?", "Kya woh turant join kar sakte hain?", "क्या वे तुरंत जॉइन कर सकते हैं?", r)] };
}
