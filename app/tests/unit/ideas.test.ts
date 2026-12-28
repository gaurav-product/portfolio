/** The ideas' limits, what OS says about them, and moved addresses that keep their query. */
import { describe, it, expect } from "vitest";
import { projects } from "~/content/projects";
import { ventures } from "~/content/ventures";
import { answerLocally } from "~/guide/brain/local";
import { buildKnowledgePack } from "~/guide/knowledge";
import { withQuery } from "~/lib/with-query";
import shots from "~/data/screenshots.json";

describe("moved addresses", () => {
  it("redirects carry the query string and hash", () => {
    expect(withQuery("/worlds/nexus", "?tier=laptop", "#x")).toBe("/worlds/nexus?tier=laptop#x");
    expect(withQuery("/universe", "?study=4", "")).toBe("/universe?study=4");
    // a target with its own query keeps it and the old address's query is appended (no second "?")
    expect(withQuery("/universe?at=earth", "?study=4&cat=SaaS", "")).toBe("/universe?at=earth&study=4&cat=SaaS");
    expect(withQuery("/universe?at=earth", "", "")).toBe("/universe?at=earth");
    expect(withQuery("/about#writing-h", "?a=1", "")).toBe("/about?a=1#writing-h");
    expect(withQuery("/about#writing-h", "", "#other")).toBe("/about#other");
  });
});

describe("ventures copy guards", () => {
  it("Repass keeps the legal limits and labels its example as illustrative", () => {
    const r = ventures.find((v) => v.slug === "repass")!;
    expect(r.example!.label).toMatch(/not real/i);
    expect(r.trust!.join(" ")).toMatch(/Indian Railways/);
  });
});

describe("OS on projects and ideas", () => {
  it("lists healthcare and AI work from the projects' own categories, with links to the project pages", () => {
    const r = answerLocally("Oz, show me Gaurav's healthcare projects", "en");
    expect(r.text).toMatch(/CareConnect/); expect(r.text).toMatch(/GharGyaan/);
    expect(r.links.length).toBeGreaterThan(0);
    expect(r.links.every((l) => l.to.startsWith("/projects/"))).toBe(true);
    const ai = answerLocally("Show me his AI work", "en").text;
    for (const p of projects.filter((p) => (p.categories as readonly string[]).includes("AI"))) expect(ai).toContain(p.name);
  });
  it("opens a concept's page", () => {
    expect(answerLocally("Take me to Interview Radar", "en").navigate).toBe("/ventures/interview-radar");
    expect(answerLocally("Show me Repass", "en").navigate).toBe("/ventures/repass");
  });
  it("describes a concept as not built, and refuses its revenue", () => {
    const r = answerLocally("What is Repass?", "en");
    expect(r.text).toMatch(/not built|concept/i); expect(r.text).not.toMatch(/\b\d+ users\b/);
    expect(answerLocally("How much revenue does Repass make?", "en").kind).toBe("refused");
  });
  it("the AI endpoint's knowledge pack carries the concepts and their status", () => {
    const k = buildKnowledgePack();
    expect(k).toContain("Interview Radar"); expect(k).toContain("never describe them as built");
    expect(k).toContain("/ventures/repass"); expect(k).toContain("/playground");
  });
});

it("the site holds exactly the 37 approved screenshots", () => { expect((shots as unknown[]).length).toBe(37); });
