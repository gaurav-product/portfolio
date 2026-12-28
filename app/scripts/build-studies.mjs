#!/usr/bin/env node
/**
 * Renders the full text of all 90 case studies for the research reading pages.
 *
 *  - Source: gaurav-product/product-management-case-studies at the commit pinned
 *    in case-studies.lock.json (cloned into .cache/, never edited).
 *  - Each README and ASSUMPTIONS file is rendered from markdown to HTML and
 *    sanitised. Text is not rewritten. Relative links/images point at the same
 *    commit on GitHub. Shields.io badges become their own alt text (no third-
 *    party requests). Mermaid blocks keep their source; the page renders them.
 *  - Output: src/data/generated/studies/<day>.json, read by the route loader at
 *    prerender time, so study text never enters a JavaScript bundle.
 *  - A word-count check against the generated corpus fails the build if text
 *    is lost in rendering.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { trimTop } from "./study-top.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = path.resolve(APP, "..");
const lock = JSON.parse(fs.readFileSync(path.join(APP, "case-studies.lock.json"), "utf8"));
const CACHE = path.join(APP, ".cache/case-studies");
const OUT = path.join(APP, "src/data/generated/studies");

function git(args, cwd) { return execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "pipe"] }).toString().trim(); }
function ensureCheckout() {
  if (fs.existsSync(path.join(CACHE, ".git"))) {
    try { if (git(["rev-parse", "HEAD"], CACHE) === lock.commit) return; git(["fetch", "-q", "origin"], CACHE); }
    catch { /* fall through to checkout */ }
  } else {
    fs.mkdirSync(path.dirname(CACHE), { recursive: true });
    const local = process.env.CASE_STUDIES_DIR; // optional pre-existing clone
    git(["clone", "-q", local || lock.repo + ".git", CACHE]);
  }
  git(["-c", "advice.detachedHead=false", "checkout", "-q", lock.commit], CACHE);
}
ensureCheckout();

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(REPO, "site/corpus.js"), "utf8"), ctx);
const studies = ctx.window.GOS_CORPUS.studies;

const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
/** Decodes the HTML entities marked emits, so plain-text uses (the contents list) show "&", not "&amp;". */
const unescape = (t) => t.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", "#x27": "'", nbsp: " " })[e]);
const BLOB = (p) => `${lock.repo}/blob/${lock.commit}/${enc(p)}`;
const RAW = (p) => `${lock.repo.replace("github.com", "raw.githubusercontent.com")}/${lock.commit}/${enc(p)}`;
// External images in the source that no longer resolve (checked: HTTP 404) and have no copy in the
// repository. No substitute is used: the <img> is replaced at build time by the same plain note the
// reading page shows for any image that fails at runtime (research-detail.tsx, useMissingImages),
// so readers see no change and the browser makes no doomed request. Text is unchanged.
const DEAD_IMAGES = new Set([
  "https://github.com/user-attachments/assets/eedc9283-d605-4b8b-977c-da07c38e9eb2", // Day 01 Practo cover
]);
// External images in the source served from a local copy instead (the original file, unchanged), so the
// page makes no request to an outside host that can stall. Provenance and licence: public/studies/SOURCES.txt.
// The <img> keeps its alt, width and position; only src changes. Prefixed with the deploy base path.
const SITE_BASE = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const LOCAL_IMAGES = new Map([
  ["https://commons.wikimedia.org/wiki/Special:FilePath/PhonePe_Logo.svg", "studies/phonepe-logo.svg"], // Day 07, public domain (PD-textlogo)
]);
// Sentences that describe how THIS site serves something and stopped being true here. Exact match, or the build
// reports a problem. Findings, references and attribution are never touched.
const TEXT_FIXES = new Map([
  [7, [{
    why: "the logo is served from a local copy, not hotlinked",
    from: "Logo above is hotlinked directly from Wikimedia Commons [22] via its stable <code>Special:FilePath</code> redirect — the standard method Wikipedia itself uses to embed this file. Public-domain text logo, attributed above.",
    to: "Logo above is the Wikimedia Commons file [22]. The original study embeds it via its stable <code>Special:FilePath</code> redirect; this site serves an identical local copy of that file. Public-domain text logo, attributed above.",
  }]],
]);
/** Facts the archive still states in its author notes (the archive repo is never edited; this
 *  site shows the corrected wording). Owner's facts, Dec 2026: the public name is Gaurav Singh
 *  (legal name on the CV only); Associate Product Manager is a role he is applying for, never one
 *  he held. His title was retitled twice; it is now Product Associate – Research & Analytics
 *  (confirmed 25 Dec 2026); the programme was renamed. "If I joined X as an
 *  Associate Product Manager" is a hypothetical and stays. Aaroh is "a wellness guide that explains, and
 *  never diagnoses", never a "root cause" health platform, which sounds like diagnosis (proof pack, 26 Dec 2026). */
const FACT_FIXES = [
  [/Gaurav Kumar Singh/g, "Gaurav Singh"],
  [/\bis an Associate (?:Product Manager|Researcher)\b/g, "is a Product Associate – Research & Analytics"],
  [/(Gaurav Singh(?:<\/a>|<\/strong>)?(?: ·|,| —)) Associate (?:Product Manager|Researcher)\b/g, "$1 Product Associate – Research & Analytics"],
  [/AI-Enabled Product Management Program by Masai School × IIT Roorkee/g, "Future-Ready Product Management with Applied AI Program (iHUB DivyaSampark, IIT Roorkee, with Masai School)"],
  [/AI-Enabled Product Management certification(?:,| from) Masai School (?:in collaboration )?with IIT Roorkee faculty/g, "Future-Ready Product Management with Applied AI Program certificate (iHUB DivyaSampark, IIT Roorkee, with Masai School)"],
  [/\b(?:(An|an) )?AI-powered Root Cause Health (?:Navigator|Platform)( focused)?/g, (_, article, focused) =>
    `${article === "an" ? "a" : "A"} wellness guide that explains, and never diagnoses${focused ? ", focused" : ""}`],
];
const fixFacts = (html) => FACT_FIXES.reduce((h, [re, to]) => h.replace(re, to), html);
const SELF_CLAIM = /(?<!\bas an )Associate Product Manager|Associate Researcher|AI-Enabled Product Management|Gaurav Kumar Singh|Root Cause Health/;
const deadImageNote = (alt) =>
  `<span class="my-2 inline-block rounded-md border border-line-soft px-2.5 py-1 text-small text-dim" data-missing-image="">Image unavailable at its source${alt ? `: ${alt}` : ""}</span>`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const words = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’.%-]*/g) || []).length;

/** img.shields.io/badge/<label>-<message>-<color> → "label: message" (shields escaping: -- → -, __ → _, _ → space). */
function badgeText(href, alt) {
  const m = /\/badge\/([^?#]+)/.exec(href || "");
  if (!m) return alt || "";
  const parts = decodeURIComponent(m[1]).replace(/--/g, "\u0000").replace(/__/g, "\u0001").split("-").map((x) => x.replace(/\u0000/g, "-").replace(/_/g, " ").replace(/\u0001/g, "_"));
  if (parts.length >= 3) return `${parts[0]}: ${parts.slice(1, -1).join("-")}`;
  return parts[0] || alt || "";
}

function render(md, dir) {
  const toc = [];
  const used = new Map();
  // GitHub's heading-anchor algorithm (as github-slugger): decode entities, lowercase,
  // drop punctuation/emoji, spaces → hyphens (no collapsing), de-duplicate with -1, -2…
  const decode = (t) => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const slug = (t) => {
    let s = decode(t).toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "").replace(/ /g, "-") || "section";
    const base = s; let n = used.get(base) || 0;
    if (n) { while (used.has(`${base}-${n}`)) n++; s = `${base}-${n}`; }
    used.set(base, n + 1); used.set(s, used.get(s) || 1);
    return s;
  };
  const resolve = (href) => {
    if (!href || /^(https?:|mailto:|#)/i.test(href)) return href;
    return path.posix.normalize(path.posix.join(dir, decodeURIComponent(href)));
  };
  const lastOpen = [];
  const m = new Marked({ gfm: true });
  m.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slug(text);
        if (depth <= 3) toc.push({ id, text: unescape(text.replace(/<[^>]+>/g, "")), level: depth }); // React escapes it again on render
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        if ((lang || "").trim().toLowerCase() === "mermaid")
          return `<figure class="mermaid-block"><pre class="mermaid-src"><code>${esc(text)}</code></pre></figure>\n`;
        return `<pre><code class="language-${esc((lang || "text").split(/\s/)[0])}">${esc(text)}</code></pre>\n`;
      },
      image({ href, title, text }) {
        if (/img\.shields\.io|badgen\.net/.test(href || "")) return `<span class="md-badge">${esc(badgeText(href, text))}</span>`;
        const r = resolve(href);
        if (!/^https?:/i.test(r) && !fs.existsSync(path.join(CACHE, r))) return `<span class="md-missing">Image not in the repository: ${esc(text || r)}</span>`;
        const src = /^https?:/i.test(r) ? r : RAW(r);
        return `<img src="${esc(src)}" alt="${esc(text || "")}"${title ? ` title="${esc(title)}"` : ""} loading="lazy">`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const r = resolve(href);
        const url = !r || r.startsWith("#") || /^(https?:|mailto:)/i.test(r) ? r : BLOB(r);
        return `<a href="${esc(url || "#")}"${title ? ` title="${esc(title)}"` : ""}>${text}</a>`;
      },
    },
  });
  // Inline HTML in the source is kept but sanitised; badge <img> tags inside it become text too.
  const raw = m.parse(md.replace(/<img[^>]+src="(https:\/\/img\.shields\.io[^"]*)"[^>]*?(?:alt="([^"]*)")?[^>]*>/g, (_, src, alt) => `<span class="md-badge">${esc(badgeText(src, alt))}</span>`));
  let html = sanitizeHtml(raw, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "h1", "h2", "img", "details", "summary", "figure", "figcaption", "span", "del", "sup", "sub", "input"],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"], img: ["src", "alt", "title", "loading", "width", "height"],
      "*": ["id", "class", "align"], th: ["colspan", "rowspan", "align"], td: ["colspan", "rowspan", "align"],
      input: ["type", "checked", "disabled"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tag, attribs) => /^https?:/i.test(attribs.href || "") ? { tagName: "a", attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer" } } : { tagName: "a", attribs },
      input: (tag, attribs) => ({ tagName: "input", attribs: { ...attribs, disabled: "disabled" } }),
    },
  });
  // In-page links whose target heading does not exist in the source become plain text.
  // Markdown task-list checkboxes become text marks: a static document has no form controls.
  html = html.replace(/<input[^>]*type="checkbox"[^>]*>/g, (tag) => /checked/.test(tag) ? '<span class="md-check" aria-label="Done">☑</span>' : '<span class="md-check" aria-label="Not done">☐</span>');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  // Many source tables of contents were written by hand and do not match GitHub's anchors exactly
  // (single vs double hyphens around a dash, an invisible emoji variation selector, a shortened
  // heading). A link is re-pointed only when exactly ONE heading matches; otherwise it stays text.
  const norm = (x) => x.replace(/[\uFE0F\u200D]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const byNorm = new Map();
  for (const id of ids) { const k = norm(id); byNorm.set(k, [...(byNorm.get(k) || []), id]); }
  const target = (id) => {
    if (ids.has(id)) return id;
    const k = norm(id); if (!k) return null;
    const exact = byNorm.get(k) || [];
    if (exact.length === 1) return exact[0];
    if (exact.length > 1) return null; // ambiguous
    const prefixed = [...ids].filter((h) => norm(h).startsWith(k + "-")); // a shortened heading, at a word boundary
    return prefixed.length === 1 ? prefixed[0] : null;
  };
  let dead = 0;
  const fixed = html.replace(/<a href="#([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (all, raw, rest, text) => {
    let id = raw; try { id = decodeURIComponent(raw); } catch { /* keep as written */ }
    const t = target(id);
    if (t === id || t === raw) return all;
    if (t) { repointed++; return `<a href="#${esc(t)}"${rest}>${text}</a>`; }
    dead++; return `<span class="md-deadlink" title="Link target not present in the source document">${text}</span>`;
  });
  deadLinks += dead;
  // Images written as inline HTML in the source bypass the Markdown image renderer: resolve their
  // relative paths the same way (raw file at the pinned commit, or a visible "not in repository" note).
  let out = fixed.replace(/<img\b([^>]*?)\bsrc="([^"]+)"([^>]*)>/g, (all, pre, src, post) => {
    if (DEAD_IMAGES.has(src)) { const alt = (all.match(/alt="([^"]*)"/) || [])[1]; return deadImageNote(alt); }
    if (LOCAL_IMAGES.has(src)) return `<img${pre}src="${esc(SITE_BASE + LOCAL_IMAGES.get(src))}"${post}>`;
    if (/^(https?:|data:)/i.test(src)) return all;
    const r = resolve(src.replace(/&amp;/g, "&"));
    if (!fs.existsSync(path.join(CACHE, r))) { const alt = (all.match(/alt="([^"]*)"/) || [])[1]; return `<span class="md-missing">Image not in the repository: ${alt || esc(r)}</span>`; }
    return `<img${pre}src="${esc(RAW(r))}"${post}>`;
  });
  // The page owns the single <h1>, so study headings render one level down, and levels never skip
  // (h2 → h4 becomes h2 → h3). The original level is kept in data-l for styling. Text is unchanged.
  let prev = 1;
  out = out.replace(/<(\/?)h([1-6])\b([^>]*)>/g, (all, close, n, attrs) => {
    if (close) return `</h${close === "/" ? lastOpen.pop() : n}>`;
    const level = Math.min(Number(n) + 1, prev + 1, 6); prev = level; lastOpen.push(level);
    return `<h${level} data-l="${n}"${attrs}>`;
  });
  // Wide tables and code blocks scroll sideways; make them reachable by keyboard.
  out = out.replace(/<table>/g, '<table tabindex="0">').replace(/<pre>/g, '<pre tabindex="0">').replace(/<pre class="mermaid-src">/g, '<pre class="mermaid-src" tabindex="0">');
  // Empty header cells in the source get a screen-reader label so every column has a name.
  out = out.replace(/<th([^>]*)><\/th>/g, '<th$1><span class="sr-only">Unlabelled column</span></th>');
  return { html: out, toc };
}
let deadLinks = 0, repointed = 0;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const problems = [];
let totalWords = 0;
/** The owner's private phone number appears in some study footers. It is
 *  removed from the published text (and every removal is logged). */
const PHONE = /(?:\+?91[\s-]*)?8127[\s-]*5[\s-]*1[\s-]*2340/g;
const redactions = [];
const redact = (md, day, file) => md.replace(PHONE, () => { redactions.push(`Day ${day} ${file}`); return "[phone number removed — available on request]"; });
for (const s of studies) {
  const readmeFile = path.join(CACHE, s.readme_path);
  if (!fs.existsSync(readmeFile)) { problems.push(`Day ${s.day}: ${s.readme_path} missing at ${lock.commit}`); continue; }
  const md = redact(fs.readFileSync(readmeFile, "utf8"), s.day, "README");
  const readme = render(md, s.dir_path);
  for (const fix of TEXT_FIXES.get(s.day) || []) {
    if (!readme.html.includes(fix.from)) { problems.push(`Day ${s.day}: text fix no longer matches the source (${fix.why})`); continue; }
    readme.html = readme.html.replace(fix.from, fix.to);
  }
  readme.html = fixFacts(readme.html);
  if (SELF_CLAIM.test(readme.html)) problems.push(`Day ${s.day}: outdated author fact survives (${readme.html.match(SELF_CLAIM)[0]})`);
  let assumptions = null;
  if (s.assumptions_path && fs.existsSync(path.join(CACHE, s.assumptions_path))) {
    const a = render(redact(fs.readFileSync(path.join(CACHE, s.assumptions_path), "utf8"), s.day, "ASSUMPTIONS"), s.dir_path);
    assumptions = { html: fixFacts(a.html), toc: a.toc, url: BLOB(s.assumptions_path) };
  }
  const rendered = words(readme.html.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " "));
  const source = words(md.replace(/```mermaid[\s\S]*?```/g, ""));
  totalWords += rendered;
  if (rendered < source * 0.9) problems.push(`Day ${s.day}: rendered ${rendered} words vs ${source} in source`);
  let page = readme;
  try { page = trimTop(readme, s.day); } catch (e) { problems.push(e.message); }
  fs.writeFileSync(path.join(OUT, `${s.day}.json`), JSON.stringify({
    day: s.day, html: page.html, toc: page.toc, assumptions, words: rendered,
    mermaid: (md.match(/```mermaid/g) || []).length,
    source: { repo: lock.repo, commit: lock.commit, readme_url: BLOB(s.readme_path), path: s.readme_path },
  }));
}
if (problems.length) { console.error("build-studies:\n - " + problems.join("\n - ")); process.exit(1); }
if (redactions.length) console.log(`build-studies: redacted the owner's phone number in ${redactions.join(", ")}`);
if (repointed) console.log(`build-studies: ${repointed} in-page links re-pointed to their unique matching heading`);
if (deadLinks) console.log(`build-studies: ${deadLinks} in-page links have no single matching heading in the source; rendered as plain text`);
console.log(`build-studies: ${studies.length} studies rendered from ${lock.commit.slice(0, 7)} (${(totalWords / 1e6).toFixed(2)}M words)`);
