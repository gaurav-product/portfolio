import { Vector3 } from "three";
import { clamp, DUST, DUST_SIDE, ease, placeOf, UP } from "./math";
import { PLANETS, SUN_SIZE, type Planet } from "./planets";

/** One stop: where the camera stands, what it looks at, and how far the picture moves aside for the words (part of the canvas). */
interface Stop { from: Vector3; to: Vector3; x: number; y: number }
export interface Pose extends Stop { tmp: Vector3 }
export const newPose = (): Pose => ({ from: new Vector3(), to: new Vector3(), x: 0, y: 0, tmp: new Vector3() });

const reach = (p: Planet) => p.size * (p.ring?.outer ?? 1);
/** How much room a planet needs around it: more for a ring, moons or rocks. */
const room = (p: Planet) => (p.ring ? (p.ring.outer > 2.2 ? 1.75 : 1.45) : p.moons ? 1.66 : p.rocks ? 1.5 : 1.12);
const rise = (p: Planet) => (p.ring ? (p.ring.outer > 2.2 ? 0.3 : 0.44) : 0.13);
const swing = (v: Vector3, a: number) => v.applyAxisAngle(UP, a);

/** The eleven stops. On a squarer wide screen the camera stands further back, so nothing reaches the words.
 *  On a wide screen the planet is on the right; on a tall one it is above the words. The sun always
 *  lights the side that faces the words. */
export function makeRoute(aspect: number, fov: number): Stop[] {
  const tall = aspect < 1, half = Math.tan((fov * Math.PI) / 360);
  const start: Stop = { from: tall ? new Vector3(-52, 66, 168) : new Vector3(-4, 22, 96), to: new Vector3(0, tall ? -4 : -1, 0), x: tall ? 0 : 0.17, y: tall ? 0.1 : 0 };
  const planets = PLANETS.map((p): Stop => {
    const to = placeOf(p), way = swing(to.clone().normalize().negate(), tall ? 0.8 : 1.02).add(new Vector3(0, rise(p), 0)).normalize();
    return { from: to.clone().addScaledVector(way, (p.size * room(p)) / (tall ? half * aspect * 0.92 : half * 0.8 * Math.min(1, (aspect / 1.6) ** 1.5))), to, x: tall ? 0 : 0.21, y: tall ? 0.21 : 0 };
  });
  const ideas: Stop = {
    from: DUST.clone().add(swing(DUST.clone().normalize(), 0.5).multiplyScalar(tall ? 18 : 10)).add(new Vector3(0, tall ? 6.5 : 4.2, 0)),
    to: DUST.clone().addScaledVector(DUST_SIDE, 0.35), x: tall ? 0 : 0.19, y: tall ? 0.19 : 0,
  };
  const end: Stop = { from: new Vector3(-40, 42, 118).multiplyScalar(tall ? 1.5 : 1), to: new Vector3(0, -2, 0), x: tall ? 0 : 0.2, y: tall ? 0.14 : 0 };
  return [start, ...planets, ideas, end];
}

/** The camera curves around every planet and never flies through one. */
const KEEP_OUT = PLANETS.map((p) => ({ at: placeOf(p), far: 2.7 * reach(p) }));

/** Where the camera is at t: 3.4 is between stop 3 and stop 4. */
export function poseAt(route: Stop[], t: number, out: Pose): Pose {
  const i = clamp(Math.floor(t), 0, route.length - 2), a = route[i], b = route[i + 1], raw = t - i;
  const u = ease(clamp((raw - 0.12) / 0.76)), bow = Math.sin(u * Math.PI), d = a.from.distanceTo(b.from);
  out.from.lerpVectors(a.from, b.from, u);
  out.from.y += bow * Math.min(9, d * 0.16);
  out.from.addScaledVector(out.tmp.copy(out.from).setY(0).normalize(), bow * d * 0.12);
  out.to.lerpVectors(a.to, b.to, ease(clamp((raw - 0.08) / 0.7)));
  for (const k of KEEP_OUT) {
    const away = out.tmp.copy(out.from).sub(k.at), near = away.length() / k.far;
    if (near < 1) out.from.copy(k.at).addScaledVector(away.normalize(), k.far * (0.5 + 0.5 * near * near));
  }
  out.x = a.x + (b.x - a.x) * u;
  out.y = a.y + (b.y - a.y) * u;
  return out;
}

/** For tests: the closest the camera gets to any body between each two stops. 1 means touching its surface, or the edge of its ring. */
export function clearance(aspect: number, fov: number) {
  const route = makeRoute(aspect, fov), p = newPose();
  const bodies = [{ id: "sun", at: new Vector3(), size: SUN_SIZE }, ...PLANETS.map((x) => ({ id: x.id, at: placeOf(x), size: reach(x) }))];
  return route.slice(0, -1).map((_, i) => {
    let best = { stop: i, near: Infinity, body: "" };
    for (let k = 0; k <= 60; k++) {
      poseAt(route, i + k / 60, p);
      for (const b of bodies) { const near = p.from.distanceTo(b.at) / b.size; if (near < best.near) best = { stop: i, near, body: b.id }; }
    }
    return best;
  });
}
