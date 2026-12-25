#!/usr/bin/env node
/** Design guard (design add-on): fails the build on the legacy fonts and colour, text sizes under
 *  15 px, spaced capitals, cyan or violet, and corner sizes outside 0 / 10 / 14 px (round only for
 *  dots, the photo and Oz). Per-page rules (ten styles, green on paper, one main button) are checked
 *  in the browser by tests/e2e/design.spec.ts. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RULES = [
  [/\bInter\b(?!\w)|Space Grotesk|space-grotesk|fontsource-variable\/inter/, "legacy font (Inter or Space Grotesk)"],
  [/#4DFF4D/i, "legacy green #4DFF4D"],
  [/\btext-\[(?:[0-9]|1[0-4])(?:\.\d+)?px\]/, "text under 15 px"],
  [/font-size:\s*(?:[0-9]|1[0-4])(?:\.\d+)?px/, "text under 15 px"],
  [/\b(?:uppercase|tracking-(?:wide|wider|widest|\[\.?\d))/, "spaced capitals"],
  [/text-transform:\s*uppercase/, "spaced capitals"],
  [/\b(?:text|bg|border)-(?:cyan|violet)\b/, "cyan or violet"],
  [/\brounded-\[(?!10px\]|14px\]|0px\])[^\]]+\]/, "corner outside 0 / 10 / 14 px"],
];
// the 3D worlds draw their own scenes; their canvas labels are not page text
const SKIP = [/[\\/]universe[\\/]/, /[\\/]explore[\\/]/, /[\\/]routes[\\/](universe|tour|world|teardown-world|venture-world|explore|district)\.tsx$/];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.(tsx|ts|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

const hits = [];
for (const file of walk(path.join(APP, "src"))) {
  if (SKIP.some((r) => r.test(file))) continue;
  fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const [re, why] of RULES) if (re.test(line)) hits.push(`${path.relative(APP, file)}:${i + 1}  ${why}: ${line.trim().slice(0, 110)}`);
  });
}
if (hits.length) {
  console.error(`check-design: ${hits.length} problem(s)\n` + hits.join("\n"));
  process.exit(1);
}
console.log("check-design: fonts, colours, text sizes, capitals and corners follow the design add-on");
