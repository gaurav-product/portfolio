import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { R2P, STEPS } from "~/components/ResearchToProduct";

const REPO = "/tmp/claude-0/s/052752435512/scratchpad/repos/careconnect/docs";

describe("From research to product: one real CareConnect example", () => {
  it("has four steps in order: notes, themes, PRD, screen", () => expect(STEPS.map((s) => s.id)).toEqual(["note", "theme", "requirement", "screen"]));

  it("every note lands on exactly one theme slot", () => {
    const slots = R2P.themes.flatMap((t) => t.notes);
    expect([...slots].sort()).toEqual(R2P.notes.map((n) => n.id).sort());
  });

  it("no invented quotes, and no interviews claimed (the repo says none have been run)", () => {
    const text = JSON.stringify(R2P) + JSON.stringify(STEPS);
    expect(text).not.toMatch(/[“”]/);
    for (const n of R2P.notes) expect(n.text, n.id).not.toMatch(/["“”]/);
    expect(text).not.toMatch(/\d+\+? (\w+ )?interviews|interviewed|participants? said/i);
    expect(STEPS[0].text).toMatch(/desk research/i);
    expect(STEPS[0].text).toMatch(/No interviews yet/);
  });

  it("states that the MVP has no users", () => expect(R2P.screen.caption).toMatch(/no users/i));

  it.skipIf(!fs.existsSync(REPO))("cites real, graded sources and the repo's own metric and scope cuts", () => {
    const index = fs.readFileSync(`${REPO}/02-research/evidence-index.md`, "utf8");
    for (const n of R2P.notes) {
      const row = index.split("\n").find((l) => l.startsWith(`| ${n.source} |`));
      expect(row, n.source).toBeTruthy();
      expect(row!.split("|")[3].trim(), n.source).toBe(n.grade);
    }
    expect(STEPS[0].text).toContain(String(index.split("\n").filter((l) => /^\| S\d+ \|/.test(l)).length));
    const metrics = fs.readFileSync(`${REPO}/06-metrics/metrics.md`, "utf8");
    expect(metrics).toContain(`**${R2P.prd.find((r) => r.h === "Success metric")!.v.replace(/\.$/, "")}.**`);
    const prd = fs.readFileSync(`${REPO}/04-product/prd.md`, "utf8");
    expect(prd).toMatch(/In-app chat\*\*.*→ \*\*never\*\*/);
    expect(prd).toMatch(/Attendant ratings\*\*.*→ \*\*P2\*\*/);
  });
});
