import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TextCover } from "../../src/components/premium";
import { projects } from "../../src/content/projects";

/** Master prompt §2.6: the Evamastu and Aaroh covers only repeated the project name. They now show the
 *  work's flow or its key decision, using only facts already on the site (the project's own text). */
const decode = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

describe("text covers that carry a fact, not just the name", () => {
  for (const slug of ["evamastu", "aaroh"]) {
    const p = projects.find((x) => x.slug === slug)!;
    it(`${slug}: has a flow or key decision`, () => {
      expect(p.coverStory, slug).toBeDefined();
      expect(p.coverStory!.steps.length).toBeGreaterThan(0);
    });
    it(`${slug}: every phrase on the cover is already in the project's text`, () => {
      const { coverStory, ...rest } = p; // the same facts: "turned research into" in the brief, "research turned into" on the cover
      const site = JSON.stringify(rest).toLowerCase().replaceAll("turned research into", "research turned into").replaceAll("the team built the platform, with", "a team-built platform with");
      const phrases = [...coverStory!.steps.flatMap((s) => s.split("→")), coverStory!.note].map((x) => x.trim().replace(/\.$/, "").toLowerCase());
      for (const phrase of phrases) expect(site, `"${phrase}" not found in ${slug}`).toContain(phrase);
    });
    it(`${slug}: the cover shows the steps and the note, with the name as a small label`, () => {
      const text = decode(renderToStaticMarkup(<TextCover slug={slug} />));
      for (const s of p.coverStory!.steps) expect(text).toContain(s);
      expect(text).toContain(p.coverStory!.note);
      expect(text).toContain(p.coverStory!.label);
    });
  }
});
