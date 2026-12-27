import { describe, expect, it } from "vitest";
import screenshots from "~/data/screenshots.json";
import { CARECONNECT_TESTS } from "~/content/test-counts";

/** CareConnect's pictures and its test count come from the same version: the one with only invented people and places. */
describe("CareConnect pictures", () => {
  const own = screenshots.filter((s) => s.project === "careconnect");
  it("are the 18 of the version whose tests are counted", () => {
    expect(own).toHaveLength(18);
    for (const s of own) expect(s.source).toContain(`/careconnect/blob/${CARECONNECT_TESTS.commit}`);
  });
});
