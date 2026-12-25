// Renders the Open Graph / social card (1200x630 PNG) on the paper template (scripts/og-template.mjs), with
// the name and tagline from src/content/profile.ts and the real CareConnect screen. Output:
// ../brand/preview/og-default-1200x630.png (copied to public/og-default.png by prepare-data). Run: node scripts/build-og.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cardHtml } from "./og-template.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(APP, "src/content/profile.ts"), "utf8");
// the profile's own top-level keys (two-space indent), not a social entry's `name: "LinkedIn"`
const pick = (k) => src.match(new RegExp(`^  ${k}: "([^"]+)"`, "m"))[1];
const [name, brandLine, tagline, support] = [pick("name"), pick("brandLine"), pick("tagline"), pick("heroSupport")];
// the tagline is the title; the support line (role, years, place, availability) is the one marked line
const html = cardHtml(APP, {
  label: name, title: tagline, mark: support, body: "",
  foot: "Gaurav.OS portfolio", screen: { file: "/screenshots/frames/careconnect-800.webp", name: "CareConnect" },
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = path.join(APP, "../brand/preview/og-default-1200x630.png");
await page.screenshot({ path: out });
await browser.close();
console.log(`og: ${name} · ${brandLine} -> ${path.relative(process.cwd(), out)} (${fs.statSync(out).size} bytes)`);
