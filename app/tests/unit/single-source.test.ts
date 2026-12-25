import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { newsletter } from "../../src/content/newsletter";

/** Every page, Oz and the share images read the Teardown numbers from content/newsletter.ts.
 *  A number typed anywhere else would go stale at the next update, so this fails on any copy. */
const SRC = path.join(__dirname, "../../src");
const SCRIPTS = path.join(__dirname, "../../scripts");
// src/data/generated holds the 90 imported case-study articles (rebuilt by prepare-data): their numbers are about other companies
const GENERATED = path.join(SRC, "data/generated");
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (path.join(dir, e.name) === GENERATED ? [] : files(path.join(dir, e.name))) : /\.(tsx?|mjs|css|json|md)$/.test(e.name) ? [path.join(dir, e.name)] : []);

describe("The Teardown numbers have one source", () => {
  const s = newsletter.snapshot;
  // the current count, plus every count the site has shown before (so a stale copy is caught too)
  const counts = [String(s.subscribers), "806", "800"];
  const owner = path.join(SRC, "content/newsletter.ts");

  it("no subscriber count is typed outside content/newsletter.ts", () => {
    const hits: string[] = [];
    for (const f of [...files(SRC), ...files(SCRIPTS)]) {
      if (f === owner) continue;
      const text = fs.readFileSync(f, "utf8");
      for (const n of counts) {
        // a number on its own, near the words a count would sit beside
        const re = new RegExp(`(?<![\\d.,])${n}(?![\\d.,])[^\\n]{0,40}(subscri|reader|follower)|(subscri|reader|follower)[^\\n]{0,40}(?<![\\d.,])${n}(?![\\d.,])`, "i");
        if (re.test(text)) hits.push(`${path.relative(SRC, f)}: ${n}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("no edition count or snapshot date is typed outside content/newsletter.ts", () => {
    const hits: string[] = [];
    for (const f of [...files(SRC), ...files(SCRIPTS)]) {
      if (f === owner) continue;
      const text = fs.readFileSync(f, "utf8");
      if (new RegExp(`(?<!\\d)${s.editions}\\s+editions`, "i").test(text)) hits.push(`${path.relative(SRC, f)}: editions`);
      // the snapshot date next to newsletter words on the same line (a source note elsewhere in the file is fine)
      if (text.split("\n").some((line) => line.includes(s.asOf) && /newsletter|teardown|subscri/i.test(line))) hits.push(`${path.relative(SRC, f)}: ${s.asOf}`);
    }
    expect(hits).toEqual([]);
  });
});
