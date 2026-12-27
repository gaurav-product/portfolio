import { DataTexture, LinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat, SRGBColorSpace, Texture, type IUniform, type WebGLRenderer } from "three";
import { asset } from "~/lib/meta";
import { PLANETS } from "./planets";

/** Pictures that are 1024 px wide already: phones and computers use the same file. */
const ONE_SIZE = new Set(["sky", "sun", "moon", "moon-aux", "calm-aux", "ice-aux", "jade-aux", "life-aux", "ocean-aux", "rock-aux", "violet-aux"]);

/** Loads each picture when it is needed, never all at once. A surface holds a slot: first one black dot, then a small
 *  picture (enough for a planet seen from far away), then the full one before the camera arrives. */
export class Textures {
  private slots = new Map<string, IUniform<Texture>>();
  private asked = new Set<string>();
  /** Names whose full picture is here. */
  private sharp = new Set<string>();
  private made: Texture[] = [];
  private gone = false;
  constructor(private gl: WebGLRenderer, private phone: () => boolean, private changed: () => void) {}

  slot(name: string): IUniform<Texture> {
    let s = this.slots.get(name);
    if (!s) this.slots.set(name, (s = { value: this.keep(dot()) }));
    return s;
  }
  keep<T extends Texture>(t: T): T { this.made.push(t); return t; }

  /** The sky, the sun, and every planet small. */
  first() {
    return Promise.all([this.load("sky"), this.load("sun"), ...PLANETS.map((p) => this.load(p.map, "256/"))]);
  }
  /** Everything a planet needs up close. */
  planet(i: number) {
    const p = PLANETS[i];
    if (!p) return;
    for (const name of p.moons ? [p.map, `${p.map}-aux`, "moon", "moon-aux"] : [p.map, `${p.map}-aux`]) void this.load(name, this.phone() && !ONE_SIZE.has(name) ? "1024/" : "");
  }

  private async load(name: string, size = "") {
    const key = size + name;
    if (this.asked.has(key)) return;
    this.asked.add(key);
    const img = await decode(asset(`/solar/${key}.webp`)).catch(() => null);
    if (!img) { this.asked.delete(key); return; }
    // the full picture may arrive before the small one
    const slot = this.slot(name);
    if (this.gone || (size === "256/" && this.sharp.has(name))) return;
    if (size !== "256/") this.sharp.add(name);
    const t = this.keep(new Texture(img));
    t.colorSpace = name.endsWith("-aux") ? NoColorSpace : SRGBColorSpace;
    t.wrapS = RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
    if ("close" in img) t.flipY = false; // decode() has turned it already
    this.gl.initTexture(t);
    if ("close" in img) img.close(); // the graphics card has its own copy now
    const old = slot.value;
    slot.value = t;
    old.dispose();
    this.changed();
  }
  dispose() { this.gone = true; this.made.forEach((t) => t.dispose()); }
}

/** Unpacks a picture away from the main thread, so the scroll stays smooth; an old browser does it the plain way. */
async function decode(url: string): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") try {
    const r = await fetch(url);
    if (r.ok) return await createImageBitmap(await r.blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  } catch { /* the plain way, below */ }
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

function dot() {
  const t = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat);
  t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true;
  return t;
}
