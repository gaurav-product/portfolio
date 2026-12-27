#!/usr/bin/env node
/** Build tool (never shipped): one still picture for each stop of the solar system, for visitors who don't get the moving
 *  one, and for the moment before it has loaded. Drawn by the same code (src/system/space.ts), so they always match it.
 *  Writes public/solar/stills/<stop>-<wide|tall>.webp. Usage: node scripts/build-solar-stills.mjs */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(APP, "public/solar/stills");
const SHAPES = { wide: { width: 1600, height: 1000, scale: 1 }, tall: { width: 390, height: 844, scale: 2 } };
const js = `import { createSpace } from "./src/system/space"; import { studyLights as studies } from "./src/content/study-lights"; import { STOPS } from "./src/content/stops";
  const none = () => {}; window.stops = STOPS.map((s) => s.id);
  window.space = createSpace(document.querySelector("canvas"), { studies, still: true, force: true, onPoint: none, onOpen: none, onFrame: none, onLost: none });`;
const { outputFiles: [{ text }] } = await build({ stdin: { contents: js, resolveDir: APP }, alias: { "~": path.join(APP, "src") },
  define: { "import.meta.env": '{"BASE_URL":"/"}' }, bundle: true, write: false, format: "iife", minify: true });

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let total = 0;
for (const [shape, s] of Object.entries(SHAPES)) {
  const page = await browser.newPage({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.scale });
  page.on("pageerror", (e) => { throw e; });
  await page.route("**/*", (r) => {
    const { pathname } = new URL(r.request().url());
    return pathname === "/" ? r.fulfill({ contentType: "text/html", body: "<style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>" }) : r.fulfill({ path: path.join(APP, "public", pathname) });
  });
  await page.goto("http://stills.local/");
  await page.addScriptTag({ content: text });
  for (const [i, id] of (await page.evaluate(() => window.stops)).entries()) {
    await page.evaluate((n) => window.space.go(n, true), i);
    await page.waitForLoadState("networkidle"); await page.waitForTimeout(900);
    const png = path.join(OUT, `${id}-${shape}.png`), webp = png.replace(".png", ".webp");
    await page.screenshot({ path: png });
    execFileSync("convert", [png, "-quality", "74", "-define", "webp:method=6", webp]);
    fs.rmSync(png);
    const size = fs.statSync(webp).size; total += size;
    console.log(path.basename(webp), Math.round(size / 1024), "KB");
  }
}
console.log("in all", Math.round(total / 1024), "KB");
await browser.close();
