#!/usr/bin/env node
/** Build tool (never shipped): the picture on the 90-Day card. Three real study titles, set like "Three to start with" on
 *  The Teardown's card. Titles come from the archive data. Usage: node scripts/build-study-titles.mjs */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(APP, "public/screenshots/home");
const { outputFiles: [{ text }] } = await build({ stdin: { contents: 'export { CARD_STUDIES } from "./src/content/shots"; export { studyTitle } from "./src/lib/study-title";', resolveDir: APP }, bundle: true, write: false, format: "esm" });
const { CARD_STUDIES, studyTitle } = await import(`data:text/javascript;base64,${Buffer.from(text).toString("base64")}`);
const { studies } = JSON.parse(fs.readFileSync(path.join(APP, "src/data/generated/corpus.json"), "utf8"));
const font = fs.readdirSync(path.join(APP, "src"), { recursive: true }).map(String).find((f) => /hanken.*latin.*woff2$/i.test(f) && !/ext/i.test(f));
const face = `@font-face{font-family:H;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(APP, "src", font)).toString("base64")});font-weight:100 900}`;
const rows = CARD_STUDIES.map((day) => studies.find((s) => s.day === day)).map((s) => `<li><b>${studyTitle(s)}</b><span>${s.company}, ${s.category}</span></li>`).join("");

const browser = await chromium.launch();
for (const [name, w, scale] of [["wide", 800, 2], ["small", 384, 2.5]]) {
  const page = await browser.newPage({ viewport: { width: w, height: 200 }, deviceScaleFactor: scale });
  await page.setContent(`<style>${face}*{margin:0;padding:0;box-sizing:border-box}body{background:#fff;color:#121613;font:16px/1.4 H;padding:${w > 500 ? 24 : 20}px}h1{font-size:22px;line-height:32px;font-weight:600;padding-bottom:12px}li{list-style:none;border-top:1px solid #d5d9d6;padding:${w > 500 ? "18px 0 19px" : "13px 0"}}li:last-child{padding-bottom:0}b{display:block;font-size:${w > 500 ? 20 : 17}px;line-height:1.35;font-weight:600}span{display:block;margin-top:4px;color:#4d5650}</style><h1>Three of the ${studies.length} studies</h1><ul>${rows}</ul>`);
  await page.evaluate(() => document.fonts.ready);
  const png = path.join(OUT, `90-day-titles-${name}.png`);
  await page.screenshot({ path: png, fullPage: true }); // as tall as its three rows, with no empty one
  execFileSync("convert", [png, "-quality", "86", png.replace(".png", ".webp")]);
  fs.rmSync(png);
}
await browser.close();
