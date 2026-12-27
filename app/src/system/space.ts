/** The solar system: one sun, eight planets, and a camera that travels as the page scrolls.
 *  Loaded only by /playground, after its words are on the screen (components/SolarSystem.tsx). */
import { LinearSRGBColorSpace, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type BufferGeometry, type Material, type Mesh } from "three";
import { makeBodies, turnBody } from "./bodies";
import { makeRoute, newPose, poseAt } from "./camera";
import { makeDust } from "./dust";
import { addHands } from "./hands";
import { clamp } from "./math";
import { EARTH, EARTH_STOP, PLANETS, SUN_SIZE, type Light } from "./planets";
import { drawnBySoftware, makePace } from "./pace";
import { makeSky, makeSun } from "./sky";
import { Textures } from "./textures";

export interface SpaceOptions {
  studies: Light[];
  /** less motion: nothing turns by itself, and the camera jumps */
  still: boolean;
  /** draw even without a graphics processor (tests and pictures) */
  force?: boolean;
  onPoint: (study: number) => void;
  onOpen: (study: number) => void;
  onFrame: (now: number) => void;
  /** the graphics memory was taken away: show the still pictures */
  onLost: () => void;
}
export type Space = ReturnType<typeof createSpace>;

export const PHONE = 820;
export const fovOf = (aspect: number) => (aspect < 1 ? 36 : 30);
/** Nobody has touched it for this long: stop drawing. */
const REST = 40_000;
/** The fewest pixels a slow device draws: three quarters as sharp. The planets stay as they are. */
const SHARP_MIN = 0.75;

export function createSpace(canvas: HTMLCanvasElement, o: SpaceOptions) {
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !o.force });
  const info = gl.getContext().getExtension("WEBGL_debug_renderer_info");
  const drawer = String(gl.getContext().getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.getContext().RENDERER));
  if (!o.force && drawnBySoftware(drawer)) { gl.dispose(); gl.forceContextLoss(); throw new Error("no graphics card"); }
  gl.outputColorSpace = LinearSRGBColorSpace; gl.setClearColor("#000000");
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.05, 2000);
  const phone = () => canvas.clientWidth < PHONE || canvas.clientHeight < 520;
  const textures = new Textures(gl, phone, () => wake());
  const { milky, stars } = makeSky(scene, textures), sun = makeSun(scene, textures);
  const bodies = makeBodies(scene, textures, o.studies), clouds = makeDust(scene);
  const earth = bodies[EARTH], lights = earth.lights!;

  let width = 1, height = 1, route = makeRoute(1.6, 30);
  let want = 0, now = 0, turnTo = 0, turn = 0, hot = -1, clock = 0;
  const lean = { x: 0, y: 0, toX: 0, toY: 0 }, pose = newPose(), v = new Vector3(), n = new Vector3(), eye = new Vector3();
  let raf = 0, last = 0, seen = true, touched = 0, rested = true, dead = false;
  const pace = makePace(1, SHARP_MIN);

  /** This planet, then the next one, then the one before. */
  function fetchAround(t: number) { const i = Math.round(t) - 1; [i, i + 1, i - 1].forEach((k) => textures.planet(k)); }

  function placeCamera(dt: number) {
    now += (want - now) * (o.still ? 1 : 1 - 0.004 ** dt);
    if (Math.abs(want - now) < 0.0004) now = want;
    turn += (turnTo - turn) * (1 - 0.003 ** dt);
    lean.x += (lean.toX - lean.x) * Math.min(1, dt * 2.5); lean.y += (lean.toY - lean.y) * Math.min(1, dt * 2.5);
    poseAt(route, now, pose);
    const far = pose.from.distanceTo(pose.to);
    cam.position.copy(pose.from); cam.lookAt(pose.to);
    cam.translateX(lean.x * far * 0.035); cam.translateY(-lean.y * far * 0.025); cam.lookAt(pose.to);
    cam.setViewOffset(width, height, -pose.x * width, pose.y * height, width, height);
    cam.updateMatrixWorld();
  }

  function draw(ms: number) {
    raf = 0;
    if (dead) return;
    const gap = ms - last, dt = Math.min(0.05, gap / 1000 || 0.016);
    last = ms;
    if (!o.still) clock += dt;
    placeCamera(dt);
    const stop = Math.round(now), here = 1 - clamp(Math.abs(now - stop) * 2.2), whole = stop === 0 || stop === route.length - 1;
    bodies.forEach((b, i) => turnBody(b, i, clock, i + 1 === stop ? turn : 0, i + 1 === stop ? here : 0, whole, hot));
    clouds.forEach((c, i) => { c.visible = now > 8.1; if (!o.still) c.rotateY(dt * (0.03 + i * 0.012)); });
    sun.ball.material.uniforms.time.value = sun.glow.material.uniforms.time.value = clock;
    sun.ball.rotation.y = clock * 0.012;
    sun.glow.material.uniforms.k.value = clamp((cam.position.length() - 9) / 34, 0.1, 1);
    milky.position.copy(cam.position); stars.position.copy(cam.position);
    gl.render(scene, cam);
    o.onFrame(now);
    if (!o.still && !rested) keepUp(gap); // with less motion nothing moves, so nothing can be slow
    rested = false;
    const resting = ms - touched > REST;
    if (seen && !document.hidden && ((!o.still && !resting) || now !== want || Math.abs(turnTo - turn) > 0.001)) wake(); else rested = true;
  }
  /** Too slow for a while: a little less sharp. Still far too slow: the still pictures come back. */
  function keepUp(gap: number) {
    const then = pace.frame(gap);
    if (then === "softer") size();
    if (then === "stop" && !o.force) { dead = true; o.onLost(); }
  }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
  const alive = () => { touched = performance.now(); wake(); };

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    width = w; height = h;
    const ratio = Math.min(devicePixelRatio, phone() ? 1.75 : 2, 2600 / w) * pace.sharp;
    gl.setPixelRatio(ratio); gl.setSize(w, h, false);
    cam.fov = fovOf(w / h); cam.aspect = w / h; cam.updateProjectionMatrix();
    for (const p of [stars, ...clouds]) p.material.uniforms.px.value = ratio;
    lights.material.uniforms.px.value = ratio * (w < PHONE ? 0.8 : 1);
    route = makeRoute(w / h, cam.fov);
    alive();
  }

  /** The light under a point of the canvas, on the side of the Earth that faces the camera. */
  function find(x: number, y: number, slack: number) {
    if (Math.round(now) !== EARTH_STOP) return -1;
    const at = lights.geometry.attributes.position;
    let best = -1, near = slack;
    lights.updateWorldMatrix(true, false);
    for (let i = 0; i < at.count; i++) {
      v.fromBufferAttribute(at, i).applyMatrix4(lights.matrixWorld);
      if (n.copy(v).sub(earth.at).normalize().dot(eye.copy(cam.position).sub(v).normalize()) < 0.12) continue;
      v.project(cam);
      const d = Math.hypot(((v.x + 1) / 2) * width - x, ((1 - v.y) / 2) * height - y);
      if (d < near) { near = d; best = i; }
    }
    return best;
  }
  function point(i: number) {
    if (i === hot) return;
    hot = i;
    canvas.style.cursor = i >= 0 ? "pointer" : "";
    o.onPoint(i); wake();
  }

  const letGo = addHands(canvas, { find, point, hot: () => hot, open: o.onOpen, touched: alive, turn: (dx) => { turnTo += dx; }, look: (x, y) => { lean.toX = o.still ? 0 : x; lean.toY = o.still ? 0 : y; } });
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) alive(); });
  const ro = new ResizeObserver(size);
  const shown = () => { rested = true; if (!document.hidden) alive(); };
  const lost = (e: Event) => { e.preventDefault(); dead = true; o.onLost(); };
  io.observe(canvas); ro.observe(canvas);
  document.addEventListener("visibilitychange", shown);
  canvas.addEventListener("webglcontextlost", lost);
  size();
  const ready = textures.first();

  return {
    /** The sun, the sky and every small planet are there. */
    ready,
    /** 3.4 is between stop 3 and stop 4. */
    go(t: number, jump = false) {
      want = clamp(t, 0, route.length - 1);
      if (jump) now = want;
      if (hot >= 0 && Math.round(want) !== EARTH_STOP) point(-1);
      fetchAround(want); alive();
    },
    /** Where a planet's name goes, in canvas pixels. */
    spot(i: number, half = 0) {
      const p = PLANETS[i];
      v.copy(bodies[i].at); v.y -= p.size * (p.ring ? 1.5 : 1.25);
      v.project(cam);
      const x = ((v.x + 1) / 2) * width, y = ((1 - v.y) / 2) * height;
      // on a short screen a name can land on the sun: it then stands beside it
      v.set(0, 0, 0).project(cam);
      const sunX = ((v.x + 1) / 2) * width, sunY = ((1 - v.y) / 2) * height, sun = (SUN_SIZE / cam.position.length() / Math.tan((cam.fov * Math.PI) / 360)) * (height / 2);
      const beside = y > sunY - sun - 24 && y < sunY + sun && x > sunX - 4 && x < sunX + sun + half;
      return { x: beside ? sunX + sun + half : x, y };
    },
    /** For the tests: what the scene holds, and what it is doing. */
    look: () => ({ planets: bodies.length, lights: lights.geometry.attributes.position.count, rocks: bodies.reduce((k, b) => k + (b.rocks?.mesh.count ?? 0), 0),
      moons: bodies.map((b) => b.moons.length), now, turn, drawing: raf !== 0, sharp: pace.sharp, memory: { ...gl.info.memory } }),
    /** Where a study's light is, in canvas pixels, and whether it faces the visitor. */
    light(i: number) {
      lights.updateWorldMatrix(true, false);
      v.fromBufferAttribute(lights.geometry.attributes.position, i).applyMatrix4(lights.matrixWorld).project(cam);
      const x = ((v.x + 1) / 2) * width, y = ((1 - v.y) / 2) * height;
      return { x, y, front: find(x, y, 2) === i };
    },
    dispose() {
      dead = true; cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); letGo();
      document.removeEventListener("visibilitychange", shown);
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((x) => {
        const m = x as Mesh<BufferGeometry, Material>;
        m.geometry?.dispose(); m.material?.dispose();
      });
      textures.dispose(); gl.dispose(); gl.forceContextLoss();
    },
  };
}
