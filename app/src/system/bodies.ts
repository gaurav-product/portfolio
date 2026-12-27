import { AdditiveBlending, BackSide, BufferGeometry, Color, DataTexture, DoubleSide, Euler, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, LinearFilter, LineLoop, Matrix4, Mesh, MeshLambertMaterial, Quaternion, RGBAFormat, RingGeometry, ShaderMaterial, SphereGeometry, Vector3, type Points, type Scene } from "three";
import { makeLights } from "./lights";
import { clamp, dice, placeOf, TAU, UP } from "./math";
import { PLANETS, type Light, type Planet, type Ring } from "./planets";
import { HALO, ORBIT, ORBIT_VERT, RING, SURFACE, VERT } from "./shaders";
import type { Textures } from "./textures";

export interface Rock { angle: number; far: number; y: number; size: number; turn: Quaternion }
export interface Body {
  planet: Planet; at: Vector3; ball: Mesh; orbit: LineLoop<BufferGeometry, ShaderMaterial>;
  moons: { ball: Mesh; far: number; angle: number; speed: number; y: number }[];
  rocks?: { mesh: InstancedMesh; at: Rock[] };
  lights?: Points<BufferGeometry, ShaderMaterial>;
}

const BUMP: Partial<Record<Planet["map"], number>> = { life: 2.6, rock: 5.5, ice: 3.4, ocean: 2, earth: 2.2 };
const BRIGHT: Partial<Record<Planet["map"], number>> = { calm: 1.05, violet: 1.25, jade: 1.2, ice: 1.7, rock: 1.7, earth: 1.9 };

/** A surface with relief, sunlight, water shine, a night side and air at the edge. A moon has no air. */
function surface(textures: Textures, map: string, p?: Planet) {
  return new ShaderMaterial({ vertexShader: VERT, fragmentShader: SURFACE, uniforms: {
    map: textures.slot(map), aux: textures.slot(`${map}-aux`), strip: { value: null },
    air: { value: new Color(p?.air ?? "#000000") }, glow: { value: new Color(p?.glow ?? "#000000") }, airy: { value: p ? 1 : 0 },
    bump: { value: p ? (BUMP[p.map] ?? 0.5) : 3.2 }, expo: { value: p ? (BRIGHT[p.map] ?? 1.75) : 1.7 },
    C: { value: new Vector3() }, ringN: { value: new Vector3(0, 1, 0) }, ring: { value: new Vector3() },
  } });
}

/** A ring's bands: a thin strip of noise, turned around the planet. PhonePe's ring has one empty gap. */
function bands({ seed, gap }: Ring) {
  const n = 1024, d = new Uint8Array(n * 4), roll = dice(seed * 7919);
  const layers = [9, 23, 61, 150, 380].map((f) => ({ f, v: Array.from({ length: f + 2 }, roll) }));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let v = 0, w = 0.5;
    for (const l of layers) { const x = t * l.f, j = Math.floor(x), u = x - j; v += w * (l.v[j] + (l.v[j + 1] - l.v[j]) * u * u * (3 - 2 * u)); w *= 0.66; }
    v = clamp((v - 0.42) * 1.9);
    let o = v * Math.min(1, t * 14) * Math.min(1, (1 - t) * 9);
    if (gap) o *= clamp((Math.abs(t - gap) - 0.028) * 70);
    d.set([200 + 55 * v, 190 + 60 * v, 200 + 50 * v, 255 * o], i * 4);
  }
  const t = new DataTexture(d, n, 1, RGBAFormat);
  t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true;
  return t;
}

/** The planet throws its shadow on the ring, and the ring throws one on the planet. */
function addRing(p: Planet, ring: Ring, at: Vector3, axis: Group, ground: ShaderMaterial, textures: Textures) {
  const strip = textures.keep(bands(ring)), n = UP.clone().applyQuaternion(axis.getWorldQuaternion(new Quaternion())), a = ring.inner * p.size, z = ring.outer * p.size;
  ground.uniforms.ringN.value = n; ground.uniforms.strip.value = strip;
  (ground.uniforms.ring.value as Vector3).set(a, z, ring.opacity);
  const m = new Mesh(new RingGeometry(a, z, 220, 1), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, vertexShader: VERT, fragmentShader: RING, uniforms: {
    strip: { value: strip }, C: { value: at }, c: { value: new Color(ring.color) }, a: { value: a }, z: { value: z }, R: { value: p.size }, o: { value: ring.opacity }, n: { value: n } } }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 3;
  axis.add(m);
}

/** One uneven stone, used for every rock. */
function stone() {
  const g = new IcosahedronGeometry(1, 3), q = g.attributes.position, n = new Vector3();
  for (let i = 0; i < q.count; i++) {
    n.fromBufferAttribute(q, i);
    const w = 1 + 0.2 * Math.sin(n.x * 3.1 + 1) * Math.cos(n.y * 2.7) + 0.11 * Math.sin(n.z * 6.3 + n.x * 5) + 0.05 * Math.sin(n.y * 13 + n.z * 11);
    q.setXYZ(i, n.x * w * 1.15, n.y * w * 0.82, n.z * w);
  }
  g.computeVertexNormals();
  return g;
}
function makeRocks(p: Planet, count: number) {
  const mesh = new InstancedMesh(stone(), new MeshLambertMaterial({ color: "#C79B78", flatShading: true }), count), roll = dice(77);
  mesh.frustumCulled = false;
  const at = Array.from({ length: count }, (_, i): Rock => ({ angle: (i / count) * TAU + roll() * 0.12, far: p.size * (1.72 + roll() * 0.16), y: (roll() - 0.5) * 0.1, size: 0.045 + roll() * 0.05, turn: new Quaternion().setFromEuler(new Euler(roll() * 6, roll() * 6, 0)) }));
  return { mesh, at };
}

/** A hair-thin orbit that fades away from its planet. */
function makeOrbit(p: Planet) {
  const n = 256, at: number[] = [], f: number[] = [];
  for (let i = 0; i < n; i++) { const a = p.angle - (i / n) * TAU; at.push(Math.cos(a) * p.far, 0, Math.sin(a) * p.far); f.push((1 - i / n) ** 1.6); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(at, 3));
  g.setAttribute("f", new Float32BufferAttribute(f, 1));
  return new LineLoop(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { c: { value: new Color(p.air) }, o: { value: 0.5 } }, vertexShader: ORBIT_VERT, fragmentShader: ORBIT }));
}

/** The moons start at the sides of their planet, as the camera sees it. */
function sideOf(at: Vector3) {
  const s = UP.clone().cross(at.clone().normalize().negate().applyAxisAngle(UP, 1.02));
  return Math.atan2(s.z, s.x);
}

export function makeBodies(scene: Scene, textures: Textures, studies: Light[]): Body[] {
  const sphere = new SphereGeometry(1, 128, 80);
  return PLANETS.map((p) => {
    const at = placeOf(p), group = new Group(), axis = new Group();
    group.position.copy(at); scene.add(group);
    axis.rotation.set(p.tilt * 0.5, 0, -p.tilt); group.add(axis);
    const ground = surface(textures, p.map, p), ball = new Mesh(sphere, ground);
    ball.scale.setScalar(p.size); axis.add(ball);
    (ground.uniforms.C.value as Vector3).copy(at);
    const halo = new Mesh(sphere, new ShaderMaterial({ side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { air: { value: new Color(p.air) }, C: { value: at.clone() }, R: { value: p.size } }, vertexShader: VERT, fragmentShader: HALO }));
    halo.scale.setScalar(p.size * 1.25); group.add(halo);
    axis.updateWorldMatrix(true, false);
    if (p.ring) addRing(p, p.ring, at, axis, ground, textures);

    const body: Body = { planet: p, at, ball, orbit: makeOrbit(p), moons: [] };
    scene.add(body.orbit);
    body.moons = (p.moons ?? []).map((m, i) => {
      const moon = new Mesh(sphere, surface(textures, "moon"));
      moon.scale.setScalar(m.size); group.add(moon);
      return { ball: moon, far: m.far * p.size, angle: m.angle + sideOf(at), speed: 0.05 / Math.sqrt(m.far), y: (i - 0.5) * 0.16 };
    });
    if (p.rocks) { body.rocks = makeRocks(p, p.rocks); axis.add(body.rocks.mesh); }
    if (p.lights) { body.lights = makeLights(studies); ball.add(body.lights); }
    return body;
  });
}

const m4 = new Matrix4(), v = new Vector3(), s = new Vector3();
/** Move one planet's moons, rocks and lights to a moment in time. `here` is how close the camera is to this stop, 0 to 1. */
export function turnBody(b: Body, i: number, clock: number, dragged: number, here: number, far: boolean, hot: number) {
  b.ball.rotation.y = clock * 0.035 + i * 1.3 + (b.lights ? 3.9 : 0) + dragged;
  for (const m of b.moons) {
    const a = m.angle + clock * m.speed;
    m.ball.position.set(Math.cos(a) * m.far, m.y + Math.sin(a) * m.far * 0.2, Math.sin(a) * m.far);
    m.ball.rotation.y = -a;
  }
  if (b.rocks) {
    b.rocks.at.forEach((r, k) => {
      const a = r.angle + clock * 0.04;
      b.rocks!.mesh.setMatrixAt(k, m4.compose(v.set(Math.cos(a) * r.far, r.y, Math.sin(a) * r.far), r.turn, s.setScalar(r.size)));
    });
    b.rocks.mesh.instanceMatrix.needsUpdate = true;
  }
  b.orbit.material.uniforms.o.value = far ? 1 : 0.35;
  if (b.lights) { const u = b.lights.material.uniforms; u.on.value = here; u.time.value = clock; u.hot.value = hot; }
}
