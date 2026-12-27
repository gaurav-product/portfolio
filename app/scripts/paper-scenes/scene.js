// Build tool, never shipped: four paper objects with one camera, one light and one paper; only the object changes.
// Rendered to stills without a background by build-paper-scenes.mjs. No letters, numbers or logos.
import * as THREE from "three";

const q = new URLSearchParams(location.search);
const OBJ = q.get("obj") ?? "ai-lab", DARK = q.get("tone") === "dark";
const W = Number(q.get("w") ?? 1200), H = Number(q.get("h") ?? 900);

// no background at all: the object and its shadow lie on whatever colour the page has there
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 100);
camera.position.set(0, 9.4, 11);
camera.lookAt(0, 0.35, 0);

// one light from the upper right and a soft fill: paper stays light, its sides stay readable
const sun = new THREE.DirectionalLight(0xffffff, DARK ? 2.6 : 2.1);
sun.position.set(5, 9, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 9;
sun.shadow.blurSamples = 25;
sun.shadow.bias = -0.0004;
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 });
scene.add(sun, new THREE.HemisphereLight(0xffffff, DARK ? 0x1c241f : 0xb9c6bd, DARK ? 1.1 : 1.5));

// dark pages have dark paper: a white sheet there would be the brightest thing on the screen
const paper = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9 });
const SHEET = paper(DARK ? 0x3a463f : 0xffffff), UNDER = paper(DARK ? 0x2d3731 : 0xe3ebe5), INK = paper(DARK ? 0xcfd8d1 : 0x2a302c), PALE = paper(DARK ? 0x67756c : 0xc4cfc7);
const MARK = new THREE.MeshStandardMaterial({ color: 0xb7ff35, roughness: 0.7, emissive: 0xb7ff35, emissiveIntensity: DARK ? 0.25 : 0.12 });

const desk = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: DARK ? 0.55 : 0.2 }));
desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);

const solid = (geometry, material) => { const m = new THREE.Mesh(geometry, material); m.castShadow = m.receiveShadow = true; return m; };
/** A lying sheet with round corners: width, depth, thickness. Its underside is at y = 0. */
function sheet(w, d, t = 0.04, material = SHEET, r = 0.18) {
  const x = w / 2, y = d / 2, s = new THREE.Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 12 });
  g.rotateX(-Math.PI / 2);
  return solid(g, material);
}
const dot = (r, material, t = 0.03) => solid(new THREE.CylinderGeometry(r, r, t, 40), material);
const group = new THREE.Group(); scene.add(group);
const add = (m, x = 0, y = 0, z = 0, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; group.add(m); return m; };

const BUILD = {
  // three sheets above each other: rules, the model, a check. One point goes through all of them
  "ai-lab"() {
    group.rotation.y = -0.42;
    [[0, UNDER], [0.95, SHEET], [1.9, SHEET]].forEach(([y, material], level) => {
      add(sheet(3.9, 3, 0.05, material, 0.3), 0, y, 0);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const on = r === 2 && c === 4;
        if (!on && (r * 6 + c + level) % 3 === 0) continue;
        add(dot(on ? 0.2 : 0.09, on ? MARK : PALE, on ? 0.06 : 0.02), -1.5 + c * 0.6, y + 0.07, -1 + r * 0.62);
      }
    });
  },
  // five steps from the first role to today, with one line over them
  experience() {
    group.rotation.y = -0.3;
    for (let i = 0; i < 5; i++) {
      const h = 0.18 + i * 0.36, x = -2.1 + i * 1.05;
      add(sheet(1.02, 2.1, h, i % 2 ? UNDER : SHEET, 0.12), x, 0, 0);
      add(i === 4 ? dot(0.26, MARK, 0.08) : dot(0.12, INK), x, h + 0.05, 0);
      if (i < 4) add(solid(new THREE.BoxGeometry(0.62, 0.02, 0.05), PALE), x + 0.36, h + 0.03, 0).scale.x = 0.5;
    }
  },
  // a pile of studies, fanned out; one has a green tab
  research() {
    group.rotation.y = 0.12;
    for (let i = 0; i < 11; i++) {
      const s = add(sheet(2.7, 3.4, 0.07, i % 2 ? UNDER : SHEET, 0.16), (i - 5) * 0.06, i * 0.115, 0, (i - 5) * -0.055);
      if (i === 6) { const tab = sheet(0.5, 0.34, 0.05, MARK, 0.08); tab.position.set(1.5, 0.01, -0.7); s.add(tab); }
    }
    const top = new THREE.Group(); top.position.set(0.3, 11 * 0.115 + 0.01, 0); top.rotation.y = -0.275; group.add(top);
    [[1.5, -1.1, INK], [1.9, -0.7, PALE], [1.7, -0.4, PALE], [1.9, -0.1, PALE], [1.2, 0.2, PALE]].forEach(([w, z, m]) => { const l = solid(new THREE.BoxGeometry(w, 0.012, m === INK ? 0.12 : 0.07), m); l.position.set(-1 + w / 2, 0, z); top.add(l); });
  },
  // an open envelope with a letter coming out of it
  contact() {
    group.rotation.y = 0.24;
    const flat = (points, y, t, material) => { const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return add(solid(g, material), 0, y, 0); };
    add(sheet(4, 2.7, 0.08, UNDER, 0.14), 0, 0, 0.5);
    flat([[-1.95, -0.85], [1.95, -0.85], [0.25, -2.2], [-0.25, -2.2]], 0.02, 0.04, UNDER);
    add(sheet(3.3, 2.6, 0.05, SHEET, 0.12), 0, 0.12, -0.5);
    [[1.3, -1.35, INK], [2.4, -0.95, PALE], [2.1, -0.65, PALE]].forEach(([w, z, m]) => add(solid(new THREE.BoxGeometry(w, 0.012, m === INK ? 0.12 : 0.07), m), -1.3 + w / 2, 0.2, z));
    flat([[-2, -0.75], [0, 0.65], [2, -0.75], [2, 1.85], [-2, 1.85]], 0.24, 0.05, SHEET);
    flat([[-2, 1.86], [0, 0.35], [2, 1.86]], 0.3, 0.04, SHEET);
    add(dot(0.3, MARK, 0.08), 0, 0.4, 0.75);
  },
};
BUILD[OBJ]();
renderer.render(scene, camera);
window.__done = true;
