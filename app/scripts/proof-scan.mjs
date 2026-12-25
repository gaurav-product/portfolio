// The scan behind check-proof.mjs, kept apart so unit tests can use it without Vite.
import { JSDOM } from "jsdom";

const MONTH = "(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
const NOT_CLAIMS = [
  new RegExp(`\\b(\\d{1,2}\\s)?${MONTH}\\.?\\s(19|20)\\d\\d\\b`, "g"), // 25 Dec 2026, Apr 2025
  /\b(19|20)\d\d\b/g, // a year on its own
  /\bv\d+(\.\d+)+\b/g, // v0.1.0
  /\bS\d{1,2}\b/g, // source tags
  /\bD-\d\d\b/g, // decision ids (D-01)
  /\b3D\b/g, // the 3D views
  /\b(Experiment|EXP) \d{3}\b/g, // experiment numbers
  /\b60(-second| seconds)\b/g, // the name of Oz's short tour
  /\S+\.md\b/g, // a cited file such as docs/16-learnings.md: the source, not a claim
];
const BLOCK = "p,li,dd,dt,figure,figcaption,blockquote,h1,h2,h3,h4,h5,h6,caption,summary";

export function claimDigits(text) {
  let t = text;
  for (const re of NOT_CLAIMS) t = t.replace(re, " ");
  return /\d/.test(t);
}

export function unmarked(html) {
  const { document } = new JSDOM(html).window;
  for (const el of document.querySelectorAll("script,style,noscript,template,header,footer,[data-proof-skip],[data-proof-slip]")) el.remove();
  const misses = [];
  const walker = document.createTreeWalker(document.body, 4 /* text */);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.replace(/\s+/g, " ").trim();
    if (!text || !claimDigits(text)) continue;
    const el = n.parentElement;
    const block = el.closest("tr") ?? el.closest(BLOCK) ?? el;
    if (block.querySelector("[data-proof]")) continue;
    const scope = el.closest("[data-proof-scope]");
    if (scope?.querySelector("[data-proof]")) continue;
    misses.push(text.slice(0, 120));
  }
  const ids = [...document.querySelectorAll("[data-proof]")].map((m) => m.getAttribute("data-proof"));
  return { misses: [...new Set(misses)], ids };
}

