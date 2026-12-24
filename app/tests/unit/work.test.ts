import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { projects, workNotes, IDEAS_NOT_BUILT } from "~/content/projects";
import { PROJECT_GROUPS } from "~/content/types";
import { FRAMES } from "~/content/frames";

const all = [...projects, ...workNotes];
const ids = PROJECT_GROUPS.map((g) => g.id) as string[];

describe("the Work page: seven groups", () => {
  it("every piece of work sits in exactly one known group", () => all.forEach((w) => expect(ids, w.slug).toContain(w.group)));
  it("every group has work in it", () => ids.forEach((g) => expect(all.some((w) => w.group === g), g).toBe(true)));
  it("slugs are unique", () => expect(new Set(all.map((w) => w.slug)).size).toBe(all.length));
  it("groups follow the brief", () => {
    const g = (s: string) => all.find((w) => w.slug === s)!.group;
    expect(g("evamastu")).toBe("professional");
    for (const s of ["aaroh", "sehatbench", "careconnect", "ghargyaan", "nexus", "proofflow"]) expect(g(s), s).toBe("building");
    expect(g("rupee-radar")).toBe("challenges");
    for (const s of ["oauth-setup-navigator", "composio-app-research", "vetready"]) expect(g(s), s).toBe("take-home");
    for (const s of ["phonepe-smart-spend-coach", "shopledger"]) expect(g(s), s).toBe("academic");
    for (const s of ["jobhunter-os", "gaurav-os"]) expect(g(s), s).toBe("tools");
    for (const s of ["90-day-case-studies", "the-teardown"]) expect(g(s), s).toBe("writing");
  });
  it("work without a page has a link or says why not", () => workNotes.forEach((w) => expect(Boolean(w.href) !== Boolean(w.linkNote), w.slug).toBe(true)));
  it("WhizHack is not shown, and private repositories are not listed", () => {
    const text = JSON.stringify([projects, workNotes]);
    expect(text).not.toMatch(/whizhack/i);
    expect(text).not.toMatch(/bug-finder|pm-automation-archive/);
  });
  it("take-homes and the workshop say plainly whose work it was", () => {
    for (const p of projects.filter((x) => x.group === "take-home")) expect(p.role, p.slug).toMatch(/not employment/);
    expect(projects.find((p) => p.slug === "shopledger")!.highlights[0].text).toMatch(/did not write the original app/);
    expect(workNotes.find((w) => w.slug === "vetready")!.oneLine).toMatch(/Take-home assignment/);
  });
  it("no competition claims a rank or award", () => expect(JSON.stringify(all.filter((w) => w.group === "challenges"))).not.toMatch(/winner|finalist|runner-up|\brank(ed)?\b|1st|2nd|3rd/i));
  it("ideas not built are listed once", () => expect(IDEAS_NOT_BUILT.map((i) => i.name)).toEqual(["Interview Radar", "Repass"]));
});

describe("screenshots", () => {
  const pub = path.join(__dirname, "../../public");
  it("every frame is a real file in both sizes, with alt text and a source", () => {
    for (const [slug, fr] of Object.entries(FRAMES)) {
      expect(projects.some((p) => p.slug === slug), slug).toBe(true);
      expect(fs.existsSync(path.join(pub, fr.src)), fr.src).toBe(true);
      expect(fs.existsSync(path.join(pub, fr.small)), fr.small).toBe(true);
      expect(fr.alt.length, slug).toBeGreaterThan(40);
      expect(fr.from, slug).toMatch(/repository|demo|Run locally|output/);
    }
  });
});
