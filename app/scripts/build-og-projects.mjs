#!/usr/bin/env node
// Social preview cards (1200×630 PNG) for the project pages, built only from
// the real screens (content/shots.ts, content/frames.ts) and the projects' own text in
// src/content (name, status, subtitle). Output: public/og/<slug>.png. Run: node scripts/build-og-projects.mjs
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cardHtml } from "./og-template.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vite = await createServer({ root: APP, configFile: false, logLevel: "error", resolve: { alias: { "~": path.join(APP, "src") } }, server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true } });
const { projects } = await vite.ssrLoadModule("/src/content/projects.ts");
const { profile } = await vite.ssrLoadModule("/src/content/profile.ts");
const { sentenceLabel } = await vite.ssrLoadModule("/src/lib/label.ts");
const { FRAMES } = await vite.ssrLoadModule("/src/content/frames.ts");
const { SHOTS } = await vite.ssrLoadModule("/src/content/shots.ts");
const { cardColor } = await vite.ssrLoadModule("/src/content/project-color.ts");
await vite.close();

fs.mkdirSync(path.join(APP, "public/og"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// status, name, the subtitle as the one marked line, and the real screen, when there is one, on the project's own colour
for (const w of projects.filter((p) => p.slug !== "90-day-case-studies")) {
  const screen = SHOTS[w.slug] ? `/screenshots/home/${SHOTS[w.slug].file ?? w.slug}-wide.webp` : FRAMES[w.slug]?.small;
  await page.setContent(cardHtml(APP, {
    label: sentenceLabel(w.status), title: w.name, mark: w.subtitle,
    body: screen ? "" : w.brief?.problem ?? w.oneLine,
    foot: `${profile.name} · ${w.kindLabel}`,
    screen, color: cardColor(w.slug),
  }), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(APP, `public/og/${w.slug}.png`);
  await page.screenshot({ path: out });
  console.log(`og: ${w.slug} -> ${fs.statSync(out).size} bytes`);
}
await browser.close();
