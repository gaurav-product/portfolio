#!/usr/bin/env node
// Social preview cards (1200×630 PNG) for the 7 project worlds and project pages, built only from
// existing approved art (brand artwork or the original 3D render) and the projects' own text in
// src/content (name, status, subtitle). Output: public/og/<slug>.png. Run: node scripts/build-og-projects.mjs
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vite = await createServer({ root: APP, configFile: false, logLevel: "error", resolve: { alias: { "~": path.join(APP, "src") } }, server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true } });
const { projects } = await vite.ssrLoadModule("/src/content/projects.ts");
const { profile } = await vite.ssrLoadModule("/src/content/profile.ts");
await vite.close();

const MIME = { ".woff2": "font/woff2", ".webp": "image/webp" };
const url = (p) => `data:${MIME[path.extname(p)]};base64,${fs.readFileSync(path.join(APP, p)).toString("base64")}`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fonts = `@font-face{font-family:Inter;src:url(${url("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")})}
@font-face{font-family:SG;font-weight:700;src:url(${url("node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2")})}
@font-face{font-family:Mono;src:url(${url("node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2")})}`;

fs.mkdirSync(path.join(APP, "public/og"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// typographic cards only (no artwork): status, name, subtitle and the project's own one-line summary
for (const w of projects.filter((p) => p.slug !== "90-day-case-studies")) {
  const line = w.brief?.problem ?? w.oneLine;
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${fonts}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#080B09;position:relative;overflow:hidden;font-family:Inter;color:#F4F7F4;padding:68px 72px}
.bar{width:56px;height:6px;background:#B7FF35;border-radius:3px}
.s{margin-top:34px;display:inline-block;font:500 15px Mono;letter-spacing:.14em;color:#F4F7F4;border:1px solid #3A433D;border-radius:999px;padding:7px 14px;text-transform:uppercase}
h1{margin-top:24px;font:700 84px/1 SG;letter-spacing:-2px}
.sub{margin-top:14px;font-size:30px;color:#A3ABA5}
p{margin-top:26px;font-size:25px;line-height:1.4;color:#C9D2CD;width:1000px}
.f{position:absolute;left:72px;bottom:56px;font:500 15px Mono;letter-spacing:.22em;color:#8A928C;text-transform:uppercase}
</style><div class="bar"></div><div class="s">${esc(w.status)}</div><h1>${esc(w.name)}</h1><div class="sub">${esc(w.subtitle)}</div><p>${esc(line)}</p>
<div class="f">${esc(profile.name)} · ${esc(w.kindLabel)}</div>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(APP, `public/og/${w.slug}.png`);
  await page.screenshot({ path: out });
  console.log(`og: ${w.slug} -> ${fs.statSync(out).size} bytes`);
}
await browser.close();
