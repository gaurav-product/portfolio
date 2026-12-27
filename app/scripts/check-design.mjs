#!/usr/bin/env node
/** Design guard: fails the build on the legacy fonts and colour, any text size, weight or letter spacing outside
 *  the ten text styles (app.css, tests/unit/type.test.ts), spaced capitals, cyan or violet, corner sizes outside 0 / 10 / 14 / 16 / 28 / 32 px (controls are fully
 *  round) and page colours that ignore the light or dark mode. Per-page rules (ten styles, green on paper, one main button) are checked
 *  in the browser by tests/e2e/design.spec.ts. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RULES = [
  [/\bInter\b(?!\w)|Space Grotesk|space-grotesk|fontsource-variable\/inter/, "legacy font (Inter or Space Grotesk)"],
  [/#4DFF4D/i, "legacy green #4DFF4D"],
  [/\b(?:uppercase|tracking-(?:wide|wider|widest|\[\.?\d))/, "spaced capitals"],
  [/text-transform:\s*uppercase/, "spaced capitals"],
  [/\b(?:text|bg|border)-(?:cyan|violet)\b/, "cyan or violet"],
  [/\brounded-\[(?!(?:10|14|16|28|32|0)px\])[^\]]+\]/, "corner outside 0 / 10 / 14 / 16 / 28 / 32 px"],
  [/\btone-(?:paper|dark)\b|\bbg-white\b(?!\/)/, "fixed light or dark colour (use the named colours, which know both modes)"],
];
// Type: one named style per text. The style carries its own weight, line height and letter spacing.
const TITLE = "text-(?:hero|title|section|statement|card|number|sheet)";
const TYPE = [
  [/(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/, "text size outside the ten styles"],
  [/(?<![\w-])text-\[(?:length:)?[\d.]+(?:px|rem|em|vw)\]/, "text size outside the ten styles"],
  [/(?<![\w-])(?:tracking|leading)-[\w[]/, "letter spacing or line height outside the ten styles"],
  [/(?<![\w-])font-(?:thin|extralight|light|medium|bold|extrabold|black|\[)/, "weight outside the ten styles (use font-semibold for a bold word)"],
  [new RegExp(`"[^"]*(?<![\\w-])(?:${TITLE}\\b[^"]*(?<![\\w-])font-(?:semibold|normal)|font-(?:semibold|normal)\\b[^"]*(?<![\\w-])${TITLE})\\b`), "a title style has its own weight"],
  [/\b(?:fontSize|fontWeight|letterSpacing):/, "text style written in a component"],
  [/(?<![\w-])font-size:(?!\s*(?:var\(--text-|min\(var\(--text-|max\(16px, var\(--text-|1\.05em|inherit))/, "text size outside the ten styles"],
  [/(?<![\w-])font-weight:(?!\s*(?:var\(|(?:400|600|inherit)\b))/, "weight outside the ten styles"],
  [/(?<![\w-])letter-spacing:(?!\s*(?:var\(|0(?![.\d])|normal))/, "letter spacing outside the ten styles"],
  [/(?<![\w-])font:(?!\s*(?:var\(--text-|(?:400|600) var\(--text-))/, "text style outside the ten"],
];
// the CV is set for one printed page; .tour and .planet belong to the 3D pages; @font-face names a font's own range;
// .weigh is the one effect that changes a weight
const TYPE_SKIP = { file: /routes[\\/]cv\.tsx$|[\\/]Oz\.tsx$/, line: /#cv|\.tour-|\.planet-|@font-face|\.weigh\b|@media print|font-size: 9pt/ };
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
    const type = TYPE_SKIP.file.test(file) || TYPE_SKIP.line.test(line) ? [] : TYPE;
    for (const [re, why] of [...RULES, ...type]) if (re.test(line)) hits.push(`${path.relative(APP, file)}:${i + 1}  ${why}: ${line.trim().slice(0, 110)}`);
  });
}
if (hits.length) {
  console.error(`check-design: ${hits.length} problem(s)\n` + hits.join("\n"));
  process.exit(1);
}
console.log("check-design: fonts, colours, the ten text styles, capitals and corners follow the final look");
