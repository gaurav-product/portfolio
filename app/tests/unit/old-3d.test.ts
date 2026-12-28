/** The old 3D rooms are gone from the site. Every old address still opens the right page, and nothing links to a room. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MOVED } from "~/content/moved";
import { staticPaths } from "~/content/routes-manifest";
import { planetPath, STOPS } from "~/content/stops";
import { search } from "~/lib/search";
import { answerLocally } from "~/guide/brain/local";
import { buildKnowledgePack } from "~/guide/knowledge";
import routes from "~/routes";

const ROOM = /^\/(universe|worlds|explore|tour|districts)(\/|\?|$)|^\/writing\/the-teardown\/3d|^\/ventures\/[^/]+\/world/;
/** Written out on purpose: the rooms' own code is deleted, and people may still have these links. */
const PROJECTS = ["evamastu", "aaroh", "careconnect", "ghargyaan", "nexus", "phonepe-smart-spend-coach", "rupee-radar"], IDEAS = ["interview-radar", "repass"];
const OLD = ["/universe", "/worlds", "/explore", "/explore/city", "/tour", "/writing/the-teardown/3d", "/universe/90-day-case-studies", "/universe/the-teardown",
  ...[...PROJECTS, ...IDEAS].map((s) => `/universe/${s}`), ...PROJECTS.map((s) => `/worlds/${s}`), ...IDEAS.map((s) => `/ventures/${s}/world`),
  ...["product-leadership", "healthtech-innovation", "ai-safety-lab", "research-analytics", "professional-experience", "knowledge-hq"].map((s) => `/districts/${s}`)];

describe("old 3D addresses", () => {
  it("each one moves to a real page, and never to another moved page", () => {
    const paths = new Set(staticPaths());
    for (const from of OLD) {
      const to = MOVED[from];
      expect(to, from).toBeTruthy();
      expect(paths.has(from), `${from} is prerendered`).toBe(true);
      const [page, stop] = to.split("#"), clean = page.split("?")[0];
      expect(paths.has(clean), `${from} → ${to}`).toBe(true);
      expect(MOVED[clean], `${from} → ${to} moves again`).toBeUndefined();
      if (clean === "/playground" && stop) expect(STOPS.some((s) => s.id === stop), to).toBe(true);
    }
  });
  it("a project's room opens its planet, and the rest open the page for that subject", () => {
    for (const p of PROJECTS) { expect(planetPath(p), p).toBeTruthy(); expect(MOVED[`/worlds/${p}`]).toBe(planetPath(p)); }
    expect(MOVED["/worlds/careconnect"]).toBe("/playground#careconnect");
    expect(MOVED["/universe/90-day-case-studies"]).toBe("/playground#earth");
    expect(MOVED["/universe/the-teardown"]).toBe("/writing/the-teardown");
    expect(MOVED["/ventures/repass/world"]).toBe("/ventures/repass");
    expect(MOVED["/universe/repass"]).toBe("/ventures/repass");
    expect(MOVED["/tour"]).toBe("/#tour");
    expect(MOVED["/districts/research-analytics"]).toBe("/case-studies");
  });
  it("the rooms' code is gone, and so is the package only they used", () => {
    const app = path.join(__dirname, "../..");
    for (const f of ["src/universe", "src/components/explore", "public/universe", "tests/old-3d"]) expect(fs.existsSync(path.join(app, f)), f).toBe(false);
    for (const r of routes) expect(r.file, r.path).not.toMatch(/(universe|worlds?|explore|tour|teardown-world|venture-world|district)\.tsx$/);
    expect(Object.keys(JSON.parse(fs.readFileSync(path.join(app, "package.json"), "utf8")).dependencies)).not.toContain("@react-three/fiber");
  });
});

describe("nothing points at a room", () => {
  it("search", () => {
    for (const q of ["3d", "solar system", "world", "city", "district", "tour", "careconnect", "teardown", "repass"]) for (const h of search(q)) expect(h.to, q).not.toMatch(ROOM);
    expect(search("solar system")[0].to).toBe("/playground");
  });
  it("OS's answers and what he knows", () => {
    for (const q of ["Show me the solar system", "Take me back to Earth", "Take me to the project worlds", "Show me his fintech projects", "Tell me about Repass", "Open the newsletter", "Open the 3D city", "Open Interview Radar"]) {
      const a = answerLocally(q, "en");
      for (const to of [a.navigate, ...a.links.map((l) => l.to)]) if (to) expect(to, q).not.toMatch(ROOM);
    }
    expect(buildKnowledgePack()).not.toMatch(/\/(universe|worlds|explore)\b|the-teardown\/3d|\/world\b/);
  });
  it("the pages' own code", () => {
    const src = path.join(__dirname, "../../src");
    for (const dir of ["routes", "components", "guide", "lib"]) for (const f of fs.readdirSync(path.join(src, dir), { recursive: true }) as string[]) {
      if (!/\.tsx?$/.test(f)) continue;
      for (const [, to] of fs.readFileSync(path.join(src, dir, f), "utf8").matchAll(/(?:to|href)[=:]\s*\{?["'`](\/[^"'`]*)/g)) expect(to, `${dir}/${f}`).not.toMatch(ROOM);
    }
  });
});

describe("OS opens a project's planet", () => {
  it.each([["Show me CareConnect in 3D", "/playground#careconnect"], ["Take me to the Nexus planet", "/playground#nexus"], ["Open GharGyaan's planet", "/playground#ghargyaan"], ["CareConnect 3D mein dikhao", "/playground#careconnect"],
    ["CareConnect को 3D में दिखाओ", "/playground#careconnect"], ["Show me the PhonePe case in 3D", "/playground#phonepe"], ["Show me the 90 case studies in 3D", "/playground#earth"], ["Show me Repass in 3D", "/playground#ideas"],
    ["Take me to Earth", "/playground#earth"], ["Show me the solar system", "/playground"], ["Show me CareConnect", "/projects/careconnect"]])("%s", (q, to) => {
    expect(answerLocally(q, /[ऀ-ॿ]/.test(q) ? "hi" : /mein/.test(q) ? "hinglish" : "en").navigate).toBe(to);
  });
});
