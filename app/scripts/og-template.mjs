// One share-card template (design add-on 3.5): paper, one marked line behind black text, and the real
// product screen in the site's frame when there is one. Used by build-og.mjs and build-og-projects.mjs.
import fs from "node:fs";
import path from "node:path";

const MIME = { ".woff2": "font/woff2", ".webp": "image/webp" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function cardHtml(APP, { label, title, mark, body, foot, screen }) {
  const url = (p) => `data:${MIME[path.extname(p)]};base64,${fs.readFileSync(path.join(APP, p)).toString("base64")}`;
  const shot = screen && fs.existsSync(path.join(APP, "public", screen.file)) ? screen : null;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Hanken;font-weight:400 700;src:url(${url("src/fonts/hanken-grotesk-latin.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#F4F7F4;position:relative;overflow:hidden;font-family:Hanken;color:#080B09}
.t{position:absolute;left:72px;top:72px;width:${shot ? 540 : 1000}px}
.l{font:600 24px Hanken;color:#4B534D}
h1{margin-top:20px;font:600 ${shot ? 56 : 84}px/1.04 Hanken;letter-spacing:-1.5px}
.k{margin-top:22px;font:600 28px/1.45 Hanken}.m{background:#B7FF35;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:1px 6px}
p{margin-top:26px;font-size:24px;line-height:1.4;color:#4B534D}
.f{position:absolute;left:72px;bottom:56px;font:400 20px Hanken;color:#4B534D}
.s{position:absolute;left:664px;top:96px;width:472px;background:#fff;border:1px solid rgba(8,11,9,.18);border-radius:14px;overflow:hidden;
   box-shadow:-18px 24px 48px -28px rgba(8,11,9,.38)}
.b{height:34px;display:flex;align-items:center;gap:8px;padding:0 14px;border-bottom:1px solid rgba(8,11,9,.12);font:600 15px Hanken;color:#4B534D}
.b i{width:8px;height:8px;border-radius:50%;background:#A3ABA5}
.s img{display:block;width:472px;height:295px;object-fit:cover;object-position:top}
</style>
<div class="t"><div class="l">${esc(label)}</div><h1>${esc(title)}</h1>${mark ? `<div class="k"><span class="m">${esc(mark).split(" · ").map((x) => (x.length <= 14 ? x.replaceAll(" ", "&nbsp;") : x)).join("&nbsp;· ")}</span></div>` : ""}${body ? `<p>${esc(body)}</p>` : ""}</div>
${shot ? `<figure class="s"><div class="b"><i></i>${esc(shot.name)}</div><img src="${url("public" + shot.file)}" alt=""></figure>` : ""}
<div class="f">${esc(foot)}</div>`;
}
