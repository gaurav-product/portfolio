import { describe, expect, it } from "vitest";
import { splitSections } from "~/lib/sections";
import { projects } from "~/content/projects";
import { perRow } from "~/components/ProofDots";

describe("section links on a project page", () => {
  it("shows at most five, in the page's order, and loses none", () => {
    for (const p of projects) {
      const all = [...p.sections, { key: "claims", title: "Evidence" }], [main, rest] = splitSections(all);
      expect(main.length, p.slug).toBe(Math.min(5, all.length));
      expect([...main, ...rest].map((s) => s.key).sort()).toEqual(all.map((s) => s.key).sort());
      expect(main).toEqual(all.filter((s) => main.includes(s)));
      expect(main.some((s) => s.key === "claims"), p.slug).toBe(true);
    }
  });
});

describe("dots on the Proof page", () => {
  it("14 is two rows of seven, and no row holds one dot alone", () => {
    expect(perRow(14, 8)).toBe(7);
    for (const most of [8, 13]) for (let n = 2; n < 100; n++) { const r = perRow(n, most); expect(r).toBeLessThanOrEqual(most); expect(n > r && n % r === 1, `${n} by ${r}`).toBe(false); }
  });
});
