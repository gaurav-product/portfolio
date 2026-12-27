// The site's writing rules, kept apart so the build step and the unit tests share them.
import { JSDOM } from "jsdom";

const MAX_WORDS = 25;
const BANNED = /(?<![\w-])(passionate|innovative|cutting-edge|seamless(?:ly)?|robust|leverag(?:e|es|ed|ing)|empower(?:s|ed|ing)?|unlock(?:s|ed|ing)?|delve|spearhead(?:ed)?|synergy|game-changing|world-class|honest(?:ly)?|thoughtful(?:ly)?|simple|simply|powerful|carefully|pivot(?:s|ed|ing)?|beachhead|derived|corpus|layers?|engine|held-out|invariant|instrument it|deterministic)(?![\w-])/i;

/** Words that belong to someone else: a person, a record or a study title. They stay as they were written. */
const NOT_MINE = [
  /“[^”]*”/g,
  /Never diagnose — understand, explain, recommend, support/g, // the decision log's own entry
];

/** Each rule a text breaks. `long` turns the sentence-length rule on (full case studies may run longer). */
export function writingProblems(text, { long = true, titles = [] } = {}) {
  let t = text;
  for (const re of NOT_MINE) t = t.replace(re, " ");
  for (const title of titles) t = t.replaceAll(title, " ");
  t = t.replace(/\s+/g, " ").trim();
  const out = [];
  if (t !== "—" && t.includes("—")) out.push("long dash");
  const word = t.match(BANNED);
  if (word) out.push(`“${word[0]}”`);
  if (long) for (const s of t.split(/(?<=[.!?:])\s+/)) { const n = s.split(" ").length; if (n > MAX_WORDS) out.push(`${n} words`); }
  return out;
}

const BLOCK = new Set("P DIV LI H1 H2 H3 H4 H5 H6 TD TH DT DD SECTION ARTICLE HEADER FOOTER MAIN NAV UL OL DL BUTTON LABEL SUMMARY DETAILS FIGURE FIGCAPTION TR TABLE BR OPTION TITLE BODY".split(" "));
const SKIP = "script,style,svg,noscript,template,pre,code,blockquote,[data-proof-slip],[data-quote]";
const blockSpan = (el) => /(^|\s)(block|flex|grid|inline-flex|inline-block)(\s|$)/.test(el.getAttribute("class") ?? "");

/** The texts of one built page as a visitor reads them: one for each block, plus names, descriptions and picture texts.
 *  `inCase` marks the full case study of a project page. */
export function pageTexts(html) {
  const { document } = new JSDOM(html).window;
  for (const el of document.querySelectorAll(SKIP)) el.remove();
  const out = [];
  let buf = "", inCase = false;
  const flush = () => { const t = buf.replace(/\s+/g, " ").trim(); if (t) out.push({ text: t, inCase }); buf = ""; };
  (function walk(node) {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) buf += n.data;
      if (n.nodeType !== 1) continue;
      const block = BLOCK.has(n.tagName) || blockSpan(n), was = inCase;
      if (block) flush();
      if (n.hasAttribute("data-case-text")) inCase = true;
      for (const a of ["alt", "aria-label", "placeholder"]) if (n.getAttribute(a)) out.push({ text: n.getAttribute(a), inCase });
      walk(n);
      if (block) flush();
      inCase = was;
    }
  })(document.documentElement);
  for (const m of document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]')) out.push({ text: m.content, inCase: false });
  return out;
}
