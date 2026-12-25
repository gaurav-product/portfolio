import { NAV } from "~/content/nav";
import { describe, expect, it } from "vitest";
import { ASK_TITLE, ASK_ROLE_ID, OLD_ROLE_REDIRECTS } from "~/content/roles";
import { experience } from "~/content/experience";
import { projects } from "~/content/projects";
import { profile } from "~/content/profile";
import { SOURCES } from "~/content/sources";
import { answerLocally } from "~/guide/brain/local";
// the same list the build guard uses
import { FORBIDDEN, findForbidden } from "../../scripts/forbidden-words.mjs";

describe("Stage 1: the role at Adhyatm Sadhna Kendra", () => {
  it("has the confirmed title and its own address; both older addresses move there", () => {
    expect(ASK_TITLE).toBe("Product Associate – Research & Analytics");
    expect(ASK_ROLE_ID).toBe("product-associate-adhyatm-sadhna-kendra");
    expect(OLD_ROLE_REDIRECTS).toEqual({
      "apm-adhyatm-sadhna-kendra": ASK_ROLE_ID,
      "associate-researcher-adhyatm-sadhna-kendra": ASK_ROLE_ID,
    });
  });

  it("lists what he did in the owner's order, and keeps the internship as its own entry", () => {
    const role = experience.find((r) => r.id === ASK_ROLE_ID)!;
    expect(role.role).toBe(ASK_TITLE);
    expect(role.work).toEqual([
      "Wrote the PRD for Evamastu, a digital wellness platform built by a team.",
      "Turned research into features, assessment parts and measurable outcomes.",
      "Designed learning and wellness modules, and gave input on the UI.",
      "Worked on programme structure and documentation.",
      "Worked on research methods and evidence.",
    ]);
    expect(experience.map((r) => r.role)).toEqual([ASK_TITLE, "Product Management Intern", "Research Expert"]);
  });

  it("Oz names the new title for his current role", () => {
    for (const q of ["What is his current role?", "What was his title at Adhyatm Sadhna Kendra?", "Tell me about his experience"]) {
      const a = answerLocally(q, "en");
      expect(a.text, q).toContain(ASK_TITLE);
      expect(findForbidden(a.text), q).toEqual([]);
    }
  });
});

describe("Stage 1: the words", () => {
  it("Home's first line and the line under it are the owner's", () => {
    expect(profile.tagline).toBe("I turn research into products you can try.");
    expect(profile.heroSupport).toBe("AI and product · 3+ years in research and product · New Delhi · Available now");
    // never "years of AI" or "years of PM" (proof pack, section 3)
    expect(profile.heroSupport).not.toMatch(/years of (AI|PM|product)/i);
  });

  it("one roles list, used everywhere", () => {
    expect(profile.roles).toEqual(["AI Product Associate", "Associate Product Manager", "Product Analyst", "Product Research", "AI or product internships"]);
  });

  it("the main menu names the AI page AI, right after Work", () => {
    expect(NAV.map((n) => n.label)).toEqual(["Work", "AI", "Experience", "Case studies", "About", "Contact"]);
    expect(NAV[1].to).toBe("/ai-lab");
  });

  it("Evamastu's key decision and SehatBench's release say it plainly", () => {
    const eva = projects.find((p) => p.slug === "evamastu")!;
    expect(eva.brief?.decision).toBe("Internal details stay with my former employer.");
    const sb = projects.find((p) => p.slug === "sehatbench")!;
    expect(JSON.stringify(sb)).not.toMatch(/in development/i);
    expect(sb.status).toMatch(/v0\.1\.0/);
  });

  it("no content module carries a removed phrase, the old title or the wrong university", () => {
    const text = JSON.stringify({ experience, projects, profile, SOURCES });
    expect(findForbidden(text)).toEqual([]);
  });

  it("the guard catches each forbidden phrase and passes clean text", () => {
    expect(FORBIDDEN.length).toBeGreaterThanOrEqual(7);
    expect(findForbidden("He was an Associate Researcher.")).toHaveLength(1);
    expect(findForbidden("Text cover · no screenshot")).toHaveLength(1);
    expect(findForbidden("Product Associate – Research & Analytics at Adhyatm Sadhna Kendra")).toEqual([]);
  });
});
