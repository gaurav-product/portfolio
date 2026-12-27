import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CoverStory } from "../../src/components/WorkPicture";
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
      // the map's own label (owner, 26 Dec 2026) is about the drawing, not a fact about the project
      const facts = coverStory!.note === "Drawn for this page, not an employer document." ? [] : [coverStory!.note];
      const phrases = [...coverStory!.steps.flatMap((s) => s.split("→")), ...facts].map((x) => x.trim().replace(/\.$/, "").toLowerCase());
      for (const phrase of phrases) expect(site, `"${phrase}" not found in ${slug}`).toContain(phrase);
    });
    it(`${slug}: the cover shows the steps and the note, and the page says why there are no screens`, () => {
      const text = decode(renderToStaticMarkup(<CoverStory slug={slug} />));
      for (const s of p.coverStory!.steps) expect(text).toContain(s);
      expect(text).toContain(p.coverStory!.note);
      expect(p.privateNote).toBe(slug === "evamastu" ? "This belongs to the employer, so the screens stay private." : "Prototype screens are not public yet.");
    });
  }
  it("Evamastu gets one map, research to PRD to features, with its label", () => {
    expect(projects.find((p) => p.slug === "evamastu")!.coverStory).toEqual({ steps: ["Research", "PRD", "Features and assessments"], note: "Drawn for this page, not an employer document." });
  });
});
