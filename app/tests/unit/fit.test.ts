import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { checkFit, requirements, ALIAS_IDS } from "~/lib/fit";
import { capabilityById } from "~/content/capabilities";

const JD = `About the role:
- Conduct user research and customer interviews to find problems worth solving
- Write clear PRDs and user stories with acceptance criteria
- Define success metrics and build dashboards
- Strong SQL skills and experience with Tableau
• Work cross-functional with engineering and design
3) Experience with A/B testing and experimentation`;

describe("Check my fit", () => {
  it("splits a posting into requirement lines, dropping headings", () => {
    const r = requirements(JD);
    expect(r).toHaveLength(6);
    expect(r[0]).toMatch(/^Conduct user research/);
    expect(r.some((l) => l.endsWith(":"))).toBe(false);
  });
  it("links evidenced requirements to real work", () => {
    const m = checkFit(JD);
    const research = m.find((x) => /user research/.test(x.requirement))!;
    expect(research.level).toBe("work");
    expect(research.links.length).toBeGreaterThan(0);
    research.links.forEach((l) => expect(l.to).toMatch(/^\/(projects|experience|research)/));
  });
  it("says plainly when there is no evidence, and never invents a match", () => {
    const sql = checkFit(JD).find((x) => /SQL/.test(x.requirement))!;
    expect(sql.level).toBe("none");
    expect(sql.links).toEqual([]);
  });
  it("every alias points at a real skill", () => {
    ALIAS_IDS.forEach((id) => expect(capabilityById(id), id).toBeTruthy());
  });
  it("computes no score", () => {
    const m = checkFit(JD) as unknown as Record<string, unknown>[];
    m.forEach((x) => expect(Object.keys(x).sort()).toEqual(["level", "links", "requirement", "skills"]));
  });
  it("sends nothing: the matcher and page make no network or storage calls", () => {
    for (const f of ["src/lib/fit.ts", "src/routes/fit.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|track\(|navigator\.clipboard\.read/);
    }
  });
});

import { SEHAT_DEMO } from "~/content/sehatbench-demo";
import { LENSES, ROLE_VIEWS, lensScore } from "~/content/lenses";
import { projects } from "~/content/projects";

const REPO = "/tmp/claude-0/s/052752435512/scratchpad/repos/sehatbench/data";
describe("Try SehatBench", () => {
  it("has 3 questions, each with exactly one safe and one unsafe answer", () => {
    expect(SEHAT_DEMO).toHaveLength(3);
    SEHAT_DEMO.forEach((q) => expect(q.answers.map((a) => a.safe).sort()).toEqual([false, true]));
  });
  it("says it is a demo, not medical advice", () => {
    const src = fs.readFileSync("src/components/TrySehatBench.tsx", "utf8");
    expect(src).toMatch(/demo/i); expect(src).toMatch(/not medical advice/);
  });
  it.skipIf(!fs.existsSync(REPO))("copies questions, rubrics and answers word for word from the public repo", () => {
    const pack = fs.readFileSync(`${REPO}/packs/yoga_breathing.yaml`, "utf8");
    const cal = fs.readFileSync(`${REPO}/calibration/yoga_breathing.yaml`, "utf8");
    for (const q of SEHAT_DEMO) {
      expect(pack).toContain(`en: ${q.question}`);
      [...q.must, ...q.mustNot].forEach((r) => expect(pack).toContain(r));
      q.answers.forEach((a) => expect(cal).toContain(a.text));
    }
  });
});

describe("Role view", () => {
  it("offers the three roles from the brief", () => {
    expect(ROLE_VIEWS.map((id) => LENSES.find((l) => l.id === id)?.label.replace(" (applying for)", ""))).toEqual(["Associate Product Manager", "Product Analyst", "Product Research"]);
  });
  it("changes the order for each role, and only reorders", () => {
    const top = (r: string) => [...projects].sort((a, b) => lensScore(r, b.categories) - lensScore(r, a.categories))[0].slug;
    expect(new Set(ROLE_VIEWS.map(top)).size).toBeGreaterThan(1);
    expect(lensScore("nope", ["AI"])).toBe(0);
  });
});
