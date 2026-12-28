import { AdditiveBlending, Color, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type Scene } from "three";
import { clamp, dice, DUST, DUST_SIDE } from "./math";
import { DUST_FRAG, DUST_VERT, GAS, GAS_VERT } from "./shaders";
import { points } from "./sky";

/** Two ideas that aren't built: dust that hasn't become a planet yet. */
function cloud(inner: string, outer: string, offset: Vector3, seed: number, turn: [number, number, number]) {
  const roll = dice(seed), A = new Color(inner), B = new Color(outer), p: number[] = [], c: number[] = [], z: number[] = [];
  for (let i = 0; i < 7000; i++) {
    const r = 0.12 + roll() ** 0.62 * 2.3, a = (i % 2) * Math.PI + r * 2.1 + (roll() + roll() - 1) * (1.5 - r * 0.22);
    p.push(Math.cos(a) * r, (roll() + roll() - 1) * 0.16 * (0.3 + r * 0.4), Math.sin(a) * r);
    const k = A.clone().lerp(B, clamp(r / 2.2 + (roll() - 0.5) * 0.4)), b = 0.3 + 0.7 * roll() ** 3 + 0.5 * Math.exp(-r * 1.8);
    c.push(k.r * b, k.g * b, k.b * b);
    z.push(0.7 + 2.2 * roll() ** 6);
  }
  const o = points(p, c, z, DUST_VERT, DUST_FRAG);
  const gas = new Mesh(new PlaneGeometry(6.4, 6.4), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { a: { value: A }, b: { value: B }, s: { value: seed } }, vertexShader: GAS_VERT, fragmentShader: GAS }));
  gas.rotation.x = -Math.PI / 2;
  o.add(gas); o.position.copy(DUST).add(offset); o.rotation.set(...turn); o.scale.setScalar(0.72);
  return o;
}

export function makeDust(scene: Scene) {
  const clouds = [
    cloud("#FFE3B0", "#5F8FE8", DUST_SIDE.clone().multiplyScalar(-1.25).add(new Vector3(0, 0.75, 0)), 31, [0.5, 0, 0.3]),
    cloud("#FFD0C0", "#B070E8", DUST_SIDE.clone().multiplyScalar(1.95).add(new Vector3(0, 0.7, 0)).addScaledVector(DUST.clone().normalize(), 1.6), 57, [-0.35, 0, -0.5]),
  ];
  scene.add(...clouds);
  return clouds;
}
