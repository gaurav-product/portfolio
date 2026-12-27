// @vitest-environment node
import { describe, it, expect } from "vitest";
import { PROOF, proof, proofsIn, counts, anchorOf, LABELS, markPlaces, caseProof, CERT_PICTURE } from "~/content/proof";
import { profile } from "~/content/profile";
import fs from "node:fs";
import path from "node:path";
import { staticPaths } from "~/content/routes-manifest";
import { projects, workNotes } from "~/content/projects";
import { CERTIFICATES, topSeven } from "~/content/certificates";
import { DEMOS } from "~/content/demos";
import { ABILITIES } from "~/content/ai-page";
import { experience } from "~/content/experience";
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
    for (const c of CERTIFICATES) expect(() => proof(`cert:${c.id}`)).not.toThrow();
    expect(() => proof("cert:programme")).not.toThrow();
  });

  it("Home, AI, Work, Experience and the CV: every demo, AI proof, role and shown certificate has an entry (done-when 3)", () => {
    const ids = new Set(PROOF.map((p) => p.id));
    for (const d of DEMOS) expect(ids, `demo ${d.slug}`).toContain(`project:${d.slug}`);
    for (const a of ABILITIES) for (const id of a.proof) expect(ids, `ability ${a.id}`).toContain(id);
    for (const r of experience) expect(PROOF.some((p) => p.kind === "role" && p.claim.includes(r.period)), `role ${r.role}`).toBe(true);
    for (const c of topSeven) expect(ids, `certificate ${c.id}`).toContain(`cert:${c.id}`);
  });

  it("a certificate is Public proof only with its public page", () => {
    for (const c of CERTIFICATES) expect(proof(`cert:${c.id}`).label).toBe("public");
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

  it("every link to this site points to a built page or a file in public/", () => {
    const pages = new Set(staticPaths());
    const local = PROOF.flatMap((x) => [x.href, x.also?.href]).filter((h): h is string => Boolean(h?.startsWith("/")));
    for (const h of local) {
      const at = sitePath(h);
      expect(/\.[a-z0-9]+$/i.test(at) ? fs.existsSync(path.resolve(__dirname, "../../public", at.slice(1))) : pages.has(at), h).toBe(true);
    }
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

describe("owner fixes on the proof system (25 Dec 2026)", () => {
  it("a mark sits at the end of the sentence it proves, never inside it and never after a later one", () => {
    const places = markPlaces(profile.heroSupport);
    const years = places.find((p) => p.id === "years")!;
    expect(profile.heroSupport.slice(0, years.at)).toMatch(/3\+ years in research and product$/);
    expect(years.at).toBeLessThan(profile.heroSupport.indexOf("Available now"));
  });
  it("ids given without words go at the end, once", () => {
    expect(markPlaces("Nothing here", ["years"])).toEqual([{ at: 12, id: "years" }]);
    expect(markPlaces("3+ years", ["years"])).toEqual([{ at: 8, id: "years" }]);
    expect(markPlaces("I have 3+ years in research. I build too.")).toEqual([{ at: 28, id: "years" }]);
    expect(markPlaces("Over v1.2 I spent 3+ years in it")).toEqual([{ at: 32, id: "years" }]);
  });
  it("the IIT Roorkee programme opens its certificate picture, and still says iHUB can confirm the ID", () => {
    const p = proof("cert:programme");
    expect(p.href).toBe(CERT_PICTURE);
    expect(fs.existsSync(path.resolve(__dirname, "../../public", CERT_PICTURE.slice(1)))).toBe(true);
    expect(p.also).toEqual({ href: "https://tih.iitr.ac.in/contact", text: "iHUB DivyaSampark can confirm this ID" });
    expect(p.source).toContain("MSTIH-FRPM2611050");
  });
  it("hidden certificates have no entry at all, not even as My word", () => {
    for (const p of PROOF) expect(p.claim, p.id).not.toMatch(/Product School|Pendo|Generative AI Mastermind|Build with Codex/);
    expect(PROOF.filter((p) => p.kind === "certificate" && p.label === "word")).toEqual([]);
  });
  it("the newsletter stays My word, with its LinkedIn link marked sign-in needed", () => {
    const p = proof("newsletter");
    expect(p.label).toBe("word");
    expect(p.href).toMatch(/^https:\/\/www\.linkedin\.com\/newsletters\//);
    expect(p.source).toMatch(/sign-in needed/);
  });
  it("CareConnect, SehatBench and Aaroh have a case-study entry that opens their repository", () => {
    for (const slug of ["careconnect", "sehatbench", "aaroh"]) {
      const p = proof(caseProof(slug)!);
      expect(p.label).toBe("public");
      expect(p.href).toContain(`github.com/gaurav-product/${slug}`);
    }
    expect(caseProof("ghargyaan")).toBeUndefined();
  });
});
