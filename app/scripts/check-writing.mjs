#!/usr/bin/env node
/** Last build step. Fails if a built page breaks a writing rule: a long dash, a word on the "don't use" list, or a sentence
 *  over 25 words (full case studies may run longer). The 90 studies and the live demos are other documents, so they are left out. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pageTexts, writingProblems } from "./writing-rules.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.join(APP, "build/client");
const titles = JSON.parse(fs.readFileSync(path.join(APP, "src/data/generated/corpus.json"), "utf8")).studies.map((s) => s.title.replace(/^.*?( — |: )/, ""));
const OTHER = /^(research\/\d+|live|studies)(\/|$)/;
const hits = new Map();
let pages = 0;
for (const f of fs.readdirSync(ROOT, { recursive: true })) {
  const p = String(f).replace(/\\/g, "/");
  if (!p.endsWith("index.html") || OTHER.test(p)) continue;
  pages++;
  for (const { text, inCase } of pageTexts(fs.readFileSync(path.join(ROOT, p), "utf8")))
    for (const why of writingProblems(text, { long: !inCase, titles })) hits.set(`${why}: ${text.slice(0, 220)}`, `/${p.replace(/\/?index\.html$/, "")}`);
}
if (hits.size) {
  console.error([...hits].map(([h, p]) => `check-writing: ${p}: ${h}`).join("\n") + `\ncheck-writing: ${hits.size} text(s) break a writing rule.`);
  process.exit(1);
}
console.log(`check-writing: ${pages} pages: no long dash, no word on the "don't use" list, no sentence over 25 words`);
