#!/usr/bin/env node
/** Build tool (never shipped): the three still pictures of the AI scene, in both lights, for visitors who do not get the
 *  moving one. Drawn by the same code (src/components/ai-field/field.ts), so they always match it.
 *  Writes public/scenes/ai-field-<1|2|3>-<light|dark>.webp. Usage: node scripts/build-ai-stills.mjs */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(APP, "public/scenes");
const STEPS = [0.08, 0.46, 1]; // how far the scene is at each of the three texts
const { outputFiles: [{ text }] } = await build({ stdin: { contents: 'import { createField } from "./src/components/ai-field/field"; window.createField = createField;', resolveDir: APP },
  alias: { "~": path.join(APP, "src") }, bundle: true, write: false, format: "iife", minify: true });

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.setContent('<style>html,body{margin:0;background:transparent}canvas{display:block;width:1200px;height:900px}</style><canvas></canvas>');
await page.addScriptTag({ content: text });
await page.evaluate(() => { window.field = window.createField(document.querySelector("canvas"), true); window.field.size(); });
for (const light of ["light", "dark"]) {
  await page.evaluate((dark) => window.field.theme(dark), light === "dark");
  for (const [i, p] of STEPS.entries()) {
    const png = path.join(OUT, `ai-field-${i + 1}-${light}.png`), webp = png.replace(".png", ".webp");
    await page.evaluate((at) => window.field.draw(at), p);
    await page.locator("canvas").screenshot({ path: png, omitBackground: true });
    execFileSync("convert", [png, "-resize", "900x675", "-quality", "62", "-define", "webp:method=6", "-define", "webp:alpha-quality=55", webp]);
    fs.rmSync(png);
    console.log(path.basename(webp), Math.round(fs.statSync(webp).size / 1024), "KB");
  }
}
await browser.close();
