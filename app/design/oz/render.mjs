// Renders the Oz design sheet: bundles sheet.tsx with esbuild, writes the HTML,
// screenshots it with Playwright. Usage: node design/oz/render.mjs <outDir>
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const app = resolve(here, "../..");
const out = resolve(process.argv[2] ?? resolve(app, "design/oz/out"));
mkdirSync(out, { recursive: true });

const bundle = resolve(out, "sheet.bundle.cjs");
await build({ entryPoints: [resolve(here, "sheet.tsx")], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: bundle, logLevel: "warning" });
const { sheetHtml } = createRequire(import.meta.url)(bundle);
const fontDir = pathToFileURL(resolve(app, "node_modules/@fontsource/space-grotesk/files")).href;
const htmlPath = resolve(out, "oz-sheet.html");
writeFileSync(htmlPath, sheetHtml(fontDir));

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1560, height: 1000 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(htmlPath).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(out, "oz-sheet.png"), fullPage: true });
await browser.close();
console.log("wrote", htmlPath, "and oz-sheet.png");
