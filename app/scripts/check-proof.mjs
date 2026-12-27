#!/usr/bin/env node
// No proof, no claim (owner, 25 Dec 2026). Reads the built main pages and fails when text with a number
// in it has no proof mark beside it, when a mark points to an entry that src/content/proof.ts lacks, or when
// src/content/proof-places.ts names a page without the mark.
// "Beside it" means in the same paragraph, list item, table row or heading, or anywhere inside a block
// marked data-proof-scope that holds a mark (one mark for a whole table). Dates, years, versions and
// source tags (S14) are not claims. A UI counter opts out with data-proof-skip.
// Run after the build: node scripts/check-proof.mjs
import { createServer } from "vite";
import { unmarked } from "./proof-scan.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(APP, "build/client");
export const MAIN_PAGES = { "/": "index.html", "/projects": "projects/index.html", "/experience": "experience/index.html", "/ai-lab": "ai-lab/index.html", "/cv": "cv/index.html",
  // project pages, first three (owner, 25 Dec 2026)
  "/projects/careconnect": "projects/careconnect/index.html", "/projects/sehatbench": "projects/sehatbench/index.html", "/projects/aaroh": "projects/aaroh/index.html" };

if (import.meta.url === `file://${process.argv[1]}`) {
  const vite = await createServer({ root: APP, configFile: false, logLevel: "error", resolve: { alias: { "~": path.join(APP, "src") } }, server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true } });
  const { PROOF } = await vite.ssrLoadModule("/src/content/proof.ts");
  const { placeOf } = await vite.ssrLoadModule("/src/content/proof-places.ts");
  await vite.close();
  const known = new Set(PROOF.map((p) => p.id));
  let bad = 0;
  for (const [route, file] of Object.entries(MAIN_PAGES)) {
    const { misses, ids } = unmarked(fs.readFileSync(path.join(OUT, file), "utf8"));
    const unknown = [...new Set(ids.filter((id) => !known.has(id)))];
    for (const m of misses) console.error(`check-proof: ${route}: no proof mark beside "${m}"`);
    for (const id of unknown) console.error(`check-proof: ${route}: mark points to "${id}", which proof.ts does not have`);
    bad += misses.length + unknown.length;
  }
  // the guide opens the page a claim is written on: its mark must be there
  const pages = {};
  for (const p of PROOF) {
    const [route, anchor] = placeOf(p.id).split("#");
    pages[route] ??= fs.readFileSync(path.join(OUT, route, "index.html"), "utf8");
    if (!pages[route].includes(anchor ? `id="${anchor}"` : `data-proof="${p.id}"`)) { console.error(`check-proof: proof-places.ts sends "${p.id}" to ${route}, which has no mark for it`); bad++; }
  }
  if (bad) { console.error(`check-proof: ${bad} problem(s). Add an entry to src/content/proof.ts and a mark beside the claim, or remove the claim.`); process.exit(1); }
  console.log(`check-proof: every number on ${Object.keys(MAIN_PAGES).length} checked pages has a proof mark, and every mark has an entry (${PROOF.length} entries)`);
}
