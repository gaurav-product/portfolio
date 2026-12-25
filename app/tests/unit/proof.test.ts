// @vitest-environment node
import { describe, it, expect } from "vitest";
import { PROOF, proof, proofsIn, counts, anchorOf, LABELS } from "~/content/proof";
import { staticPaths } from "~/content/routes-manifest";
import { projects, workNotes } from "~/content/projects";
import { certificationGroups } from "~/content/experience";
import { claimDigits, unmarked } from "../../scripts/proof-scan.mjs";
import { classify, sitePath } from "../../scripts/proof-links.mjs";

describe("proof file: no proof, no claim", () => {
  it("ids are unique and every entry is complete", () => {
    const ids = PROOF.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PROOF) {
      expect(p.claim, p.id).toBeTruthy();
      expect(p.limit, p.id).toMatch(/\.$/);
      expect(p.checked, p.id).toMatch(/^\d{1,2} [A-Z][a-z]{2} 20\d\d$/);
      expect(Object.keys(LABELS)).toContain(p.label);
    }
  });

  it("Public proof always has something to open, and only on https or this site", () => {
    for (const p of PROOF.filter((x) => x.label === "public")) expect(p.href, p.id).toMatch(/^(https:\/\/|\/)/);
  });

  it("my CV is never the proof", () => {
    for (const p of PROOF) {
      expect(p.href ?? "", p.id).not.toMatch(/\/cv\b|\.pdf$/i);
      expect(p.source ?? "", p.id).not.toMatch(/\bCV\b/);
    }
  });

  it("every project, work note and certificate has an entry", () => {
    for (const p of [...projects, ...workNotes]) expect(() => proof(`project:${p.slug}`)).not.toThrow();
    for (const g of certificationGroups) for (const c of g.items) expect(() => proof(`cert:${c.title}`)).not.toThrow();
    expect(() => proof("cert:programme")).not.toThrow();
  });

  it("a certificate is Public proof only with its public page", () => {
    for (const g of certificationGroups) for (const c of g.items) expect(proof(`cert:${c.title}`).label).toBe(c.url ? "public" : "word");
  });

  it("the Adhyatm Sadhna Kendra title and dates are On request; the work under them is not", () => {
    expect(proof("role-ask").label).toBe("request");
    expect(PROOF.filter((p) => p.label === "request").map((p) => p.id)).toEqual(["role-ask"]);
    expect(proof("evamastu-build").label).toBe("word");
  });

  it("finds the entries a sentence carries, and counts every label", () => {
    expect(proofsIn("Ran 20+ discovery interviews, enrolled 8 consented practitioners").map((p) => p.id)).toEqual(["aaroh-interviews", "aaroh-practitioners"]);
    const c = counts();
    expect(c.public + c.request + c.word + c.unproven).toBe(PROOF.length);
  });

  it("unknown ids fail loudly", () => {
    expect(() => proof("nope")).toThrow(/No proof entry/);
  });
});

describe("build check", () => {
  it("dates, years, versions and source tags are not claims; counts are", () => {
    expect(claimDigits("Apr 2025 – Feb 2026")).toBe(false);
    expect(claimDigits("v0.1.0 · Dec 2026 · S14 · D-01")).toBe(false);
    expect(claimDigits("142 automated tests")).toBe(true);
    expect(claimDigits("3+ years")).toBe(true);
  });

  it("a number without a mark in its paragraph fails; with one it passes; skip and scope work", () => {
    const page = (body: string) => `<!doctype html><html><body>${body}</body></html>`;
    expect(unmarked(page("<p>142 tests</p>")).misses).toEqual(["142 tests"]);
    expect(unmarked(page('<p>142 tests <button data-proof="cc-tests"></button></p>')).misses).toEqual([]);
    expect(unmarked(page('<p data-proof-skip>6</p>')).misses).toEqual([]);
    expect(unmarked(page('<table data-proof-scope><caption>Results <button data-proof="gg-tests"></button></caption><tr><td>214 / 214</td></tr></table>')).misses).toEqual([]);
    expect(unmarked(page('<p>ok <button data-proof="x"></button></p>')).ids).toEqual(["x"]);
  });
});

describe("proof links and the /proof page", () => {
  it("the weekly check counts robot blocks as 'check by hand', not broken", () => {
    expect(classify(200)).toBe("ok");
    expect(classify(301)).toBe("ok");
    for (const s of [401, 403, 429, 999]) expect(classify(s)).toBe("hand");
    expect(classify(503, "<title>Just a moment...</title> cf-challenge")).toBe("hand");
    expect(classify(200, "Please complete the captcha")).toBe("hand");
    for (const s of [0, 404, 410, 500, 503]) expect(classify(s)).toBe("broken");
  });

  it("every link to this site points to a built page", () => {
    const pages = new Set(staticPaths());
    for (const p of PROOF.filter((x) => x.href?.startsWith("/"))) expect(pages.has(sitePath(p.href!)), `${p.id} → ${p.href}`).toBe(true);
    expect(pages.has("/proof")).toBe(true);
  });

  it("every label has at least one entry, so the weak ones are counted and shown", () => {
    const c = counts();
    for (const l of ["public", "request", "word", "unproven"] as const) expect(c[l], l).toBeGreaterThan(0);
  });

  it("row anchors are valid, unique HTML ids", () => {
    const a = PROOF.map((p) => anchorOf(p.id));
    expect(new Set(a).size).toBe(a.length);
    for (const x of a) expect(x).toMatch(/^p-[a-z0-9-]+$/);
  });
});
