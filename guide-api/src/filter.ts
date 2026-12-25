/**
 * The answer filter. An AI answer may use only numbers and names the knowledge
 * pack contains: one unknown figure, employer, university, city or person
 * rejects the whole answer, and the visitor gets the site's checked fallback
 * instead. It is strict on purpose: a false rejection costs one honest
 * "I don't know", a false pass could publish an invented fact.
 *
 * Numbers: every digit string (Devanagari digits too, thousands separators
 * removed) and number words above ten in English, Hinglish and Hindi
 * ("twenty", "hundreds", "hazaar", "लाख"). Words for one to ten are allowed:
 * they are everyday words ("one of his projects", "two challenges").
 * Names: Latin-script words with a capital letter. A run of them must appear in
 * the pack as a whole, so "IIT Delhi" is rejected even though the pack has both
 * "IIT" and "Delhi".
 * Numbers next to names: when a sentence names something, each of its numbers
 * must appear in a sentence of the pack about that name (a sentence counts as
 * being about what its entry's first sentence names). The pack's "500+ users"
 * belong to LYBL, so "CareConnect has 500 users" is rejected.
 * Known gap: a name written in Devanagari is not checked; the prompt asks for
 * names in Latin script.
 */
import { HINGLISH_WORDS } from "./knowledge.generated";

/** NFD, without combining accents or the Devanagari nukta, so spellings compare equal. */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f\u093c]/g, "");

const NUMBER_WORDS: Record<string, number> = Object.fromEntries(Object.entries({
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, dozen: 12, dozens: 12,
  hundred: 100, hundreds: 100, thousand: 1e3, thousands: 1e3, lakh: 1e5, lakhs: 1e5, million: 1e6, millions: 1e6,
  crore: 1e7, crores: 1e7, billion: 1e9, billions: 1e9,
  // Hinglish
  bees: 20, tees: 30, chalis: 40, pachas: 50, pachaas: 50, sau: 100, hazaar: 1e3, hazar: 1e3, hajar: 1e3,
  // Hindi
  "बीस": 20, "तीस": 30, "चालीस": 40, "पचास": 50, "सौ": 100, "हज़ार": 1e3, "लाख": 1e5, "करोड़": 1e7,
}).map(([k, v]) => [plain(k), v]));

/** Every number an answer states, as canonical strings ("1,00,000" and "100000" are the same). */
export function numbersIn(s: string): Set<string> {
  const t = plain(s).replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/(\d),(?=\d)/g, "$1");
  const out = new Set<string>();
  for (const m of t.matchAll(/\d+(?:\.\d+)?/g)) out.add(String(Number(m[0])));
  for (const w of t.toLowerCase().split(/[^a-z\u0900-\u0963\u0971-\u097f]+/)) {
    const n = NUMBER_WORDS[w];
    if (n !== undefined) out.add(String(n));
  }
  return out;
}

/** Lowercase words for comparing names: a possessive 's is dropped, other apostrophes removed. */
const nameWords = (s: string) => plain(s).replace(/['’]s\b/g, "").replace(/['’]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export interface NameRun { raw: string; words: string[]; initial: boolean }

function startsSentence(t: string, at: number): boolean {
  const before = t.slice(0, at);
  const gap = before.match(/[\s"“”‘’'(\[*]*$/)?.[0] ?? "";
  const prev = before.slice(0, before.length - gap.length);
  return prev === "" || gap.includes("\n") || /[.!?:;।•\-–—]$/.test(prev);
}

/** Runs of capitalised Latin words ("Live Your Best Life", "IIT Delhi", "CareConnect"), and whether each starts a sentence. */
export function namesIn(s: string): NameRun[] {
  const t = plain(s);
  const runs: NameRun[] = [];
  let cur: NameRun | null = null;
  let end = 0;
  for (const m of t.matchAll(/[A-Za-z][A-Za-z0-9]*(?:[.'’-][A-Za-z0-9]+)*/g)) {
    const tok = m[0], at = m.index ?? 0, capital = /[A-Z]/.test(tok);
    if (cur && capital && t.slice(end, at) === " ") { cur.words.push(tok); cur.raw += ` ${tok}`; end = at + tok.length; continue; }
    if (cur) { runs.push(cur); cur = null; }
    if (capital) { cur = { raw: tok, words: [tok], initial: startsSentence(t, at) }; end = at + tok.length; }
  }
  if (cur) runs.push(cur);
  return runs;
}

/** Ordinary words that may start a sentence with a capital letter, beyond those in the pack itself. */
const STARTERS = new Set([
  "yes", "no", "sure", "sorry", "hi", "hello", "hey", "okay", "ok", "absolutely", "unfortunately", "currently", "also", "however",
  "overall", "here", "there", "i", "im", "its", "thats", "theres", "hes", "his", "he", "they", "their", "you", "your", "we", "our",
  "haan", "ji", "nahi", "nahin", "abhi", "iske", "uske", "inke", "unka", "unki", "unke", "unhe", "unhein", "yeh", "ye", "aapko", "aap",
  "lekin", "par", "toh", "to", "sirf", "bas", "phir", "isliye", "matlab",
  ...HINGLISH_WORDS,
]);

/** Words that do not say whose number it is: the pack is all about Gaurav, and months, pronouns and articles name nothing. */
const NOT_SUBJECTS = new Set([...STARTERS,
  "the", "a", "an", "in", "at", "on", "of", "for", "to", "and", "or", "it", "this", "that", "these", "those", "with", "from", "by", "as",
  "since", "after", "before", "during", "when", "while", "both", "all", "each", "every", "some", "many", "most", "more", "gaurav", "singh", "oz",
  "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec", "january", "february", "march", "april",
  "june", "july", "august", "september", "october", "november", "december",
]);

/** Sentences and lines. "M.Sc. is" splits too, which only makes a piece smaller. */
const sentences = (s: string) => s.split(/(?<=[.!?।])\s+|\n+/).map((x) => x.trim()).filter(Boolean);

/**
 * The pack's facts: every sentence, each with the first sentence of its entry in front, because that
 * is where the pack says what the entry is about ("- Aaroh — a wellness guide that explains, and never diagnoses.").
 * An entry is a line and the indented lines below it.
 */
function facts(pack: string): string[] {
  const out: string[] = [];
  let head = "";
  for (const line of pack.split("\n")) {
    if (!line.trim()) { head = ""; continue; }
    const parts = sentences(line);
    if (!/^\s/.test(line) || !head) head = parts[0];
    for (const part of parts) out.push(part === head ? part : `${head} ${part}`);
  }
  return out;
}

export interface PackIndex { words: Set<string>; text: string; numbers: Set<string>; facts: { text: string; numbers: Set<string> }[] }

/**
 * Index a knowledge pack once. `names`: words the pack itself does not use (such as "Oz").
 * `aliases`: short and long forms of one name ({ lybl: "live your best life" }), so an entry with either has both.
 */
export function indexPack(pack: string, opts: { names?: string[]; aliases?: Record<string, string> } = {}): PackIndex {
  const w = nameWords(`${pack} ${(opts.names ?? []).join(" ")} ${Object.keys(opts.aliases ?? {}).join(" ")}`);
  const withAliases = (t: string) => Object.entries(opts.aliases ?? {}).reduce((acc, [short, long]) =>
    acc.includes(` ${long} `) || acc.includes(` ${short} `) ? `${acc}${short} ${long} ` : acc, t);
  return {
    words: new Set(w), text: ` ${w.join(" ")} `, numbers: numbersIn(pack),
    facts: facts(pack).map((f) => ({ text: withAliases(` ${nameWords(f).join(" ")} `), numbers: numbersIn(f) })),
  };
}

function known(words: string[], idx: PackIndex): boolean {
  const w = words.flatMap(nameWords);
  if (!w.length) return true;
  return w.length === 1 ? idx.words.has(w[0]) : idx.text.includes(` ${w.join(" ")} `);
}

/** The pack's form of a run of capitalised words, or null when the pack does not have it. */
function knownForm(run: NameRun, idx: PackIndex): string[] | null {
  if (known(run.words, idx)) return run.words;
  // a sentence can open with an ordinary word before a name: "His Product Management Intern role", "Woh New Delhi mein hain"
  const first = nameWords(run.words[0]).join(" ");
  if (run.initial && (STARTERS.has(first) || idx.words.has(first)) && known(run.words.slice(1), idx)) return run.words.slice(1);
  return null;
}

/** The numbers and names in an answer that the pack does not contain. Empty means the answer may be shown. */
export function uncheckedTerms(answer: string, idx: PackIndex): string[] {
  const bad = new Set<string>();
  for (const n of numbersIn(answer)) if (!idx.numbers.has(n)) bad.add(n);
  for (const run of namesIn(answer)) if (!knownForm(run, idx)) bad.add(run.raw);
  // a number in a sentence that names something must appear in a pack sentence about that name
  for (const sentence of sentences(answer)) {
    const nums = [...numbersIn(sentence)].filter((n) => idx.numbers.has(n));
    if (!nums.length) continue;
    const subjects = namesIn(sentence).map((r) => knownForm(r, idx)).filter((f): f is string[] => !!f)
      .map((f) => f.flatMap(nameWords)).filter((w) => w.some((x) => !NOT_SUBJECTS.has(x))).map((w) => w.join(" "));
    if (!subjects.length) continue;
    for (const n of nums) if (!idx.facts.some((f) => f.numbers.has(n) && subjects.some((s) => f.text.includes(` ${s} `)))) bad.add(`${n} (${subjects[0]})`);
  }
  return [...bad];
}
