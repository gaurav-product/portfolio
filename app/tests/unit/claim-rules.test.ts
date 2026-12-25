import { describe, it, expect } from "vitest";
import { checkClaims, CLAIM_SAMPLES } from "~/lib/claim-rules";
import { PUBLIC_SKILLS } from "~/content/skills-public";

describe("claim checker taste: fixed rules, no AI", () => {
  const rules = (t: string) => checkClaims(t).map((f) => f.rule);
  it("marks proof words, guarantees and health effects", () => {
    expect(rules(CLAIM_SAMPLES[0])).toEqual(["Proof word", "Health effect", "Guarantee"]);
  });
  it("marks superlatives and numbers without a source", () => {
    expect(rules(CLAIM_SAMPLES[1])).toEqual(["Superlative", "Number without a source"]);
    expect(checkClaims(CLAIM_SAMPLES[1]).find((f) => f.rule === "Number without a source")!.text).toBe("10,000");
  });
  it("leaves careful wording alone", () => expect(checkClaims(CLAIM_SAMPLES[2])).toEqual([]));
  it("a number with a source in its sentence, or a year, is not marked", () => {
    expect(checkClaims("37 of 42 passed (results file).")).toEqual([]);
    expect(checkClaims("Started in 2026.")).toEqual([]);
    expect(rules("Sales grew 40%.")).toEqual(["Number without a source"]);
  });
  it("positions point at the marked words", () => {
    for (const s of CLAIM_SAMPLES) for (const f of checkClaims(s)) expect(s.slice(f.start, f.end)).toBe(f.text);
  });
});

describe("the five public skills", () => {
  it("are the five approved files, in full, with no private details", () => {
    expect(PUBLIC_SKILLS.map((s) => s.file)).toEqual(["evidence-claims-auditor", "research-to-decision-brief", "gauravos-build-plan", "build-release-qa", "healthcare-product-research"]);
    for (const s of PUBLIC_SKILLS) {
      expect(s.text, s.file).toMatch(new RegExp(`^---\\nname: "?${s.file}"?`));
      expect(s.text, s.file).not.toMatch(/@[a-z0-9-]+\.[a-z]|\bhttps?:\/\/|\bdrive\b|\bnotion\b|\btracker\b|\bhis\b/i);
    }
  });
  it("say No public example yet where there is none, and link a real result otherwise", () => {
    expect(PUBLIC_SKILLS.find((s) => s.id === "decision-brief")!.result).toBe("No public example yet.");
    for (const s of PUBLIC_SKILLS.filter((x) => x.resultHref)) expect(s.resultHref).toMatch(/^https:\/\/github\.com\/gaurav-product\//);
  });
});
