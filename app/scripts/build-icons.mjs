#!/usr/bin/env node
// Browser icons from scripts/icons/sheet.svg (design add-on: a paper sheet, folded corner, one #B7FF35 line).
// Writes public/favicon.svg, apple-touch-icon.png (180), icon-192.png, icon-512.png and icon-maskable-512.png
// (the sheet inside the 80% safe zone on paper). Run: node scripts/build-icons.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = fs.readFileSync(path.join(APP, "scripts/icons/sheet.svg"), "utf8");
fs.writeFileSync(path.join(APP, "public/favicon.svg"), svg);
const OUT = [
  // [file, size, share of the square the sheet fills, background]
  ["apple-touch-icon.png", 180, 0.78, "#F4F7F4"],
  ["icon-192.png", 192, 1, "transparent"],
  ["icon-512.png", 512, 1, "transparent"],
  ["icon-maskable-512.png", 512, 0.62, "#F4F7F4"],
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, size, fill, bg] of OUT) {
  await page.setViewportSize({ width: size, height: size });
  const inner = Math.round(size * fill);
  await page.setContent(`<body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg}">${svg.replace('width="32" height="32"', `width="${inner}" height="${inner}"`)}</body>`);
  await page.screenshot({ path: path.join(APP, "public", file), omitBackground: bg === "transparent" });
  console.log(`icon: ${file} ${size}px ${fs.statSync(path.join(APP, "public", file)).size} bytes`);
}
await browser.close();
