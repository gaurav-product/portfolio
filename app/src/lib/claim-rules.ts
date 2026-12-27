/** "Try a small version of my claim checker": fixed rules that mark risky words. No AI, and the text never leaves the
 *  browser. It is a taste of the method, not the skill itself: the skill reads meaning, these rules read words. */
export interface ClaimFlag { start: number; end: number; text: string; rule: string; why: string }

const WORD_RULES: { rule: string; re: RegExp; why: string }[] = [
  { rule: "Proof word", re: /\bclinically proven\b|\bscientifically proven\b|\bproven to\b/gi, why: "Needs an independent trial for this exact claim and these people." },
  { rule: "Guarantee", re: /\bguarantee[sd]?\b/gi, why: "No result can be guaranteed. Say what usually happens, and how you know." },
  { rule: "Health effect", re: /\bcures?\b|\bcured\b|\btreats?\b|\bheals?\b/gi, why: "A health effect needs strong evidence. Try \"may help\", with the source." },
  { rule: "Superlative", re: /\b(?:best|#1|number one|world[- ]class|leading|unbeatable)\b/gi, why: "Best compared with what? Name the comparison, or drop the word." },
  { rule: "Absolute", re: /\b100%|\balways\b|\bnever fails\b|\beveryone\b/gi, why: "An absolute needs proof for every case." },
];

const NUMBER = /\b\d[\d,]*(?:\.\d+)?\s*(?:%|\+|x\b|k\b)?/g;
const SOURCED = /\(|\bsource\b|\baccording to\b|https?:\/\//i;
const YEAR = /^(?:19|20)\d\d$/;

export function checkClaims(text: string): ClaimFlag[] {
  const flags: ClaimFlag[] = [];
  for (const { rule, re, why } of WORD_RULES)
    for (const m of text.matchAll(re)) flags.push({ start: m.index!, end: m.index! + m[0].length, text: m[0], rule, why });
  // a number with no source in the same sentence (years are not claims)
  for (const s of text.matchAll(/[^.!?\n]+[.!?]?/g)) {
    if (SOURCED.test(s[0])) continue;
    for (const m of s[0].matchAll(NUMBER)) {
      const t = m[0].trim();
      if (YEAR.test(t)) continue;
      const start = s.index! + m.index!;
      flags.push({ start, end: start + t.length, text: t, rule: "Number without a source", why: "Where does this number come from? Add the source, or label it an estimate." });
    }
  }
  // keep the first flag where two overlap
  return flags.sort((a, b) => a.start - b.start).filter((f, i, all) => !all.slice(0, i).some((g) => f.start < g.end));
}

export const CLAIM_SAMPLES = [
  "Our app is clinically proven to cure stress, guaranteed.",
  "We are the best wellness app, with 10,000 happy users.",
  "This may help some people sleep better. Talk to a doctor if problems continue.",
];
