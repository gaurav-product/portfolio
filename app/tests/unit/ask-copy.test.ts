import { describe, it, expect } from "vitest";
import { askCopy, ASK_COPY } from "~/guide/askCopy";

describe("Ask page text", () => {
  it("says no language model is connected while the AI is off", () => {
    const c = askCopy(false);
    expect(c.intro).toMatch(/No AI model is connected/);
    expect(c.meta).toMatch(/Every answer is checked/);
    expect(`${c.intro} ${c.meta}`).not.toMatch(/Google/);
  });
  it("names Google's AI, consent and the refusal of unchecked answers once it is on", () => {
    const c = askCopy(true);
    expect(c.intro).not.toMatch(/No language model/);
    expect(c.intro).toMatch(/Google's AI/);
    expect(c.intro).toMatch(/if you agree/);
    expect(c.intro).toMatch(/refused/);
    expect(c.meta).toMatch(/Google's AI only if you agree/);
  });
  it("this build has no AI endpoint, so the page says the AI is off", () => {
    expect(ASK_COPY).toEqual(askCopy(false));
  });
});
