import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { experience, education } from "../../src/content/experience";
import { profile } from "../../src/content/profile";
import { projects } from "../../src/content/projects";

/** Facts removed by the owner (Dec 2026). If one comes back, this fails. */
const ROOT = path.resolve(__dirname, "../..");
const REPO = path.resolve(ROOT, "..");
const REMOVED: [RegExp, string][] = [
  [/Chaudhary Charan Singh|\bCCSU\b/i, "the old MCA university"],
  [/AI-Enabled Product Management/i, "the old programme name"],
  [/discovery through release|owned (it|the product|evamastu|discovery)|end to end, PRD/i, "ownership claims about Evamastu"],
  [/Associate Product Manager\s*(—|–|-|,|\()\s*(Adhyatm|May 2025)/i, "Associate Product Manager as a held role"],
  [/root-cause health platform/i, "Aaroh's old description (now: a wellness guide that explains, and never diagnoses)"],
  [/\b65 (unit|tests)|30 end-to-end|30 E2E/i, "CareConnect's old test count (the counted number lives in content/test-counts.ts)"],
  [/root.cause mapping/i, "Aaroh's old feature name (now: contributing-factor map)"],
  [/Product School|\bPendo\b|Generative AI Mastermind/i, "certificates without proof (hidden until the owner sends proof)"],
  [/jobhunter|job hunter/i, "the private job-search tool (removed by the owner, 25 Dec 2026)"],
];
/** "Associate Product Manager" may appear only as a role being applied for. */
const APM_ALLOWED = /applying|apply for|seeking|target roles|roles?:|not one he (has )?held|\(applying for\)/i;

function files(dir: string, ext: RegExp, skip: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir, String(f)))
    .filter((f) => ext.test(f) && !skip.test(f.replace(/\\/g, "/")) && fs.statSync(f).isFile());
}

describe("removed facts stay removed", () => {
  const sources = [
    ...files(path.join(ROOT, "src"), /\.(tsx?|css|json)$/, /\/data\/generated\/(corpus|studies)|\/studies\//),
    path.join(REPO, "site/content.js"),
    path.join(REPO, "guide-api/src/knowledge.generated.ts"),
  ];
  for (const [re, what] of REMOVED) it(`source never states ${what}`, () => {
    const hits = sources.filter((f) => re.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(REPO, f));
    expect(hits).toEqual([]);
  });

  it("no role held is titled Associate Product Manager", () => {
    expect(experience.map((r) => r.role)).not.toContain("Associate Product Manager");
    expect(JSON.stringify(projects)).not.toMatch(/"role":"Associate Product Manager/);
  });

  it("every 'Associate Product Manager' in source is about applying, not holding", () => {
    for (const f of sources) {
      const lines = fs.readFileSync(f, "utf8").split("\n").filter((l) => /Associate Product Manager/.test(l));
      for (const l of lines) for (const m of l.matchAll(/.{0,200}Associate Product Manager.{0,200}/g)) expect(`${path.relative(REPO, f)}: ${m[0]}`).toMatch(APM_ALLOWED);
    }
  });

  it("experience is exactly the three roles, newest first, with the owner's dates", () => {
    expect(experience.map((r) => [r.employer, r.period])).toEqual([
      ["Adhyatm Sadhna Kendra", "Apr 2025 – Feb 2026"],
      ["Adhyatm Sadhna Kendra", "Nov 2024 – Apr 2025"],
      ["Live Your Best Life (USA)", "Sep 2022 – Jul 2024"],
    ]);
    expect(experience[1].work).toEqual([]); // INTERN_WORK is blank: no bullet points
  });

  it("education is the owner's list with no grades or subjects", () => {
    expect(education.map((e) => e.org)).toEqual([
      "iHUB DivyaSampark, IIT Roorkee, with Masai School",
      "Maharaja Agrasen Himalayan Garhwal University",
      "S-VYASA University, Bengaluru",
      "University of Patanjali, Haridwar",
    ]);
    expect(JSON.stringify(education)).not.toMatch(/CGPA|GPA|grade|percent|%|Computer Applications/i);
  });

  it("Evamastu team figures are self-reported and never homepage headlines", () => {
    const ev = projects.find((p) => p.slug === "evamastu")!;
    for (const h of ev.highlights.filter((x) => /20–25|50\+/.test(x.text))) expect(h.status).toBe("SELF-REPORTED");
    expect(JSON.stringify(ev)).not.toMatch(/owned|shipped/i);
    const home = fs.readFileSync(path.join(ROOT, "src/content/profile.ts"), "utf8");
    expect(home.slice(home.indexOf("export const highlights"))).not.toMatch(/20–25|50\+/);
    expect(profile.summary).not.toMatch(/years of product management/i);
  });

  // Runs when a build exists (CI builds before e2e; locally after `npm run build`).
  const built = path.join(ROOT, "build/client");
  it.skipIf(!fs.existsSync(built))("the built site (except imported case-study articles) never states a removed fact", () => {
    const html = files(built, /\.html$/, /\/research\/\d+\//);
    const hits: string[] = [];
    for (const f of html) {
      const text = fs.readFileSync(f, "utf8");
      for (const [re, what] of REMOVED) if (re.test(text)) hits.push(`${path.relative(built, f)}: ${what}`);
    }
    expect(hits).toEqual([]);
  });
});
