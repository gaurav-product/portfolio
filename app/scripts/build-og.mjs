// Renders the Open Graph / social card (1200×630 PNG) from the owner's Gaurav.OS
// logo plus real text, so the public name and tagline stay in sync with
// src/content/profile.ts. Output: ../brand/preview/og-default-1200x630.png
// (copied to public/og-default.png by prepare-data). Run: node scripts/build-og.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// embedded as data URIs: a page set from a string cannot load file:// resources
const MIME = { ".woff2": "font/woff2", ".webp": "image/webp" };
const url = (p) => `data:${MIME[path.extname(p)]};base64,${fs.readFileSync(path.join(APP, p)).toString("base64")}`;
const src = fs.readFileSync(path.join(APP, "src/content/profile.ts"), "utf8");
// the profile's own top-level keys (two-space indent), not a social entry's `name: "LinkedIn"`
const pick = (k) => src.match(new RegExp(`^  ${k}: "([^"]+)"`, "m"))[1];
const [name, brandLine, tagline] = [pick("name"), pick("brandLine"), pick("tagline")];
const support = pick("heroSupport");
// typographic card in the brand palette (CLAUDE.md): obsidian, off-white, one #B7FF35 accent
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(${url("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")})}
@font-face{font-family:SG;font-weight:700;src:url(${url("node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2")})}
@font-face{font-family:Mono;src:url(${url("node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2")})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#080B09;position:relative;overflow:hidden;font-family:Inter;color:#F4F7F4;padding:72px}
.bar{position:absolute;left:72px;top:72px;width:56px;height:6px;background:#B7FF35;border-radius:3px}
.n{margin-top:40px;font:500 18px Mono;letter-spacing:.24em;color:#A3ABA5;text-transform:uppercase}
h1{margin-top:22px;font:700 92px/1 SG;letter-spacing:-2.5px;width:1000px}
p{margin-top:30px;font-size:28px;line-height:1.4;color:#A3ABA5;width:1056px}
.f{position:absolute;left:72px;bottom:60px;font:500 16px Mono;letter-spacing:.2em;color:#8A928C}
</style><div class="bar"></div><div class="n">${name}</div><h1>${tagline}</h1><p>${support}</p><div class="f">GAURAV.OS · PORTFOLIO</div>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = path.join(APP, "../brand/preview/og-default-1200x630.png");
await page.screenshot({ path: out });
await browser.close();
console.log(`og: ${name} · ${brandLine} -> ${path.relative(process.cwd(), out)} (${fs.statSync(out).size} bytes)`);
