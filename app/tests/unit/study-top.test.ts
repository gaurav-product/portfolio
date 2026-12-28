import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { trimTop } from "../../scripts/study-top.mjs";

const read = (d: number) => JSON.parse(fs.readFileSync(`src/data/generated/studies/${d}.json`, "utf8")) as { html: string; toc: { text: string; level: number; id: string }[]; assumptions: { html: string } | null };
const plain = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const DAYS = Array.from({ length: 90 }, (_, i) => i + 1);

/** Owner, 27 Dec 2026: the title once, the site's own day number, and no file notes at the top. The archive stays as it is. */
describe("the top of a study", () => {
  it("leaves out the cover, the badges and the hand-written contents, and keeps the study", () => {
    const { html, toc } = trimTop({
      html: '<h2 data-l="1" id="t">Netflix — Product Management Case Study</h2>\n<h3 data-l="3" id="d">Day 11 of the 90-Day Challenge</h3>\n<p><span class="md-badge">Challenge Day: 11/90</span></p>\n<blockquote><p>Every number is labelled.</p></blockquote>\n<h3 data-l="2" id="c">1. Cover Page</h3>\n<p>Netflix</p>\n<h3 data-l="2" id="toc">2. Table of Contents</h3>\n<ol><li>x</li></ol>\n<h3 data-l="2" id="s">3. Summary</h3>\n<p>Text, see <a href="#c">the cover</a>. Day 11 of the 90-Day Challenge.</p>',
      toc: [{ id: "t", text: "Netflix", level: 1 }, { id: "d", text: "Day 11", level: 3 }, { id: "c", text: "1. Cover Page", level: 2 }, { id: "toc", text: "2. Table of Contents", level: 2 }, { id: "s", text: "3. Summary", level: 2 }],
    }, 12);
    expect(plain(html)).toBe("Every number is labelled. 3. Summary Text, see the cover. Day 12 of the 90-Day Challenge.");
    expect(toc.map((t) => t.id)).toEqual(["s"]);
  });
  it("moves the author, file notes and cover facts to a folded part at the end", () => {
    const { html } = trimTop({ html: '<h2 data-l="1" id="t">A study</h2><p><strong>Author:</strong> Gaurav Singh</p><h3 data-l="2" id="c">1. Cover</h3><p>Legal entity: Example Limited</p><h3 data-l="2" id="s">2. Summary</h3><p>Text.</p>', toc: [] }, 2);
    expect(html.indexOf("Text.")).toBeLessThan(html.indexOf('<details class="study-notes">'));
    expect(plain(html.slice(html.indexOf("<details")))).toContain("Legal entity: Example Limited");
  });
  it("no study repeats its title, its cover or its own contents list", () => {
    for (const d of DAYS) {
      const s = read(d);
      expect(s.toc.map((t) => t.text).filter((t) => /^[\W\d]*(cover( page)?|repository metadata|badges|(table of )?contents)\s*$/i.test(t)), `day ${d}`).toEqual([]);
      expect(plain(s.html).slice(0, 400), `day ${d}`).not.toMatch(/Product Management Case Study Challenge|Challenge Day|Status: (Complete|Published)|90 Days of Product/i);
    }
  });
  it("every study says the site's own day number about itself", () => {
    const wrong: string[] = [];
    for (const d of DAYS) for (const m of plain(read(d).html).matchAll(/\bDay:? ?0?(\d+) ?(?:of|\/) ?(?:the )?90/gi))
      if (Number(m[1]) !== d && !(d === 32 && m[1] === "61")) wrong.push(`${d}: ${m[0]}`); // day 61 of 90 of a test inside the study, not the series
    expect(wrong).toEqual([]);
  });
  it("Netflix: its title is not repeated, and Day 11 is nowhere", () => {
    const { html } = read(12);
    expect(html).not.toMatch(/Netflix — Product Management Case Study|Day[ -]?11\b|Day Number/);
  });
  it("Cipla: the note that the file was rebuilt is still there, at the end", () => {
    const { html } = read(74);
    expect(html.indexOf("The original README was lost")).toBeGreaterThan(html.indexOf("Executive Summary"));
  });
  it("the first lines hold no file notes", () => {
    for (const d of DAYS) expect(plain(read(d).html).slice(0, 600), `day ${d}`).not.toMatch(/ASSUMPTIONS(\.md| file)|programmatic checks|\(derived\)|word count/i);
  });
});
