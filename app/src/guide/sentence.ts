/** The sentence a proof mark stands beside, found on the page itself: of the sentences before the mark, the one that says the claim. */
import { proof } from "~/content/proof";

const BLOCK = "p,li,h1,h2,h3,h4,h5,h6,dt,dd,th,td,figcaption,blockquote,summary,label";
const NOT_WORDS = "button,[popover],script,style,.sr-only,[aria-hidden='true']";

/** The words of a block, in order, without its buttons and hidden parts. */
function words(block: Element): Text[] {
  const out: Text[] = [], walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode as Text, skip = t.parentElement?.closest(NOT_WORDS);
    if (t.data.trim() && !(skip && block.contains(skip))) out.push(t);
  }
  return out;
}

/** Every sentence written before a mark, in its own block, in order. */
function sentencesBefore(mark: Element): Range[] {
  let block = mark.parentElement;
  while (block && !block.matches(BLOCK) && getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
  let before: Text[] = [];
  // a mark can stand alone beside its words: then look one level further out
  for (let i = 0; block && i < 4 && !before.length; i++) {
    before = words(block).filter((t) => t.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!before.length) block = block.parentElement;
  }
  if (!before.length) return [];
  // only the last block of words before the mark, never two paragraphs
  const own = before.at(-1)!.parentElement!.closest(BLOCK);
  if (own && own !== block && !own.contains(mark)) before = before.filter((t) => own.contains(t));
  const text = before.map((t) => t.data).join(""), end = text.trimEnd().length;
  const starts = [text.length - text.trimStart().length, ...[...text.slice(0, end).matchAll(/[.!?]["”’)]*\s+| · /g)].map((m) => m.index + m[0].length)];
  return starts.map((from, i) => rangeOf(before, from, i + 1 < starts.length ? from + text.slice(from, starts[i + 1]).replace(/[\s·]+$/, "").length : end)).filter((r) => r !== null);
}

const parts = (t: string) => new Set(t.toLowerCase().match(/\d+|\p{L}{4,}/gu) ?? []);
/** How well a sentence says a claim: the words they share. A number counts three times. */
export function match(sentence: string, claim: string): number {
  const said = parts(sentence);
  return [...parts(claim)].reduce((n, w) => n + (said.has(w) ? (/\d/.test(w) ? 3 : 1) : 0), 0);
}

/** The sentence a mark stands for: of those before it, the one that says the claim best, and the nearest one if two are equal. */
export function sentenceOf(mark: Element, claim = ""): Range | null {
  const score = (r: Range) => match(r.toString(), claim);
  return sentencesBefore(mark).reduce<Range | null>((best, r) => (best && score(best) > score(r) ? best : r), null);
}

/** Only dates, such as "Apr 2025 – Feb 2026" */
const DATES = /^(?:[\s\d–-]|\b[A-Z][a-z]{2}\b|\bpresent\b)+$/;

/** Where a claim is said best on the page: the mark and its sentence. A mark beside a date or a tag stands for the heading of its card. */
export function findClaim(id: string, claim: string): { mark: HTMLElement; range: Range } | null {
  let best: { mark: HTMLElement; range: Range; score: number } | null = null;
  for (const mark of document.querySelectorAll<HTMLElement>(`main button[data-proof="${id}"]`)) {
    let range = sentenceOf(mark, claim), score = range && !DATES.test(range.toString()) ? match(range.toString(), claim) : 0;
    for (let card = mark.parentElement; !score && card && card.tagName !== "MAIN"; card = card.parentElement) {
      const head = card.querySelector("h1,h2,h3,h4");
      if (!head) continue;
      const on = words(head);
      if (on.length && match(head.textContent!, claim)) { range = rangeOf(on, 0, on.reduce((n, t) => n + t.data.length, 0)); score = 1; }
      break;
    }
    if (range && (!best || score > best.score)) best = { mark, range, score };
  }
  return best;
}

function rangeOf(nodes: Text[], from: number, to: number): Range | null {
  const range = document.createRange();
  let at = 0, started = false;
  for (const n of nodes) {
    const next = at + n.data.length;
    if (!started && from < next) { range.setStart(n, from - at); started = true; }
    if (started && to <= next) { range.setEnd(n, to - at); return range; }
    at = next;
  }
  return null;
}

/** One box for each line of the text. */
export function linesOf(range: Range) {
  const lines: { left: number; right: number; top: number; bottom: number }[] = [];
  for (const r of range.getClientRects()) {
    if (r.width < 1) continue;
    const line = lines.find((l) => Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top) > r.height / 2);
    if (line) { line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right); line.bottom = Math.max(line.bottom, r.bottom); }
    else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
  }
  return lines;
}

/** The proof entries behind selected words: the marks whose sentence they touch, or the mark of the block they stand in. */
export function proofsAt(range: Range): string[] {
  const at = range.commonAncestorContainer, near = (at instanceof Element ? at : at.parentElement)!;
  const page = near.closest("main") ?? document.body, ids = new Set<string>();
  for (const m of page.querySelectorAll("button[data-proof]")) {
    const id = m.getAttribute("data-proof")!, s = sentenceOf(m, proof(id).claim);
    if (s && s.compareBoundaryPoints(Range.END_TO_START, range) < 0 && s.compareBoundaryPoints(Range.START_TO_END, range) > 0) ids.add(id);
  }
  if (!ids.size) near.closest("[data-proof-scope]")?.querySelectorAll("button[data-proof]").forEach((m, i) => { if (i < 2) ids.add(m.getAttribute("data-proof")!); });
  return [...ids].slice(0, 3);
}

const LETTER = /[\p{L}\p{M}\p{N}]/u;
/** How many characters before and after a selection belong to the words it cuts. "21 emergency rul" lacks one: "es". */
export function cutOff(before: string, picked: string, after: string): [string, string] {
  const head = LETTER.test(picked[0] ?? "") ? before.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*['’-]?$/u)?.[0] ?? "" : "";
  const tail = LETTER.test(picked.at(-1) ?? "") ? after.match(/^['’-]?[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/u)?.[0] ?? "" : "";
  return [head, tail];
}

/** A selection extended to whole words: its range and its text. */
export function wholeWords(range: Range, picked: string): { range: Range; text: string } {
  const r = range.cloneRange(), a = r.startContainer, z = r.endContainer;
  const [head, tail] = cutOff(a instanceof Text ? a.data.slice(0, r.startOffset) : "", picked, z instanceof Text ? z.data.slice(r.endOffset) : "");
  if (head) r.setStart(a, r.startOffset - head.length);
  if (tail) r.setEnd(z, r.endOffset + tail.length);
  return { range: r, text: `${head}${picked}${tail}`.replace(/\s+/g, " ").trim() };
}
