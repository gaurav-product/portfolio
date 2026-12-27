// @vitest-environment node
import { describe, it, expect } from "vitest";
import { DEMOS } from "~/content/demos";
import { FRAMES } from "~/content/frames";
import { NAV, TRY_NAV } from "~/content/nav";
import { answerLocally } from "~/guide/brain/local";
import { replyLang } from "~/guide/lang";
const ask = (q: string) => answerLocally(q, replyLang(q, "auto"));

describe("Try my products (/demos)", () => {
  it("shows the ones that open without a login, in the owner's order: the five first, then CareConnect, GharGyaan and Nexus", () =>
    expect(DEMOS.map((d) => d.slug)).toEqual(["sehatbench", "proofflow", "oauth-setup-navigator", "composio-app-research", "vetready", "careconnect", "ghargyaan", "nexus"]));
  it("each has a real picture, what to try, a time and one honest limit", () => {
    for (const d of DEMOS) {
      expect(FRAMES[d.slug], d.slug).toBeTruthy();
      expect(d.try.length, d.slug).toBeGreaterThan(20);
      expect(d.minutes, d.slug).toBeGreaterThan(0);
      expect(d.limit.length, d.slug).toBeGreaterThan(20);
      if (d.external) expect(d.to, d.slug).toMatch(/^https:\/\/(gaurav-product\.github\.io|vet-ready-handover\.lovable\.app)(\/|$)/);
    }
  });
  it("labels stay: take-homes say so, Composio's hand check is not done, ProofFlow has no users", () => {
    const by = (s: string) => DEMOS.find((d) => d.slug === s)!;
    for (const s of ["oauth-setup-navigator", "composio-app-research", "vetready"]) expect(by(s).kind).toBe("Take-home assignment");
    expect(by("composio-app-research").limit).toMatch(/My own check is still to do/);
    expect(by("proofflow").limit).toMatch(/Not tested with users yet/);
    expect(by("vetready").limit).toMatch(/no diagnosis/);
    expect(by("careconnect").limit).toMatch(/No users yet/);
    expect(by("careconnect").to).toBe("https://gaurav-product.github.io/portfolio/live/careconnect/");
    expect(by("ghargyaan").limit).toMatch(/isn't medical advice, and no clinician has reviewed it/);
    expect(by("ghargyaan").limit).toMatch(/112/);
    expect(by("ghargyaan").to).toBe("https://gaurav-product.github.io/portfolio/live/ghargyaan/");
  });
  it("Nexus is live too, with an honest limit", () => {
    const by = (slug: string) => DEMOS.find((d) => d.slug === slug)!;
    expect(by("nexus").to).toBe("https://gaurav-product.github.io/portfolio/live/nexus/");
    expect(by("nexus").limit).toMatch(/Fictional data/);
    expect(by("nexus").limit).toMatch(/No AI model is called/);
  });
  it("the menu entry and Oz open /demos; Oz no longer says only two can be tried", () => {
    expect(TRY_NAV.to).toBe("/demos");
    expect(NAV.map((n) => n.to)).not.toContain("/demos"); // the menu drawer, not the six main items
    const a = ask("Show me a demo");
    expect(a.text).not.toMatch(/Two things/);
    for (const d of DEMOS) expect(a.text).toContain(d.name);
    expect(a.links?.[0]?.to).toBe("/demos");
  });
});
