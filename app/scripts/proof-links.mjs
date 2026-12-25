#!/usr/bin/env node
// Weekly proof-link check (owner, 25 Dec 2026). Opens every proof link in src/content/proof.ts and reports the
// broken ones. A site that only turns robots away (401, 403, 429, 999 or a bot challenge) is "check by hand",
// not broken. Links inside this site are checked against the list of built pages.
// Run: node scripts/proof-links.mjs   (writes a table to $GITHUB_STEP_SUMMARY when it is set)
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Robots-only answers: the page may be fine for a person. */
const BY_HAND = new Set([401, 403, 429, 999]);

/** "ok", "hand" (check by hand) or "broken", from an HTTP status (0 = no answer at all). */
export function classify(status, body = "") {
  if (status >= 200 && status < 400) return /cf-challenge|captcha|are you a robot/i.test(body) ? "hand" : "ok";
  if (BY_HAND.has(status)) return "hand";
  if (status === 503 && /cf-challenge|cloudflare|captcha/i.test(body)) return "hand";
  return "broken";
}

/** The site path a link points to, without its #fragment or ?query, and without a trailing slash. */
export const sitePath = (href) => href.split(/[?#]/)[0].replace(/(.)\/+$/, "$1");

async function open(url) {
  const ctl = AbortSignal.timeout(20_000);
  const headers = { "user-agent": "Mozilla/5.0 (proof-link check; +https://gaurav-product.github.io/portfolio/proof)" };
  try {
    const r = await fetch(url, { redirect: "follow", headers, signal: ctl });
    const body = (await r.text()).slice(0, 4000);
    return { status: r.status, kind: classify(r.status, body) };
  } catch (e) {
    return { status: 0, kind: "broken", note: String(e.cause?.code ?? e.name ?? e) };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const vite = await createServer({ root: APP, configFile: false, logLevel: "error", resolve: { alias: { "~": path.join(APP, "src") } }, server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true } });
  const { PROOF } = await vite.ssrLoadModule("/src/content/proof.ts");
  const { staticPaths } = await vite.ssrLoadModule("/src/content/routes-manifest.ts");
  await vite.close();
  const pages = new Set(staticPaths());

  /** a page on this site must be a built page; a file must be in public/ */
  const local = (href) => {
    const at = sitePath(href);
    const ok = /\.[a-z0-9]+$/i.test(at) ? fs.existsSync(path.join(APP, "public", at)) : pages.has(at);
    return { status: 200, kind: ok ? "ok" : "broken", note: "on this site" };
  };
  const all = PROOF.flatMap((p) => [p.href && { href: p.href, id: p.id }, p.also && { href: p.also.href, id: p.id }]).filter(Boolean);
  const links = [...new Map(all.map((p) => [p.href, p])).values()];
  const rows = [];
  for (const p of links) {
    const r = p.href.startsWith("/") ? local(p.href) : await open(p.href);
    rows.push({ ...r, href: p.href, id: p.id });
  }
  const n = (k) => rows.filter((r) => r.kind === k).length;
  const lines = [
    `## Proof links: ${n("broken")} broken, ${n("hand")} to check by hand, ${n("ok")} fine`,
    "", "| Result | Status | Entry | Link |", "| --- | --- | --- | --- |",
    ...rows.filter((r) => r.kind !== "ok").map((r) => `| ${r.kind === "broken" ? "Broken" : "Check by hand"} | ${r.status || r.note} | ${r.id} | ${r.href} |`),
  ];
  console.log(lines.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
  process.exit(n("broken") ? 1 : 0);
}
