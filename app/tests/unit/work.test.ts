import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { projects, workNotes, IDEAS_NOT_BUILT } from "~/content/projects";
import { PROJECT_GROUPS } from "~/content/types";
import { FRAMES } from "~/content/frames";
import { CARD_STUDIES, FUNNEL, SHOTS } from "~/content/shots";
import { studyTitle } from "~/lib/study-title";
import { corpus } from "~/content/corpus";
import { labelLine, rows } from "~/components/premium";

const all = [...projects, ...workNotes];
const ids = PROJECT_GROUPS.map((g) => g.id) as string[];

describe("the Work page: seven groups", () => {
  it("every piece of work sits in exactly one known group", () => all.forEach((w) => expect(ids, w.slug).toContain(w.group)));
  it("every group has work in it", () => ids.forEach((g) => expect(all.some((w) => w.group === g), g).toBe(true)));
  it("slugs are unique", () => expect(new Set(all.map((w) => w.slug)).size).toBe(all.length));
  it("groups follow the brief", () => {
    const g = (s: string) => all.find((w) => w.slug === s)!.group;
    expect(g("evamastu")).toBe("professional");
    for (const s of ["aaroh", "sehatbench", "careconnect", "ghargyaan", "nexus"]) expect(g(s), s).toBe("building");
    for (const s of ["rupee-radar", "proofflow"]) expect(g(s), s).toBe("challenges");
    for (const s of ["oauth-setup-navigator", "composio-app-research", "vetready"]) expect(g(s), s).toBe("take-home");
    expect(g("phonepe-smart-spend-coach")).toBe("academic");
    expect(g("gaurav-os")).toBe("tools");
    for (const s of ["90-day-case-studies", "the-teardown"]) expect(g(s), s).toBe("writing");
  });
  it("work without a page has a link or says why not", () => workNotes.forEach((w) => expect(Boolean(w.href) !== Boolean(w.linkNote), w.slug).toBe(true)));
  it("WhizHack is not shown, and private repositories are not listed", () => {
    const text = JSON.stringify([projects, workNotes]);
    expect(text).not.toMatch(/whizhack/i);
    expect(text).not.toMatch(/bug-finder|pm-automation-archive/);
  });
  it("competitions show event, date and result, never a rank or a win", () => {
    const sl = projects.find((p) => p.slug === "proofflow")!;
    expect(sl.kindLabel).toBe("Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant");
    expect(sl.workLine).toBe(sl.kindLabel);
    for (const p of projects.filter((x) => x.group === "challenges")) expect(p.workLine, p.slug).toContain(p.period);
    expect(projects.find((p) => p.slug === "rupee-radar")!.workLine).toBe("AI engineering challenge · Jun 2026 · Prototype · not deployed");
    for (const p of projects.filter((x) => x.group === "challenges")) expect(JSON.stringify(p), p.slug).not.toMatch(/\b(winner|won|finalist|runner-up|rank(ed)?|1st|2nd|3rd)\b/i);
  });
  it("take-homes and the challenge say plainly whose work it was", () => {
    for (const p of projects.filter((x) => x.group === "take-home")) expect(p.role, p.slug).toMatch(/not employment/);
    const pf = projects.find((p) => p.slug === "proofflow")!;
    expect(pf.oneLine).toMatch(/^One shared record of what was agreed, changed and delivered\./);
    expect(JSON.stringify(pf)).toMatch(/alone with Codex/);
    expect(pf.limits).toContain("No interviews and no users yet.");
    expect(workNotes.find((w) => w.slug === "vetready")!.oneLine).toMatch(/take-home assignment/);
  });
  it("no competition claims a rank or award", () => expect(JSON.stringify(all.filter((w) => w.group === "challenges"))).not.toMatch(/winner|finalist|runner-up|\brank(ed)?\b|1st|2nd|3rd/i));
  it("ShopLedger is gone and none of its facts moved to ProofFlow (owner, 25 Dec 2026)", () => {
    expect(JSON.stringify([projects, workNotes])).not.toMatch(/shopledger/i);
    expect(JSON.stringify(projects.find((p) => p.slug === "proofflow"))).not.toMatch(/\bGST\b|billing|coupon|13 tests|legacy/i);
  });
  it("ideas not built are listed once", () => expect(IDEAS_NOT_BUILT.map((i) => i.name)).toEqual(["Interview Radar", "Repass"]));
});

describe("the grid of cards", () => {
  it("the drawn funnel uses the case numbers", () => {
    const table = projects.find((p) => p.slug === FUNNEL.slug)!.sections.find((s) => s.key === "analytics")!.blocks.flatMap((b) => ("table" in b && b.table ? b.table.rows : []));
    expect(table.map((r) => r[2])).toEqual(FUNNEL.steps.map(([, n]) => n.toLocaleString("en-US")));
  });
  it("rows of two and three, and never one card alone under others", () => {
    expect(rows(15)).toEqual([2, 3, 2, 3, 2, 3]);
    for (let n = 1; n <= 30; n++) { const r = rows(n); expect(r.reduce((a, b) => a + b, 0)).toBe(n); if (n > 1) expect(Math.min(...r), String(n)).toBeGreaterThan(1); }
  });
  it("labels are kept, each part once", () => {
    expect(labelLine("Professional · Team product", "Professional · Adhyatm Sadhna Kendra")).toBe("Professional · Team product · Adhyatm Sadhna Kendra");
    expect(labelLine("Take-home assignment", "Take-home assignment", "Sep 2026")).toBe("Take-home assignment · Sep 2026");
  });
});

describe("screenshots", () => {
  const pub = path.join(__dirname, "../../public");
  it("every card picture is real, has both sizes, and is wide enough to stay sharp", () => {
    for (const [slug, s] of Object.entries(SHOTS)) {
      expect(all.some((p) => p.slug === slug), slug).toBe(true);
      expect(s.wide[0], slug).toBeGreaterThanOrEqual(1500);
      expect(s.alt.length, slug).toBeGreaterThan(40);
      expect(s.from, slug).toMatch(/live|this site|Run locally|repository|study/);
      for (const k of ["wide", "small"] as const) {
        const file = fs.readFileSync(path.join(pub, `screenshots/home/${s.file ?? slug}-${k}.webp`)); // VP8 key frame: the size is at byte 26
        expect([file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff], `${slug} ${k}`).toEqual(s[k]);
      }
    }
  });
  it("the 90-Day card names three real studies, by their own titles", () => {
    const shot = SHOTS["90-day-case-studies"];
    expect(CARD_STUDIES).toHaveLength(3);
    for (const day of CARD_STUDIES) {
      const st = corpus.studies.find((x) => x.day === day)!;
      expect(studyTitle(st).length).toBeGreaterThan(10);
      expect(shot.alt).toContain(`${st.company}, ${studyTitle(st).replace(/\.$/, "")}`);
    }
  });
  it("every frame is a real file in both sizes, with alt text and a source", () => {
    for (const [slug, fr] of Object.entries(FRAMES)) {
      expect([...projects, ...workNotes].some((p) => p.slug === slug), slug).toBe(true);
      expect(fs.existsSync(path.join(pub, fr.src)), fr.src).toBe(true);
      expect(fs.existsSync(path.join(pub, fr.small)), fr.small).toBe(true);
      expect(fr.alt.length, slug).toBeGreaterThan(40);
      expect(fr.from, slug).toMatch(/repository|demo|Run locally|output|live prototype/);
    }
  });
});
