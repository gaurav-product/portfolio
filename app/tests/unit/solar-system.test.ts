import { describe, expect, it } from "vitest";
import { STOPS, planetPath, EARTH_ID } from "~/content/stops";
import { projects, IDEAS_NOT_BUILT } from "~/content/projects";
import { corpus } from "~/content/corpus";
import { PROOF } from "~/content/proof";
import { DEMOS } from "~/content/demos";
import { sentenceLabel } from "~/lib/label";
import { PLANETS, TOPIC, EARTH_STOP } from "~/system/planets";
import { PerspectiveCamera, Vector3 } from "three";
import { clearance, makeRoute, newPose, poseAt } from "~/system/camera";
import { placeOf } from "~/system/math";
import { makeLights } from "~/system/lights";
import { studyLights } from "~/content/study-lights";
import { EMERGENCY_RULES } from "~/content/emergency-rules";

const bySlug = (s: string) => projects.find((p) => p.slug === s)!;

describe("the eleven stops", () => {
  it("are the start, eight planets from the sun outwards, the ideas and the end", () => {
    expect(STOPS.map((s) => s.id)).toEqual(["start", "evamastu", "aaroh", "earth", "careconnect", "ghargyaan", "nexus", "phonepe", "rupee-radar", "ideas", "end"]);
    expect(PLANETS.length).toBe(8);
    expect(PLANETS.map((p) => p.far)).toEqual([...PLANETS.map((p) => p.far)].sort((a, b) => a - b));
    expect(STOPS[EARTH_STOP].id).toBe(EARTH_ID);
  });
  it("take each name, status, line and link from the project", () => {
    for (const [i, planet] of PLANETS.entries()) {
      if (planet.id === EARTH_ID) continue;
      const s = STOPS[i + 1], p = bySlug(planet.id), demo = DEMOS.find((d) => d.slug === p.slug);
      expect([s.title, s.status, s.text]).toEqual([p.name, sentenceLabel(p.status), p.oneLine]);
      expect(s.links.map((l) => l.to)).toEqual([...(demo ? [demo.to] : []), `/projects/${p.slug}`]);
      expect(s.means).toBeTruthy();
    }
  });
  it("count what the content files count", () => {
    const n = PLANETS.length - 1;
    expect(n).toBe(7);
    expect(STOPS[0].text).toContain(`Seven projects, ${corpus.studies.length} case studies and two ideas`);
    expect(IDEAS_NOT_BUILT.length).toBe(2);
    expect(STOPS[EARTH_STOP].topics!.reduce((k, t) => k + t.count, 0)).toBe(corpus.studies.length);
    for (const t of STOPS[EARTH_STOP].topics!) expect(corpus.studies.filter((s) => s.category === t.name).length).toBe(t.count);
  });
  it("say plainly that the ideas aren't built", () => {
    const s = STOPS.find((x) => x.id === "ideas")!;
    expect(s.status).toBe("Concepts, not built");
    expect(s.links.map((l) => l.to)).toEqual(IDEAS_NOT_BUILT.map((i) => i.href));
  });
  it("every project with a planet has a link to it", () => {
    expect(planetPath("careconnect")).toBe("/playground#careconnect");
    expect(planetPath("phonepe-smart-spend-coach")).toBe("/playground#phonepe");
    expect(planetPath("90-day-case-studies")).toBe("/playground#earth");
    expect(planetPath("sehatbench")).toBeNull();
    for (const p of projects) { const to = planetPath(p.slug); if (to) expect(STOPS.some((s) => to === `/playground#${s.id}`)).toBe(true); }
  });
});

describe("the scene counts the same things as the content", () => {
  it("one light for each study, in its topic's colour", () => {
    expect(studyLights.map((s) => s.day)).toEqual(corpus.studies.map((s) => s.day));
    expect(studyLights.map((s) => s.topic)).toEqual(corpus.studies.map((s) => s.category));
    expect(studyLights.every((s) => TOPIC[s.topic])).toBe(true);
    expect(makeLights(studyLights).geometry.attributes.position.count).toBe(90);
  });
  it("one rock for each of GharGyaan's emergency rules", () => {
    expect(PLANETS.find((p) => p.id === "ghargyaan")!.rocks).toBe(EMERGENCY_RULES);
    expect(PROOF.find((p) => p.id === "gg-rules")!.claim).toContain(`${EMERGENCY_RULES} red-flag emergency rules`);
  });
  it("two moons for CareConnect, three for Nexus, and one gap in PhonePe's ring", () => {
    expect(PLANETS.find((p) => p.id === "careconnect")!.moons).toHaveLength(2);
    expect(PLANETS.find((p) => p.id === "nexus")!.moons).toHaveLength(3);
    expect(PLANETS.filter((p) => p.ring?.gap).map((p) => p.id)).toEqual(["phonepe-smart-spend-coach"]);
  });
});

describe("the camera", () => {
  for (const [name, aspect, fov] of [["a wide screen", 1.6, 30], ["a phone", 0.46, 36], ["a tablet", 0.75, 36], ["a phone turned sideways", 2.16, 30], ["a very wide screen", 1.78, 30]] as const)
    it(`never flies through a planet on ${name}`, () => {
      for (const c of clearance(aspect, fov)) expect(c.near, `between stop ${c.stop} and ${c.stop + 1}, near ${c.body}`).toBeGreaterThan(1.15);
    });
  it("no moon and no rock passes behind the words, wherever it is on its path", () => {
    for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080], [844, 390]]) {
      const camera = new PerspectiveCamera(30, w / h, 0.1, 900), route = makeRoute(w / h, 30), pose = newPose();
      // the words' right edge, as solar.css sets it
      const words = Math.max(24, w / 2 - 600) + (h <= 520 ? 0.4 * w : Math.min(410, 0.33 * w));
      PLANETS.forEach((p, i) => {
        const paths = [...(p.moons ?? []).map((m) => [m.far * p.size, m.size]), ...(p.rocks ? [[p.size * 1.88, 0.1]] : [])];
        if (!paths.length) return;
        poseAt(route, i + 1, pose);
        camera.position.copy(pose.from); camera.lookAt(pose.to); camera.updateMatrixWorld();
        const at = placeOf(p), side = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).negate();
        for (const [far, size] of paths) for (let a = 0; a < 6.3; a += 0.05) {
          const here = new Vector3(Math.cos(a) * far, 0, Math.sin(a) * far).add(at).addScaledVector(side, size).project(camera);
          expect((0.5 + here.x / 2 + pose.x) * w, `${p.id} at ${w} × ${h}`).toBeGreaterThan(words);
        }
      });
    }
  });
});
