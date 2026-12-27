#!/usr/bin/env node
/** Build tool (never shipped): renders the paper objects in scripts/paper-scenes/ to still pictures without a
 *  background, one for the light page and one for the dark page. One camera, one light, one paper; only the object
 *  changes. Writes public/scenes/<id>-<light|dark>.webp. Usage: node scripts/build-paper-scenes.mjs [id ...] */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(APP, "public/scenes");
const IDS = ["ai-lab", "experience", "research", "contact"];
const TYPES = { ".html": "text/html", ".js": "text/javascript" };

const server = http.createServer((req, res) => {
  const p = path.join(APP, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(APP) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const ids = process.argv.slice(2).length ? process.argv.slice(2) : IDS;
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
for (const id of ids) for (const tone of ["light", "dark"]) {
  await page.goto(`http://localhost:${port}/scripts/paper-scenes/scene.html?obj=${id}&w=1200&h=900&tone=${tone}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  await page.addStyleTag({ content: "html,body{background:transparent!important}" });
  const png = path.join(OUT, `${id}-${tone}.png`), webp = png.replace(".png", ".webp");
  await page.locator("canvas").screenshot({ path: png, omitBackground: true });
  execFileSync("convert", [png, "-quality", "84", "-define", "webp:method=6", "-define", "webp:alpha-quality=95", webp]);
  fs.rmSync(png);
  console.log(path.basename(webp), Math.round(fs.statSync(webp).size / 1024), "KB");
}
await browser.close();
server.close();
