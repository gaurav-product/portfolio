import { BufferGeometry, Color, CustomBlending, Float32BufferAttribute, OneFactor, OneMinusSrcAlphaFactor, Points, ShaderMaterial, Vector3 } from "three";
import { UP } from "./math";
import { TOPIC, type Light } from "./planets";
import { LIGHTS, LIGHTS_VERT } from "./shaders";

const GOLD = Math.PI * (3 - Math.sqrt(5));

/** One light for each case study, on the Earth. Each topic has its own area, filled from the middle outwards. */
export function makeLights(studies: Light[]) {
  const topics = Object.keys(TOPIC), count: Record<string, number> = {}, at: number[] = [], col: number[] = [];
  const middle = topics.map((_, i) => {
    const y = 0.62 - ((i + 0.5) / topics.length) * 1.24, a = i * GOLD + 4.75, k = Math.sqrt(1 - y * y);
    return new Vector3(Math.cos(a) * k, y, Math.sin(a) * k);
  });
  for (const s of studies) {
    const c = middle[topics.indexOf(s.topic)], i = (count[s.topic] = (count[s.topic] ?? -1) + 1), r = 0.085 * Math.sqrt(i + 0.3), a = i * GOLD;
    const east = UP.clone().cross(c).normalize(), north = c.clone().cross(east);
    const p = c.clone().addScaledVector(east, Math.cos(a) * r).addScaledVector(north, Math.sin(a) * r).normalize().multiplyScalar(1.012);
    at.push(p.x, p.y, p.z);
    const k = new Color(TOPIC[s.topic]);
    col.push(k.r, k.g, k.b);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(at, 3));
  g.setAttribute("col", new Float32BufferAttribute(col, 3));
  g.setAttribute("id", new Float32BufferAttribute(studies.map((_, i) => i), 1));
  const o = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { px: { value: 1 }, hot: { value: -1 }, time: { value: 0 }, on: { value: 0 } }, vertexShader: LIGHTS_VERT, fragmentShader: LIGHTS }));
  o.renderOrder = 4;
  return o;
}
