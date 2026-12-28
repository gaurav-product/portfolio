/** The reading page shows a study's title, day number and contents once, in its own header. The archive's cover repeats them
 *  (some with another day number). So here the badges and hand-written contents are left out, and the cover, author and file
 *  notes move to a folded part at the end. The study itself is unchanged. The archive is never edited, and every page links
 *  to the full original. */

/** Day numbers a study states about itself, where they differ from its folder and this site: study -> what its text says. */
const OTHER_DAY = { 8: 7, 9: 8, 10: 9, 11: 10, 12: 11, 27: 24, 74: 75, 75: 74 };
const name = (words) => new RegExp(`^[\\p{Extended_Pictographic}\\uFE0F\\s]*(?:\\d+\\.\\s*)?(?:${words})\\s*$`, "iu");
const REPEAT = name("badges|table of contents|contents"), COVER = name("cover(?: page)?|repository metadata");
const SERIES = /\b(?:90 days of|(?:90|30)[- ]day|day:? ?0?\d+ ?(?:of|\/) ?\d0|day \d+ of (?:a|the) \d0|series — day)\b/i;
const NOTES = /\bAuthor\b|programmatic checks|Note on this file/, BANNER = /[╔═]{4}|not in the repository|unavailable at its source|Cover image:|Image Note|Banner Placeholder|Cover banner suggestion/;
const FILE_ROW = /^(?:repository|folder|companion|day\b|day number|case study|challenge|series|format|status|type|author|word count|length|reading time|licen[cs]e|version|verification|derived|assumptions|checks|gate|diagrams?|sections)\b/i;
const BLOCK = /<(p|blockquote|table|pre|ul|ol|figure)\b[^>]*>[\s\S]*?<\/\1>|<hr\s*\/?>|<br\s*\/?>|<span class="md-missing">[\s\S]*?<\/span>/g;

const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ").trim();
/** What is kept of a cover: facts about the company and the research. Rows and lines about the file or the series go. */
const factsOnly = (html) => html.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => (FILE_ROW.test(text(row)) || SERIES.test(text(row)) ? "" : row))
  .replace(/<table[^>]*>(?:(?!<td)[\s\S])*?<\/table>/g, "")
  .replace(BLOCK, (b, tag) => (!tag || BANNER.test(text(b)) || (tag !== "table" && text(b).length < 160 && SERIES.test(text(b))) ? "" : b)).trim();
const balanced = (html) => ["details", "p", "blockquote", "table"].every((t) => (html.match(new RegExp(`<${t}[\\s>]`, "g")) || []).length === (html.match(new RegExp(`</${t}>`, "g")) || []).length);

export function trimTop({ html, toc }, day) {
  const notes = [], left = [], gone = new Set();
  /** The lines before the first real part: what only names the series goes, what describes the file moves to the end. */
  const lead = (part) => part.replace(BLOCK, (block, tag) => {
    if (!tag) return "";
    const words = text(block.replace(/<span class="md-badge">[\s\S]*?<\/span>/g, ""));
    if (BANNER.test(words) && words.length < 500 && !/<td/.test(block)) return "";
    if (/^Badges:?$/i.test(words)) return "";
    if (/md-badge/.test(block) && words.length < 40) return "";
    if (words.length < 1200 && NOTES.test(words)) { notes.push(block); return ""; }
    return words.length < 160 && SERIES.test(words) ? "" : block;
  });
  // the archive uses <div> only to centre its cover
  const parts = html.replace(/<\/?div\b[^>]*>/g, "").split(/(?=<h[2-6] data-l=)/);
  let title = false, started = false; // the first top-level heading is the study's title
  const kept = parts.map((part) => {
    const h = /^<h([2-6]) data-l="(\d)"[^>]*?id="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>\s*/.exec(part);
    if (!h) return lead(part);
    const [all, , level, id, inner] = h, head = text(inner), body = part.slice(all.length);
    if (REPEAT.test(head) || COVER.test(head)) {
      if (!balanced(body)) throw new Error(`Day ${day}: "${head}" shares a block with the next part`);
      left.push(head); gone.add(id);
      if (COVER.test(head)) notes.push(body);
      return "";
    }
    if (started) return part;
    if (!title && level === "1") { title = true; gone.add(id); return lead(body); }
    if (head.length < 90 && SERIES.test(head)) { gone.add(id); return lead(body); }
    started = /^\d+\. |summary|glance/i.test(head) || text(body).length > 2500;
    return started ? part : all + lead(body);
  });
  let out = kept.join("").replace(/^(?:\s*<hr\s*\/?>)+/, "");
  // a closing line that only points to the neighbouring days: the page has its own previous and next
  out = out.replace(/<p>(?:(?!<\/p>)[\s\S])*?Day \d+ of 90\s*·\s*←(?:(?!<\/p>)[\s\S])*<\/p>/g, "");
  const facts = notes.map(factsOnly).filter((n) => text(n).length > 20);
  if (facts.length) out += `\n<details class="study-notes"><summary>Notes from the original cover</summary>\n${facts.join("\n")}\n</details>\n`;
  // links to a part that is left out become plain text
  out = out.replace(/<a href="#([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (all, id, t) => (gone.has(id) ? t : all));
  const other = OTHER_DAY[day];
  if (other) out = out.replace(new RegExp(`\\b(Day:?(?:<[^>]+>|\\s)*)0?${other}(\\s*(?:/|of(?: the)?)\\s*90)`, "g"), `$1${day}$2`).replace(new RegExp(`(PM Challenge: Day )0?${other}\\b`, "g"), `$1${day}`);
  return { html: out, toc: toc.filter((t) => !gone.has(t.id)), left };
}
