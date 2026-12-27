/** The AI page's one 3D scene: a small glass ball is what I know, the endless field around it is AI.
 *  Loaded only near the scene (AiField.tsx) and drawn only when `draw` is called. No labels: the words are page text. */
import { BackSide, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, NoToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Scene, ShaderMaterial, SphereGeometry, Vector4,
  WebGLRenderer, type Texture } from "three";
import { part } from "~/motion/scroll";

/** A part of the picture, in pixels, that stays free of points so the words on it are easy to read. */
export interface Quiet { x: number; y: number; w: number; h: number }
export interface Field { draw(p: number, quiet?: Quiet, hush?: number): void; theme(dark: boolean): void; size(): void; dispose(): void }

type Vec = [number, number, number];
type Panel = [colour: string, strength: number, w: number, h: number, at: Vec];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The page's own colours, in both lights. */
const LOOK = {
  light: { base: "#F5F7F4", room: "#E9EFEA", glow: 1.15, glass: "#FFFFFF", coreLine: "#8FA596", nowLine: "#3F8F60", lines: 0.38,
    know: ["#121613", "#3E8A12"], now: ["#3F8F60", "#2F72AE", "#4F8E2B", "#6C5ABB"], vast: ["#5E9F78", "#5F95C6", "#8879C8", "#C6964F"] },
  dark: { base: "#0F1211", room: "#0D1210", glow: 1.5, glass: "#DCEBE3", coreLine: "#7FA35A", nowLine: "#B7FF35", lines: 0.32,
    know: ["#FFFFFF", "#C9FF6B"], now: ["#C9FF6B", "#A5E8C2", "#C9FF6B", "#9CC8F5"], vast: ["#8FD3AE", "#8FC0EE", "#B9ADF6", "#EBC58C"] },
};

/** Soft lights around the ball, so the glass picks up the page's own colours. */
function studio(maker: PMREMGenerator, dark: boolean) {
  const room = new Scene(), look = dark ? LOOK.dark : LOOK.light, k = look.glow;
  const panels: Panel[] = [
    ["#A9D9BC", k * 1.2, 9, 14, [-9, 2, 2]], ["#9CC4EC", k * 1.2, 9, 12, [9, 1, -1]], ["#C0B2F2", k * 1.2, 14, 6, [1, -9, 2]], ["#F6D7A6", k, 8, 6, [5, -4, 8]],
    ["#FFFFFF", dark ? 5 : 3.2, 7, 2.2, [-3, 8.5, 5]], ["#FFFFFF", dark ? 3.5 : 2.4, 1.2, 7, [-8, 4, 7]],
  ];
  // a pale ball on a pale page needs darker sides to be seen
  if (!dark) panels.push(["#8FA79A", 1, 3, 16, [-10, 0, -4]], ["#8FA0B4", 1, 3, 16, [10, 0, -4]], ["#9AA59E", 1, 16, 3, [0, -10, -4]]);
  room.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: look.room, side: BackSide })));
  for (const [colour, strength, w, h, at] of panels) {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(strength), side: DoubleSide }));
    m.position.set(...at); m.lookAt(0, 0, 0); room.add(m);
  }
  const { texture } = maker.fromScene(room, 0.025);
  free(room);
  return texture;
}

function free(scene: Scene) {
  scene.traverse((o) => {
    const { geometry, material } = o as Partial<Mesh>;
    geometry?.dispose();
    for (const m of [material].flat()) m?.dispose();
  });
}

/** How visible something at `at` (-1 to 1, both ways) is: gone over the words, whole a little beside them. */
const CLEAR = `
    uniform vec4 quiet; uniform float hush;
    float clearAt(vec2 at) { vec2 from = abs(at - quiet.xy) / max(quiet.zw, vec2(.001)); return 1. - hush * (1. - smoothstep(1., 1.25, max(from.x, from.y))); }`;

/** Round points. Solid ones sit inside the glass, so the glass can bend them; the others fade far away and over the words. */
const pointMaterial = (solid: boolean) => new ShaderMaterial({
  transparent: !solid, depthWrite: solid,
  uniforms: { px: { value: 1 }, on: { value: 1 }, opacity: { value: 1 }, quiet: { value: new Vector4(0, 0, 0, 0) }, hush: { value: 0 } },
  vertexShader: `
    attribute vec3 tint; attribute float size, late; varying vec3 colour; varying float seen;
    uniform float px, on;${CLEAR}
    void main() {
      vec4 eye = modelViewMatrix * vec4(position, 1.); float far = -eye.z;
      gl_Position = projectionMatrix * eye;
      gl_PointSize = clamp(size * px * ${solid ? "34." : "26."} / far, 1.7 * px, 30. * px);
      colour = tint; seen = smoothstep(late, late + .25, on) * smoothstep(170., 50., far) * clearAt(gl_Position.xy / gl_Position.w);
    }`,
  fragmentShader: `
    varying vec3 colour; varying float seen; uniform float opacity;
    void main() {
      float d = length(gl_PointCoord - .5);
      ${solid ? "if (d > .46) discard; gl_FragColor = vec4(colour, 1.);" : "gl_FragColor = vec4(colour, smoothstep(.5, .34, d) * seen * opacity);"}
    }`,
});

/** `late` is when a point appears: the field grows outward from the ball. */
interface Dot { at: Vec; size: number; late?: number }
function cloud(count: number, dot: () => Dot, solid = false) {
  const dots = Array.from({ length: count }, dot), g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(dots.flatMap((d) => d.at), 3));
  g.setAttribute("size", new Float32BufferAttribute(dots.map((d) => d.size), 1));
  g.setAttribute("late", new Float32BufferAttribute(dots.map((d) => d.late ?? 0), 1));
  g.setAttribute("tint", new Float32BufferAttribute(new Float32Array(count * 3), 3));
  const points = new Points(g, pointMaterial(solid));
  points.frustumCulled = false;
  return points;
}
type Cloud = ReturnType<typeof cloud>;

function paint(points: Cloud, colours: string[]) {
  const tint = points.geometry.getAttribute("tint"), list = colours.map((c) => new Color().setStyle(c, "srgb-linear"));
  for (let i = 0; i < tint.count; i++) { const c = list[i % list.length]; tint.setXYZ(i, c.r, c.g, c.b); }
  tint.needsUpdate = true;
}

/** Each point is joined to its nearest neighbours. */
function web(points: Cloud, links: number, reach: number, material: LineBasicMaterial) {
  const at = points.geometry.getAttribute("position"), all = Array.from({ length: at.count }, (_, i): Vec => [at.getX(i), at.getY(i), at.getZ(i)]);
  const ends = all.flatMap((a, i) => all.map((b, j) => ({ b, d: i === j ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
    .filter((x) => x.d < reach).sort((x, y) => x.d - y.d).slice(0, links).flatMap((x) => [...a, ...x.b]));
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(ends, 3));
  return new LineSegments(g, material);
}

/** `still` draws the ball in the middle of the picture (scripts/build-ai-stills.mjs). */
export function createField(canvas: HTMLCanvasElement, still = false): Field {
  const phone = canvas.clientWidth <= 820 && !still;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.toneMapping = NoToneMapping;
  const scene = new Scene(), camera = new PerspectiveCamera(36, 1, 0.1, 260), maker = new PMREMGenerator(renderer);
  const rooms: Partial<Record<"light" | "dark", Texture>> = {};

  let seed = 7; // the same field for every visitor
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const direction = (): Vec => { const u = random() * 2 - 1, a = random() * Math.PI * 2, r = Math.sqrt(1 - u * u); return [r * Math.cos(a), u, r * Math.sin(a)]; };
  const away = (r: number, flat = 1): Vec => { const [x, y, z] = direction(); return [x * r, y * r * flat, z * r]; };

  const vast = cloud(phone ? 6000 : 16000, () => ({ at: away(5 + random() ** 0.6 * 92, 0.7), size: 0.8 + random() ** 5 * 6 }));
  const now = cloud(phone ? 140 : 230, () => { const r = 1.22 + random() ** 1.5 * 1.02; return { at: away(r), size: 0.7 + random() * 1.1, late: (r - 1.22) * 0.55 }; });
  const know = cloud(40, () => ({ at: away(0.12 + random() * 0.5), size: 0.9 + random() * 1.1 }), true);
  const knowLine = new LineBasicMaterial(), nowLine = new LineBasicMaterial({ transparent: true, opacity: 0 });
  const glass = new MeshPhysicalMaterial({ transmission: 1, roughness: 0, ior: 1.14, thickness: 0.7, metalness: 0, iridescence: 0.35, iridescenceIOR: 1.2, envMapIntensity: 1.1 });
  const core = new Group(), ring = new Group();
  core.add(web(know, 3, 9, knowLine), know);
  ring.add(now, web(now, 2, phone ? 0.8 : 0.62, nowLine));
  scene.add(new Mesh(new SphereGeometry(1, 96, 64), glass), core, ring, vast);

  let look = LOOK.light, last: Parameters<Field["draw"]> = [0];
  const loose = [vast, now].map((c) => c.material.uniforms);

  // the lines keep away from the words too
  nowLine.onBeforeCompile = (s) => {
    s.uniforms.quiet = loose[1].quiet; s.uniforms.hush = loose[1].hush;
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec4 end;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nend = gl_Position;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec4 end;${CLEAR}\nvoid main() {`).replace("#include <opaque_fragment>", "diffuseColor.a *= clearAt(end.xy / end.w);\n#include <opaque_fragment>");
  };

  const draw: Field["draw"] = (p, quiet, hush = 0) => {
    last = [p, quiet, hush];
    const W = canvas.clientWidth, H = canvas.clientHeight, small = W <= 820 && !still;
    const grow = smooth(part(p, 0.18, 0.42)), leave = smooth(part(p, 0.5, 0.76)), turn = Math.min(p, 0.76); // after 0.76 nothing moves
    const z = (small ? 8.2 : 4.6) + grow * (small ? 1.6 : 2.4) + leave * (small ? 52 : 46);
    camera.position.set(Math.sin(turn * 1.4) * z * 0.32, leave * 6 + 0.1, Math.cos(turn * 1.4) * z);
    camera.lookAt(0, 0, 0);
    const right = small ? 0 : (1 - leave) * W * 0.25, up = leave * H * 0.2 - (small ? (1 - leave) * H * 0.17 : 0);
    if (still) camera.clearViewOffset(); else camera.setViewOffset(W, H, -right, up, W, H);
    loose[1].on.value = grow * 1.35;
    loose[0].opacity.value = Math.max(grow * 0.35, leave);
    nowLine.opacity = grow * (1 - leave * 0.5) * look.lines;
    for (const u of loose) {
      u.hush.value = quiet ? hush : 0;
      if (quiet) u.quiet.value.set(((quiet.x + quiet.w / 2) / W) * 2 - 1, 1 - ((quiet.y + quiet.h / 2) / H) * 2, quiet.w / W, quiet.h / H);
    }
    core.rotation.set(turn * 0.8, turn * 3.4, 0);
    ring.rotation.y = -turn * 1.4;
    renderer.render(scene, camera);
  };

  return {
    draw,
    theme(dark) {
      const name = dark ? "dark" : "light";
      look = LOOK[name];
      scene.environment = rooms[name] ??= studio(maker, dark);
      scene.background = new Color(look.base);
      paint(vast, look.vast); paint(now, look.now); paint(know, look.know);
      knowLine.color.set(look.coreLine); nowLine.color.set(look.nowLine); glass.color.set(look.glass);
      draw(...last);
    },
    size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      for (const c of [vast, now, know]) c.material.uniforms.px.value = renderer.getPixelRatio() * Math.min(1.25, h / 760);
      draw(...last);
    },
    dispose() {
      free(scene); rooms.light?.dispose(); rooms.dark?.dispose(); maker.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
