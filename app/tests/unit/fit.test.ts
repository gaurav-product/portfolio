import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { checkFit, mine, requirements, ALIAS_IDS } from "~/lib/fit";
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
    expect(sql.level).toBe("cv"); // SQL is on his CV with no level; Tableau is nowhere
    expect(sql.links).toEqual([]);
    expect(sql.note).toMatch(/Not on this site: Tableau/);
    expect(checkFit("- Hands-on with Tableau")[0]).toMatchObject({ level: "none", links: [], skills: [] });
  });
  it("every alias points at a real skill", () => {
    ALIAS_IDS.forEach((id) => expect(capabilityById(id), id).toBeTruthy());
  });
  it("computes no score", () => {
    const m = checkFit(JD) as unknown as Record<string, unknown>[];
    m.forEach((x) => expect(Object.keys(x).sort()).toEqual(["level", "links", "note", "requirement", "skills"]));
  });
  it("sends nothing: the matcher and page make no network or storage calls", () => {
    for (const f of ["src/lib/fit.ts", "src/routes/fit.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|track\(|navigator\.clipboard\.read/);
    }
  });
});

import { POSTS } from "../fixtures/job-posts";

describe("ten realistic job posts", () => {
  it.each(POSTS.map((p) => [p.role, p] as const))("%s: only the requirements, each in its right group", (_, p) => {
    const got = checkFit(p.text);
    expect(got.map((m) => `${p.expect.find(([s]) => m.requirement.startsWith(s))?.[0] ?? `NOT A REQUIREMENT: ${m.requirement}`} | ${m.level}`)).toEqual(p.expect.map(([s, l]) => `${s} | ${l}`));
    p.expect.forEach(([, , note], i) => { if (note) expect(got[i].note).toMatch(note); });
    // nothing shows as his work without a link to it
    got.filter((m) => m.level === "work").forEach((m) => expect(m.links.length, m.requirement).toBeGreaterThan(0));
  });
});

describe("the owner's rules for matching", () => {
  const one = (l: string) => checkFit(`- ${l}`)[0];
  it("skills that are only on the CV have their own group", () => {
    for (const s of ["SQL", "Strong SQL skills", "Python", "Notion", "Stakeholder interviews"]) expect(one(s).level, s).toBe("cv");
  });
  it("healthcare and wellness point to Evamastu, Live Your Best Life and his own health projects", () => {
    const to = one("Background in healthcare or wellness").links.map((l) => l.to);
    expect(to).toEqual(["/projects/evamastu", "/experience/research-expert-lybl", "/projects/careconnect", "/projects/sehatbench"]);
  });
  it.each(["Evaluate AI outputs", "Test LLM features before launch", "Experience with LLM evaluation", "Assess chatbot answers for safety", "Build evals for generative AI"])("“%s” starts with SehatBench", (l) => {
    const m = one(l);
    expect(m.level).toBe("work");
    expect(m.links[0].to).toBe("/projects/sehatbench");
    expect(JSON.stringify(m.links)).not.toContain("never writes advice");
  });
  it("years: says what he has, and what he hasn't", () => {
    expect(one("3+ years of experience")).toMatchObject({ level: "work", note: "3+ years across research and product, internship included." });
    expect(one("Minimum three years of professional experience").level).toBe("work");
    expect(one("7+ years of experience")).toMatchObject({ level: "part", note: "He has 3+ years across research and product, internship included. The job asks for 7." });
    expect(one("2+ years as a Product Manager").note).toBe("He hasn't held a product manager title. He has 3+ years across research and product, internship included.");
    expect(one("5 years managing a sales team").level).toBe("none");
    expect(one("3+ years in supply chain").level).toBe("none");
  });
  it("a match that stands only on course work or the case studies says so", () => {
    expect(one("Run moderated usability tests").note).toMatch(/Shown in course work, not in a job/);
    expect(one("Run A/B tests").note).toBe("");
    expect(one("Experience in fintech")).toMatchObject({ level: "part", note: "Not in a job." });
  });
  it("the page speaks in his own voice", () => {
    expect(mine("He hasn't held a product manager title. He has 3+ years.")).toBe("I haven't held a product manager title. I have 3+ years.");
    expect(mine("His degrees: MCA.")).toBe("My degrees: MCA.");
  });
  it("keeps short lines, and drops the title and headings", () => {
    expect(requirements("Product Manager\nRequirements\nRun A/B tests\nMBA preferred\nSQL\nNice to have\nFigma\nWhat you'll do\nWrite PRDs")).toEqual(["Run A/B tests", "MBA preferred", "SQL", "Figma", "Write PRDs"]);
    expect(requirements("**Requirements**\n• SQL • Python • Run A/B tests")).toEqual(["SQL", "Python", "Run A/B tests"]);
    expect(requirements("Experience: 3-5 years\nSkills: SQL, Excel")).toEqual(["Experience: 3-5 years", "Skills: SQL, Excel"]);
  });
  it("leaves out a sentence that only says who they want to hire", () => {
    for (const l of ["We are looking for an Associate Product Manager to join our team", "We're looking for an Associate Product Manager to join our team.", "We are hiring a Product Analyst for our Bengaluru office.", "Looking for a product manager to join us",
      "Acme is seeking a Senior Product Manager to join its growing team.", "We need a product owner.", "Our client is looking for a Product Associate"])
      for (const b of ["", "- "]) expect(requirements(`${b}${l}\nWrite PRDs`), b + l).toEqual(["Write PRDs"]);
    // but not when the sentence also asks for something
    for (const l of ["We are looking for a product manager with 3+ years of experience", "We are looking for someone who can write PRDs"]) expect(requirements(l), l).toEqual([l]);
  });
  it("splits two requirements that share a line", () => {
    expect(requirements("Excel and SQL. Fluent English is a must.")).toEqual(["Excel and SQL.", "Fluent English is a must."]);
    expect(requirements("- Excel and SQL. Fluent English is a must.\n- Run A/B tests; Write PRDs")).toEqual(["Excel and SQL.", "Fluent English is a must.", "Run A/B tests;", "Write PRDs"]);
    expect(requirements("Strong SQL! Python. Power BI")).toEqual(["Strong SQL!", "Python.", "Power BI"]);
    expect(checkFit("Excel and SQL. Fluent English is a must.").map((m) => m.level)).toEqual(["cv", "work"]);
    for (const l of ["- B. Tech or B.Sc. Computer Science", "- Report to the Sr. Product Manager every week"]) expect(requirements(l), l).toHaveLength(1);
  });
  it("leaves out the company, the city and the benefits", () => {
    expect(requirements("Product Manager\nAcme\nBengaluru, India\nWrite PRDs\nWhat we offer\nESOPs\nWhat we're looking for\nCurious people")).toEqual(["Write PRDs", "Curious people"]);
  });
  it.each(["Manage a retail sales team", "Onboard new employees", "Build financial models in Excel", "Lead content strategy", "Clinical experience as a registered nurse", "Report to the regional manager", "Test mobile hardware in the lab", "Manage a P&L", "Own pricing", "Health insurance", "Discovery of oil and gas fields", "Experiment with new lab reagents", "Privacy law expertise", "Health and wellness content writing", "3+ years in product design", "4 years of product marketing", "Coordinate releases", "Improve retention", "Team player"])("“%s” is never shown as his work", (l) => {
    expect(["none", undefined]).toContain(one(l)?.level);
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
