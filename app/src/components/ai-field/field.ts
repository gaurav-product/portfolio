/** The AI page's one 3D scene: a small glass ball is what I know, the endless field around it is AI.
 *  Loaded only near the scene (AiField.tsx) and drawn only when `draw` is called. No labels: the words are page text.
 *  The canvas is see-through, so the page's own colours stay behind it. */
import { BufferGeometry, Color, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, NoToneMapping, PerspectiveCamera, PlaneGeometry,
  Points, Scene, ShaderMaterial, Vector4, WebGLRenderer } from "three";
import { part } from "~/motion/scroll";

/** A part of the picture, in pixels, that stays free of points so the words on it are easy to read. `on`: 0 to 1. */
export interface Quiet { x: number; y: number; w: number; h: number; on: number }
export interface Field { draw(p: number, quiet?: Quiet[]): void; theme(dark: boolean): void; size(): void; dispose(): void }

type Vec = [number, number, number];
const smooth = (t: number) => t * t * (3 - 2 * t);
const BALL_AT_END = 0.6; // how much the ball grows while the camera leaves, so it still reads as a glass ball

/** The page's own colours, in both lights. */
const LOOK = {
  light: { coreLine: "#6F8878", nowLine: "#3F8F60", lines: 0.42, dark: 0,
    know: ["#121613", "#3E8A12"], now: ["#3F8F60", "#2F72AE", "#4F8E2B", "#6C5ABB"], vast: ["#4F9069", "#4C84B8", "#7A6ABF", "#BC8740"] },
  dark: { coreLine: "#7FA35A", nowLine: "#B7FF35", lines: 0.32, dark: 1,
    know: ["#FFFFFF", "#C9FF6B"], now: ["#C9FF6B", "#A5E8C2", "#C9FF6B", "#9CC8F5"], vast: ["#8FD3AE", "#8FC0EE", "#B9ADF6", "#EBC58C"] },
};

function free(scene: Scene) {
  scene.traverse((o) => {
    const { geometry, material } = o as Partial<Mesh>;
    geometry?.dispose();
    for (const m of [material].flat()) m?.dispose();
  });
}

const QUIETS = 4; // one for the words of each step, and one around the ball
/** How visible something at `at` (-1 to 1, both ways) is: gone over the words, and softly back around them. */
const CLEAR = `
    uniform vec4 quiet[${QUIETS}]; uniform float hush[${QUIETS}];
    float clearAt(vec2 at) {
      float seen = 1.;
      for (int i = 0; i < ${QUIETS}; i++) {
        vec2 f = abs(at - quiet[i].xy) / max(quiet[i].zw * 1.12, vec2(.001)); f *= f;
        seen *= 1. - hush[i] * (1. - smoothstep(1., 1.4, sqrt(length(f))));
      }
      return seen;
    }`;

/** Round points. Far ones are fine dust, near ones are large and soft. `inside`: the points in the ball. */
const pointMaterial = (inside: boolean) => new ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false,
  uniforms: { px: { value: 1 }, on: { value: 1 }, opacity: { value: 1 }, quiet: { value: Array.from({ length: QUIETS }, () => new Vector4()) }, hush: { value: Array(QUIETS).fill(0) } },
  vertexShader: `
    attribute vec3 tint; attribute float size, late; varying vec3 colour; varying float seen, soft;
    uniform float px, on;${CLEAR}
    void main() {
      vec4 eye = modelViewMatrix * vec4(position, 1.); float far = -eye.z, wide = size * ${inside ? "34." : "26."} / far;
      gl_Position = projectionMatrix * eye;
      gl_PointSize = clamp(wide, 1.7, 44.) * px;
      soft = ${inside ? "0." : "smoothstep(9., 34., wide)"};
      colour = tint; seen = ${inside ? "1." : "smoothstep(late, late + .25, on) * smoothstep(300., 90., far) * smoothstep(1., 6., far) * clamp(wide / 1.7, .5, 1.) * mix(1., .34, soft) * clearAt(gl_Position.xy / gl_Position.w)"};
    }`,
  fragmentShader: `
    varying vec3 colour; varying float seen, soft; uniform float opacity;
    void main() { gl_FragColor = vec4(colour, smoothstep(.5, mix(.34, .0, soft), length(gl_PointCoord - .5)) * seen * opacity); }`,
});

/** The ball: clear glass with the page's colours moving softly inside. `front` is the skin (edge, light spots), drawn
 *  over the points in the ball; the other one is the body and its shadow, drawn under them. */
const glassMaterial = (front: boolean) => new ShaderMaterial({
  transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
  uniforms: { turn: { value: 0 }, dark: { value: 0 }, fine: { value: 0.01 } },
  vertexShader: `
    varying vec2 at;
    void main() { at = position.xy; float big = length(modelMatrix[0].xyz); gl_Position = projectionMatrix * (viewMatrix * modelMatrix * vec4(0., 0., 0., 1.) + vec4(at * big, 0., 0.)); }`,
  fragmentShader: `
    varying vec2 at; uniform float turn, dark, fine;
    float glow(vec2 p, vec2 o, float r) { return exp(-dot(p - o, p - o) / (r * r)); }
    vec4 over(vec4 a, vec3 c, float k) { return vec4(c * k, k) + a * (1. - k); }
    void main() {
      float r = length(at), a = atan(at.y, at.x), inside = 1. - smoothstep(1. - fine, 1. + fine, r), z = sqrt(max(0., 1. - r * r));
      vec4 c = vec4(0.);
      ${front ? `
      float line = max(.024, fine * 1.5), rim = pow(1. - z, 2.2);
      c = over(c, mix(vec3(.55, .72, .68), vec3(.62, .82, .80), dark), rim * mix(.30, .16, dark));
      // the light ring just inside the edge, and the edge itself
      c = over(c, vec3(1.), smoothstep(.84, .94, r) * (1. - smoothstep(.94, 1., r)) * (.52 + .4 * sin(a * 2. + .9)) * mix(.95, .30, dark));
      c = over(c, mix(vec3(.20, .33, .29), vec3(.80, .95, .90), dark), smoothstep(1. - line * 2.4, 1. - line * .5, r) * mix(.62, .58, dark) * (.72 + .28 * sin(a - 2.4)));
      // a bright window above, a small answer below
      vec2 h = (at - vec2(-.40, .60)) * mat2(.80, -.60, .60, .80);
      c = over(c, vec3(1.), (1. - smoothstep(.35, 1., length(h / vec2(.34, .115)))) * mix(.97, .55, dark));
      c = over(c, vec3(1.), (1. - smoothstep(.3, 1., length((at - vec2(.56, .47)) / vec2(.06, .05)))) * mix(.95, .6, dark));
      c = over(c, vec3(1.), glow(at, vec2(.42, -.70), .20) * mix(.55, .16, dark));
      gl_FragColor = c * inside;` : `
      vec2 q = at * (1. - .30 * z); q += .14 * vec2(sin(q.y * 3.1 + turn * 2.), cos(q.x * 2.7 - turn * 1.7));
      float edge = smoothstep(.0, 1., r);
      vec3 blue = mix(vec3(.60, .79, .96), vec3(.20, .42, .66), dark), lilac = mix(vec3(.76, .69, .97), vec3(.38, .30, .66), dark),
           sand = mix(vec3(.98, .83, .60), vec3(.50, .36, .18), dark), green = mix(vec3(.60, .86, .68), vec3(.20, .50, .33), dark);
      c = over(c, mix(vec3(.93, .97, .95), vec3(.07, .11, .10), dark), mix(.50, .42, dark));
      c = over(c, green, glow(q, vec2(-.78, -.05), .62) * mix(.80, .72, dark));
      c = over(c, blue, glow(q, vec2(.74, .22), .60) * mix(.80, .72, dark));
      c = over(c, lilac, glow(q, vec2(.05, -.86), .56) * mix(.74, .66, dark));
      c = over(c, sand, glow(q, vec2(.50, -.66), .40) * mix(.62, .44, dark));
      c *= inside * mix(.42, 1., edge);
      // on a light page: a light shadow under it. On a dark page: a little of its own light around it
      vec2 s = (at - vec2(.05, -1.13)) / vec2(.86, .20);
      float shade = exp(-dot(s, s) * 1.6) * .26 * (1. - dark), halo = exp(-max(0., r - 1.) * 9.) * .20 * dark * (1. - smoothstep(1.2, 1.5, r));
      gl_FragColor = c + (vec4(.10, .18, .15, 1.) * shade + vec4(.42, .62, .54, .6) * halo) * (1. - inside);`}
    }`,
});

/** `late` is when a point appears: the field grows outward from the ball. */
interface Dot { at: Vec; size: number; late?: number }
function cloud(count: number, dot: (i: number) => Dot, inside = false) {
  const at = new Float32Array(count * 3), size = new Float32Array(count), late = new Float32Array(count), g = new BufferGeometry();
  for (let i = 0; i < count; i++) { const d = dot(i); at.set(d.at, i * 3); size[i] = d.size; late[i] = d.late ?? 0; }
  g.setAttribute("position", new Float32BufferAttribute(at, 3));
  g.setAttribute("size", new Float32BufferAttribute(size, 1));
  g.setAttribute("late", new Float32BufferAttribute(late, 1));
  g.setAttribute("tint", new Float32BufferAttribute(new Float32Array(count * 3), 3));
  return new Points(g, pointMaterial(inside));
}
type Cloud = ReturnType<typeof cloud>;

function paint(points: Cloud, colours: string[]) {
  const tint = points.geometry.getAttribute("tint"), list = colours.map((c) => new Color().setStyle(c, "srgb-linear"));
  for (let i = 0; i < tint.count; i++) { const c = list[(i * 7 + (i >> 3) + (i >> 6)) % list.length]; // mixed, whatever kind of point it is
    tint.setXYZ(i, c.r, c.g, c.b); }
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
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = NoToneMapping;
  const scene = new Scene(), camera = new PerspectiveCamera(36, 1, 0.1, 400);

  let seed = 7; // the same field for every visitor
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const direction = (): Vec => { const u = random() * 2 - 1, a = random() * Math.PI * 2, r = Math.sqrt(1 - u * u); return [r * Math.cos(a), u, r * Math.sin(a)]; };
  const away = (r: number, flat = 1): Vec => { const [x, y, z] = direction(); return [x * r, y * r * flat, z * r]; };

  // the field: fine dust far away, some of it in clouds, and a few large points near the viewer
  const clouds = Array.from({ length: 70 }, () => ({ at: away(45 + random() * 105, 0.6), wide: 5 + random() * 17 }));
  const dust = (i: number): Dot => {
    if (i % 30 === 0) return { at: away(10 + random() * 52, 0.8), size: 2.4 + random() ** 3 * 13 };
    if (i % 5 < 2) { const c = clouds[Math.floor(random() ** 1.6 * clouds.length)], [x, y, z] = away(c.wide * random() ** 0.8, 0.55); return { at: [c.at[0] + x, c.at[1] + y, c.at[2] + z], size: 1.2 + random() ** 4 * 5 }; }
    return { at: away(7 + random() ** 0.7 * 150, 0.75), size: 1.2 + random() ** 5 * 9 };
  };
  const vast = cloud(phone ? 44000 : 60000, dust);
  const now = cloud(phone ? 140 : 230, () => { const r = 1.22 + random() ** 1.5 * 1.02; return { at: away(r), size: 0.7 + random() * 1.1, late: (r - 1.22) * 0.55 }; });
  const know = cloud(40, () => ({ at: away(0.12 + random() * 0.5), size: 0.9 + random() * 1.1 }), true);
  const line = { transparent: true, depthTest: false, depthWrite: false }, knowLine = new LineBasicMaterial(line), nowLine = new LineBasicMaterial({ ...line, opacity: 0 });
  const quad = new PlaneGeometry(3.2, 3.2), body = new Mesh(quad, glassMaterial(false)), skin = new Mesh(quad, glassMaterial(true));
  const core = new Group(), ball = new Group(), ring = new Group();
  core.add(web(know, 3, 9, knowLine), know);
  ball.add(body, core, skin);
  ring.add(web(now, 2, phone ? 0.8 : 0.62, nowLine), now);
  scene.add(vast, ring, ball);
  [vast, body, ...ring.children, ...core.children, skin].forEach((o, i) => { o.renderOrder = i; o.frustumCulled = false; });

  let look = LOOK.light, last: Parameters<Field["draw"]> = [0];
  const loose = [vast, now].map((c) => c.material.uniforms), glass = [body, skin].map((m) => m.material.uniforms);

  // the lines keep away from the words too
  nowLine.onBeforeCompile = (s) => {
    s.uniforms.quiet = loose[1].quiet; s.uniforms.hush = loose[1].hush;
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec4 end;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nend = gl_Position;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec4 end;${CLEAR}\nvoid main() {`).replace("#include <opaque_fragment>", "diffuseColor.a *= clearAt(end.xy / end.w);\n#include <opaque_fragment>");
  };

  const draw: Field["draw"] = (p, quiet = []) => {
    last = [p, quiet];
    const W = canvas.clientWidth, H = canvas.clientHeight, small = W <= 820 && !still;
    const grow = smooth(part(p, 0.18, 0.42)), leave = smooth(part(p, 0.5, 0.76)), turn = Math.min(p, 0.76); // after 0.76 nothing moves
    const z = (small ? 9 : 4.6) + grow * (small ? 1.6 : 2.4) + leave * (small ? 52 : 46), big = 1 + leave * BALL_AT_END;
    camera.position.set(Math.sin(turn * 1.4) * z * 0.32, leave * 6 + 0.1, Math.cos(turn * 1.4) * z);
    camera.lookAt(0, 0, 0);
    const right = small ? 0 : (1 - leave) * W * 0.25, up = small ? -H * (0.18 - leave * 0.07) : leave * H * 0.2;
    if (still) camera.clearViewOffset(); else camera.setViewOffset(W, H, -right, up, W, H);
    ball.scale.setScalar(big); ring.scale.setScalar(1 + leave * 5); // what I'm learning now spreads into the field
    loose[1].on.value = grow * 1.35; loose[1].opacity.value = 1 - leave * 0.35;
    loose[0].opacity.value = Math.max(grow * 0.3, leave);
    nowLine.opacity = grow * (1 - leave) * look.lines;
    const wide = (big * H) / 2 / Math.tan((camera.fov * Math.PI) / 360) / camera.position.length(); // the ball's radius in pixels
    const calm = [...quiet, { x: W / 2 + right - wide * 1.15, y: H / 2 - up - wide * 1.15, w: wide * 2.3, h: wide * 2.3, on: leave * 0.9 }];
    for (const u of loose) for (let i = 0; i < QUIETS; i++) {
      const c = i === QUIETS - 1 ? calm[calm.length - 1] : quiet[i];
      u.hush.value[i] = c?.on ?? 0;
      if (c) u.quiet.value[i].set(((c.x + c.w / 2) / W) * 2 - 1, 1 - ((c.y + c.h / 2) / H) * 2, c.w / W, c.h / H);
    }
    for (const u of glass) { u.turn.value = turn; u.dark.value = look.dark; u.fine.value = 1.1 / wide; }
    core.rotation.set(turn * 0.8, turn * 3.4, 0);
    ring.rotation.y = -turn * 1.4;
    renderer.render(scene, camera);
  };

  return {
    draw,
    theme(dark) {
      look = dark ? LOOK.dark : LOOK.light;
      paint(vast, look.vast); paint(now, look.now); paint(know, look.know);
      knowLine.color.set(look.coreLine); nowLine.color.set(look.nowLine);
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
    dispose() { free(scene); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
