// @vitest-environment node
import { describe, it, expect } from "vitest";
import { AI_USE, aiUse } from "~/content/ai-use";
import { projects, workNotes } from "~/content/projects";
import { PROOF } from "~/content/proof";
const proofById = (id: string) => PROOF.find((p) => p.id === id);
import { ABILITIES, HOW_I_BUILD } from "~/content/ai-page";

describe("What AI helped with / What I did", () => {
  it("a project with no record has no line, and never an invented one", () => {
    expect(aiUse("evamastu")).toEqual({});
    // no decision record in these repositories: "What I did" is Gaurav's own sentence (27 Dec 2026), in the project's brief
    for (const slug of ["oauth-setup-navigator", "composio-app-research", "rupee-radar"]) { expect(aiUse(slug).ai, slug).toBeTruthy(); expect(aiUse(slug).me, slug).toBeUndefined(); expect(projects.find((p) => p.slug === slug)!.brief?.did, slug).toBeTruthy(); }
    expect(JSON.stringify(AI_USE)).not.toMatch(/Not recorded/);
  });
  it("only slugs that exist, and each linked line has a proof entry", () => {
    const slugs = new Set([...projects, ...workNotes].map((p) => p.slug));
    for (const [slug, u] of Object.entries(AI_USE)) {
      expect(slugs.has(slug), slug).toBe(true);
      if (u.href) expect(proofById(`ai-use:${slug}`), slug).toBeTruthy();
    }
  });
  it("never claims time saved or a share of the code written", () => {
    for (const u of Object.values(AI_USE)) expect(`${u.ai} ${u.me}`).not.toMatch(/(time|hours?|days?|minutes?) saved|sav(ed|es|ing) (me )?(time|hours?|days?|\d)|faster|% of|percent/i);
  });
});

describe("AI page sections", () => {
  it("six abilities, Composio's hand check stated as not done, every proof id real", () => {
    expect(ABILITIES).toHaveLength(6);
    expect(ABILITIES.find((a) => a.id === "check")!.text).toContain("My own check of 8 apps is still to do.");
    for (const a of ABILITIES) for (const id of a.proof) expect(proofById(id), id).toBeTruthy();
  });
  it("section D is the owner's words exactly", () => {
    expect(HOW_I_BUILD).toBe("I build with AI every day. Claude Code and Codex write most of the code. I choose the problem, set the rules, decide what to cut, and check the result. AI also helped me research and write the 90 case studies. Where I couldn't confirm something, the study says so.");
  });
});
