import { Vector3 } from "three";
import type { Planet } from "./planets";

export const TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Slow, fast, slow. */
export const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** The same "random" numbers on every visit, so every visitor sees the same sky. */
export function dice(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export const UP = new Vector3(0, 1, 0);
export const placeOf = (p: Planet) => new Vector3(Math.cos(p.angle) * p.far, 0, Math.sin(p.angle) * p.far);
/** Where the two dust clouds are, past the last planet. */
export const DUST = new Vector3(Math.cos(5.9) * 57, 0, Math.sin(5.9) * 57);
/** To the right of the clouds, as the camera sees them. */
export const DUST_SIDE = UP.clone().cross(DUST.clone().normalize());
