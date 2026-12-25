import { describe, expect, it } from "vitest";
import { sentenceLabel } from "~/lib/label";

describe("sentenceLabel: status words in sentence case, same words (design add-on: no capitals)", () => {
  it.each([
    ["MVP · NO USERS", "MVP · No users"],
    ["PROTOTYPE · DEMO MODE", "Prototype · Demo mode"],
    ["OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED", "Open source · v0.1.0 · Not medically validated"],
    ["TAKE-HOME ASSIGNMENT", "Take-home assignment"],
    ["DESIGNED, NOT RUN", "Designed, not run"],
    ["RED-FLAG RULES (21)", "Red-flag rules (21)"],
    ["CV", "CV"],
    ["PRIVATE TOOL", "Private tool"],
    ["JOBHUNTER OS", "Jobhunter OS"],
  ])("%s → %s", (raw, want) => expect(sentenceLabel(raw)).toBe(want));

  it("leaves text that already has lower case alone", () => {
    expect(sentenceLabel("Concept in development")).toBe("Concept in development");
    expect(sentenceLabel("Decided")).toBe("Decided");
  });

  it("keeps every word of the label (no label is dropped)", () => {
    const raw = "RESEARCH STAGE · NOT VALIDATED";
    expect(sentenceLabel(raw).toUpperCase()).toBe(raw);
  });
});
