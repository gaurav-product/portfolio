// One share picture (final look, step 7): the site's soft colour field, one marked line under the words, and the real
// product screen on the project's own card colour. Used by build-og.mjs and build-og-projects.mjs. The colours are read
// from src/app.css, so the picture and the page stay the same.
import fs from "node:fs";
import path from "node:path";

const MIME = { ".woff2": "font/woff2", ".webp": "image/webp" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function cardHtml(APP, { label, title, mark, body, foot, screen, color = "sage" }) {
  const css = fs.readFileSync(path.join(APP, "src/app.css"), "utf8");
  const v = (name) => { const m = css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`)); if (!m) throw new Error(`${name} is not in app.css`); return m[1]; };
  const url = (p) => `data:${MIME[path.extname(p)]};base64,${fs.readFileSync(path.join(APP, p)).toString("base64")}`;
  const shot = screen && fs.existsSync(path.join(APP, "public", screen)) ? screen : null;
  const long = title.length > 24;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Hanken;font-weight:400 700;src:url(${url("src/fonts/hanken-grotesk-latin.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:Hanken;color:${v("--color-ink")};background:
 radial-gradient(60% 80% at 0% 0%,${v("--tint-home-1")},transparent 70%),radial-gradient(60% 90% at 100% 0%,${v("--tint-home-2")},transparent 70%),radial-gradient(70% 70% at 40% 110%,${v("--tint-home-3")},transparent 70%),${v("--color-bg")}}
.t{position:absolute;left:64px;top:64px;width:${shot ? 500 : 1000}px}
.l{font:600 24px Hanken;color:${v("--color-muted")}}
h1{margin-top:20px;font:620 ${shot ? (long ? 50 : 60) : 84}px/1.06 Hanken;letter-spacing:-.025em;text-wrap:balance}
.k{margin-top:22px;font:600 26px/1.5 Hanken}.m{background:linear-gradient(${v("--color-marker")},${v("--color-marker")}) 0 92%/100% .4em no-repeat;box-decoration-break:clone;-webkit-box-decoration-break:clone}
p{margin-top:26px;font-size:26px;line-height:1.4;color:${v("--color-muted")}}
.f{position:absolute;left:64px;bottom:56px;width:${shot ? 500 : 1000}px;font:600 22px/1.4 Hanken;text-wrap:balance}
.p{position:absolute;inset:24px;border-radius:36px;background:${v(`--card-${color}`)}}
.c{position:absolute;left:612px;top:56px;width:640px;height:518px;border-radius:36px;background:${v(`--card-${color}`)}}
.c img{position:absolute;left:44px;top:60px;width:620px;height:398px;object-fit:cover;object-position:0 0;border-radius:16px;box-shadow:0 0 0 1px rgba(18,22,19,.12),0 30px 60px -30px rgba(18,22,19,.45)}
</style>
${shot ? `<div class="c"><img src="${url("public" + shot)}" alt=""></div>` : `<div class="p"></div>`}
<div class="t"><div class="l">${esc(label)}</div><h1>${esc(title)}</h1>${mark ? `<div class="k"><span class="m">${esc(mark).split(" · ").map((x) => (x.length <= 14 ? x.replaceAll(" ", "&nbsp;") : x)).join("&nbsp;· ")}</span></div>` : ""}${body ? `<p>${esc(body)}</p>` : ""}</div>
<div class="f">${esc(foot)}</div>`;
}
