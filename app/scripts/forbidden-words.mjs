/** Phrases that must not appear anywhere a visitor, a search engine or Oz can show them: the old job
 *  title, the wrong university, the old first line, and notes about how the site works (owner's final
 *  prompt, Dec 2026). The build fails on a match (scripts/check-words.mjs). */
export const FORBIDDEN = [
  { re: /Associate Researcher/i, why: "old job title; it is now Product Associate – Research & Analytics" },
  { re: /Chaudhary Charan Singh|\bCCS University\b/i, why: "wrong university" },
  { re: /researcher moving into product/i, why: "old first line" },
  { re: /Owner['’]s career facts/i, why: "a note about how the site works" },
  { re: /Category is derived by rule/i, why: "a note about how the site works" },
  { re: /never retyped/i, why: "a note about how the site works" },
  { re: /Text cover/i, why: "a note about how the site works" },
  { re: /NOT DOCUMENTED publicly/i, why: "a note about how the site works" },
];

/** Each forbidden phrase found in the text, with the reason. */
export const findForbidden = (text) =>
  FORBIDDEN.filter(({ re }) => re.test(text)).map(({ re, why }) => `"${text.match(re)[0]}" (${why})`);
