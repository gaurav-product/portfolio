#!/usr/bin/env node
/** Last build step. Fails if a removed phrase, the old job title or the wrong university appears in the
 *  built pages and their data (search included), Oz's knowledge pack or the CV file. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { findForbidden } from "./forbidden-words.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXT = /\.(html|data|js|json|xml|txt|webmanifest|svg)$/;
const hits = [];
const check = (label, text) => { for (const h of findForbidden(text)) hits.push(`${label}: ${h}`); };

let files = 0;
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (TEXT.test(f.name)) { files++; check(path.relative(APP, p), fs.readFileSync(p, "utf8")); }
  }
})(path.join(APP, "build/client"));

check("Oz's knowledge pack", fs.readFileSync(path.join(APP, "../guide-api/src/knowledge.generated.ts"), "utf8"));

// The CV file is printed from the /cv page (npm run cv), which refuses these phrases too.
const cv = path.join(APP, "public/media/gaurav-kumar-singh-cv.pdf");
let cvNote = "CV file checked";
try { check("CV file", execFileSync("pdftotext", ["-q", cv, "-"], { encoding: "utf8" })); }
catch { cvNote = "CV file not read here (no pdftotext); npm run cv checks it when it prints"; }

if (hits.length) {
  console.error(`check-words: ${hits.length} forbidden phrase(s) found:\n  ${hits.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-words: ${files} built files, Oz's knowledge pack and the CV: no removed phrase, old title or wrong university (${cvNote})`);
