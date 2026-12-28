import { AdditiveBlending, AmbientLight, BackSide, BufferGeometry, Float32BufferAttribute, Mesh, PlaneGeometry, PointLight, Points, ShaderMaterial, SphereGeometry, type Scene } from "three";
import { dice, TAU } from "./math";
import { SUN_SIZE } from "./planets";
import { GLOW, GLOW_VERT, SKY, SKY_VERT, STARS, STARS_VERT, SUN, VERT } from "./shaders";
import type { Textures } from "./textures";

/** Points in space, each with its own colour and size. */
export function points(position: number[], col: number[], sz: number[], vertexShader: string, fragmentShader: string) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setAttribute("col", new Float32BufferAttribute(col, 3));
  g.setAttribute("sz", new Float32BufferAttribute(sz, 1));
  return new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader, fragmentShader }));
}

/** Deep space: a faint Milky Way, and stars that stay sharp. Both travel with the camera, so they are always far away. */
export function makeSky(scene: Scene, textures: Textures) {
  const milky = new Mesh(new SphereGeometry(900, 48, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { map: textures.slot("sky") }, vertexShader: SKY_VERT, fragmentShader: SKY }));
  const roll = dice(9), p: number[] = [], c: number[] = [], z: number[] = [];
  for (let i = 0; i < 9000; i++) {
    const y = roll() * 2 - 1, a = roll() * TAU, k = Math.sqrt(1 - y * y), m = roll() ** 7, warm = roll() < 0.25, b = 0.34 + 0.66 * m;
    p.push(Math.cos(a) * k * 800, y * 800, Math.sin(a) * k * 800);
    c.push(b * (warm ? 1 : 0.84), b * 0.92, b * (warm ? 0.78 : 1));
    z.push(0.9 + 2.3 * m);
  }
  const stars = points(p, c, z, STARS_VERT, STARS);
  scene.add(milky, stars);
  return { milky, stars };
}

/** The sun, its glow, and the only strong light in the scene. */
export function makeSun(scene: Scene, textures: Textures) {
  const ball = new Mesh(new SphereGeometry(SUN_SIZE, 96, 64), new ShaderMaterial({ uniforms: { map: textures.slot("sun"), time: { value: 0 } }, vertexShader: VERT, fragmentShader: SUN }));
  const glow = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time: { value: 0 }, k: { value: 1 } }, vertexShader: GLOW_VERT, fragmentShader: GLOW }));
  glow.scale.setScalar(SUN_SIZE * 14); glow.renderOrder = 5;
  scene.add(ball, glow, new PointLight("#FFF0DC", 9, 0, 0), new AmbientLight("#8FA8D8", 0.05));
  return { ball, glow };
}
