// Build tool, never shipped: one paper scene (one camera, one light, one paper material); only the
// object changes. Rendered to stills by build-paper-scenes.mjs. No letters, numbers or logos.
import * as THREE from "three";

const q = new URLSearchParams(location.search);
const OBJ = q.get("obj") ?? "work";
const W = Number(q.get("w") ?? 1600), H = Number(q.get("h") ?? 900);
const DARK = q.get("tone") === "dark";
const FRAME = q.get("frame") ?? "desktop"; // desktop: object on the right 45%; phone: centred
const BG = DARK ? 0x080b09 : 0xf4f7f4;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);

// one camera, looking down at the desk; the same in every picture
const camera = new THREE.PerspectiveCamera(FRAME === "phone" ? 24 : 30, W / H, 0.1, 100);
camera.position.set(0, 9.5, 7.5);
camera.lookAt(0, 0.4, 0);
if (FRAME === "desktop") camera.setViewOffset(W, H, -W * 0.23, 0, W, H); // object sits in the right 45%
camera.updateProjectionMatrix();

// one light from the upper right, so the shadow falls to the lower left; a low fill keeps paper white
const sun = new THREE.DirectionalLight(0xffffff, DARK ? 2.0 : 2.4);
sun.position.set(7, 10, -2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 14;
sun.shadow.blurSamples = 24;
sun.shadow.bias = -0.0006;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xffffff, DARK ? 0x2a302b : 0xdfe5e0, DARK ? 0.9 : 1.0));

// paper grain, the same in every picture
function grain(base) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d"); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) { const v = rnd() < 0.5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},0.035)`; x.fillRect(rnd() * 256, rnd() * 256, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// one material for paper; ink and the single green mark are the same material in another colour
const paper = (hex = 0xffffff) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.92, metalness: 0, map: grain("#ffffff") });
const SHEET = paper(0xffffff), INK = paper(0x4b534d), MARK = paper(0xb7ff35);

// the desk shows only the shadow, so the picture's background is exactly the page's paper (or black)
const desk = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: DARK ? 0.5 : 0.22 }));
desk.rotation.x = -Math.PI / 2; desk.position.y = -0.08; desk.receiveShadow = true; scene.add(desk);

const T = 0.025; // sheet thickness
function sheet(w, d, mat = SHEET) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, T, d), mat); m.castShadow = m.receiveShadow = true; return m; }
function put(m, x, y, z, ry = 0, rx = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); scene.add(m); return m; }
function line(w, d, x, y, z, ry = 0, mat = INK) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; }

const BUILD = {
  // a neat stack of project sheets, the top one marked
  work() {
    for (let i = 0; i < 7; i++) put(sheet(3.4, 4.4), (i % 2 ? 0.05 : -0.04) * i * 0.4, T / 2 + i * T * 1.6, -0.03 * i, 0.1 + (i % 3 - 1) * 0.025);
    const top = 7 * T * 1.6;
    line(2.2, 0.07, -0.3, top, -1.4, 0.1); line(1.6, 0.07, -0.6, top, -1.1, 0.1);
    line(0.9, 0.16, -0.95, top + 0.002, -0.55, 0.1, MARK);
  },
  // one long strip with a line from research (left) to product (right)
  experience() {
    const n = 7, segW = 0.8, x0 = -3.3, z = (i) => 0.12 * Math.sin(i / 1.6);
    for (let i = 0; i < n; i++) put(sheet(segW + 0.01, 1.2), x0 + i * segW, T / 2, z(i), -0.18);
    for (let i = 0; i < n - 1; i++) line(segW, 0.05, x0 + i * segW + segW / 2, T + 0.001, (z(i) + z(i + 1)) / 2, -0.18);
    for (let i = 0; i < n - 1; i += 2) put(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.006, 24), INK), x0 + i * segW, T + 0.004, z(i));
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.008, 32), MARK), x0 + (n - 1) * segW, T + 0.006, z(n - 1));
  },
  // standing sheets, like files in a drawer; one tab marked
  research() {
    const base = sheet(4.4, 2.6, paper(0xeef2ef)); put(base, 0, T / 2, 0, 0.12);
    for (let i = 0; i < 8; i++) {
      const s = sheet(3.4, 2.2); s.geometry = new THREE.BoxGeometry(3.4, 2.2, T);
      put(s, 0.05 * Math.sin(i), 0.75, -1.2 + i * 0.3, 0.12, -0.85);
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, T * 1.2), i === 5 ? MARK : SHEET); tab.castShadow = true;
      put(tab, -1.2 + (i % 4) * 0.8, 1.55, -1.2 + i * 0.3 - 0.85, 0.12, -0.85);
    }
  },
  // a sheet with punched dots; one dot marked
  "ai-lab"() {
    put(sheet(3.6, 4.6), 0, T / 2, 0, -0.16);
    const g = new THREE.CylinderGeometry(0.09, 0.09, 0.006, 24);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if ((r * 5 + c) % 3 === 1) continue;
      const m = new THREE.Mesh(g, r === 2 && c === 3 ? MARK : paper(0xd9dfda));
      const x = -1.2 + c * 0.6, z = -1.7 + r * 0.55, a = -0.16;
      put(m, x * Math.cos(a) + z * Math.sin(a), T + 0.003, -x * Math.sin(a) + z * Math.cos(a));
    }
  },
  // a sheet folded into a small screen; one mark on the screen
  try() {
    put(sheet(3.6, 2.2), 0, T / 2, 0.9, -0.22);
    const screen = new THREE.Group(); screen.position.set(-0.24, 0, -0.2); screen.rotation.y = -0.22; scene.add(screen);
    const panel = sheet(3.6, 2.4); panel.position.set(0, 1.12, 0); panel.rotation.x = -Math.PI / 2 + 0.4; screen.add(panel);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.005, 0.12), INK); bar.position.set(-0.6, 1.45, 0.62); bar.rotation.x = -Math.PI / 2 + 0.4; screen.add(bar);
    const bar2 = bar.clone(); bar2.scale.x = 0.7; bar2.position.set(-0.85, 1.18, 0.48); screen.add(bar2);
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.006, 0.3), MARK); dot.position.set(1.05, 0.62, 0.24); dot.rotation.x = -Math.PI / 2 + 0.4; screen.add(dot);
  },
  // an envelope with one green seal
  contact() {
    const env = new THREE.Group(); env.rotation.y = 0.14; scene.add(env);
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.07, 2.7), SHEET); body.castShadow = body.receiveShadow = true; body.position.y = 0.035; env.add(body);
    const shape = new THREE.Shape(); shape.moveTo(-2.1, 0); shape.lineTo(2.1, 0); shape.lineTo(0, 1.55); shape.lineTo(-2.1, 0);
    const flap = new THREE.Mesh(new THREE.ShapeGeometry(shape), paper(0xf7f9f7)); flap.material.side = THREE.DoubleSide;
    flap.rotation.x = -Math.PI / 2; flap.position.set(0, 0.075, -1.35); flap.castShadow = true; env.add(flap);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 40), MARK); seal.castShadow = true; seal.position.set(0, 0.1, 0.2); env.add(seal);
  },
};
(BUILD[OBJ] ?? BUILD.work)();
renderer.render(scene, camera);
window.__done = true;
