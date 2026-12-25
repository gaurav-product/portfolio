#!/usr/bin/env node
/** Build tool (never shipped): renders the paper scene in scripts/paper-scenes/ to still pictures.
 *  One camera, one light, one paper material; only the object changes (master prompt section 3, design
 *  add-on: objects lie on light paper, shadow to the lower left; a dark version only for black pages).
 *  Writes public/scenes/<id>-<1600|800>.webp and .avif, plus a <id>-phone-800 crop.
 *  AVIF needs Python Pillow 11.3+ with AVIF (PAPER_PYTHON=/path/to/python); without it, WebP only.
 *  Usage: node scripts/build-paper-scenes.mjs [id ...] */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(APP, "public/scenes");
// page id -> tone of the page it sits on
export const SCENES = { work: "paper", experience: "paper", research: "paper", "ai-lab": "paper", contact: "paper", try: "dark" };
const PY = process.env.PAPER_PYTHON;
const TYPES = { ".html": "text/html", ".js": "text/javascript" };

const server = http.createServer((req, res) => {
  const p = path.join(APP, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(APP) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

fs.mkdirSync(OUT, { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const report = [];
for (const id of ids) {
  const tone = SCENES[id];
  for (const [frame, w, h, name] of [["desktop", 1600, 900, `${id}-1600`], ["phone", 800, 320, `${id}-phone-800`]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`http://localhost:${port}/scripts/paper-scenes/scene.html?obj=${id}&w=${w}&h=${h}&tone=${tone}&frame=${frame}`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
    const png = path.join(OUT, `${name}.png`);
    await page.locator("canvas").screenshot({ path: png });
    await page.close();
    const outs = [[name, png]];
    if (frame === "desktop") { const half = path.join(OUT, `${id}-800.png`); execFileSync("convert", [png, "-resize", "800x450", half]); outs.push([`${id}-800`, half]); }
    for (const [n, src] of outs) {
      execFileSync("convert", [src, "-quality", "80", "-define", "webp:method=6", path.join(OUT, `${n}.webp`)]);
      if (PY) execFileSync(PY, ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=60,speed=4)", src, path.join(OUT, `${n}.avif`)]);
      fs.rmSync(src);
      const kb = (f) => fs.existsSync(f) ? Math.round(fs.statSync(f).size / 1024) : "-";
      report.push(`${n}: webp ${kb(path.join(OUT, n + ".webp"))} KB, avif ${kb(path.join(OUT, n + ".avif"))} KB`);
    }
  }
}
await browser.close();
server.close();
console.log(report.join("\n"));
