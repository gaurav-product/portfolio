import { EMERGENCY_RULES } from "../content/emergency-rules";

/** The eight planets, from the sun outwards. Every number here is a place or a size in the scene. The extras mean
 *  something: a ring held by a team, two moons for two people, one rock for each emergency rule (content/stops.ts). */
export interface Ring { inner: number; outer: number; color: string; opacity: number; seed: number; gap?: number }
/** A moon: how far out (in planet sizes), how big, and where it starts. */
export interface Moon { far: number; size: number; angle: number }
export interface Planet {
  id: string;
  /** distance from the sun, place on its orbit, size */
  far: number; angle: number; size: number;
  /** the picture on its surface (public/solar), the colour of its air, how far it leans */
  map: "calm" | "life" | "earth" | "ocean" | "rock" | "ice" | "violet" | "jade";
  air: string; tilt: number;
  /** what shines on its night side */
  glow?: string;
  ring?: Ring; moons?: Moon[]; rocks?: number; lights?: boolean;
}

export const PLANETS: Planet[] = [
  { id: "evamastu", far: 10, angle: 0.7, size: 1.15, map: "calm", air: "#9CE6E4", tilt: 0.3, ring: { inner: 1.55, outer: 2.05, color: "#E6FFF8", opacity: 0.85, seed: 3 } },
  { id: "aaroh", far: 14, angle: 4.13, size: 1.2, map: "life", air: "#8FD6FF", tilt: 0.2, glow: "#FFC24A" },
  { id: "earth", far: 19, angle: 2.29, size: 1.55, map: "earth", air: "#5DB2FF", tilt: 0.4, glow: "#FFC98A", lights: true },
  { id: "careconnect", far: 24.5, angle: 0.81, size: 1.45, map: "ocean", air: "#7EA2FF", tilt: 0.24, moons: [{ far: 1.52, size: 0.15, angle: 2.7 }, { far: 1.62, size: 0.2, angle: 0.42 }] },
  { id: "ghargyaan", far: 30, angle: 4.11, size: 1.2, map: "rock", air: "#FFC49A", tilt: 0.3, rocks: EMERGENCY_RULES },
  { id: "nexus", far: 35.5, angle: 1.73, size: 1.3, map: "ice", air: "#9FE4FF", tilt: 0.16, glow: "#2FA9CC", moons: [{ far: 1.42, size: 0.1, angle: 2.8 }, { far: 1.62, size: 0.13, angle: 0.75 }, { far: 1.72, size: 0.16, angle: -0.5 }] },
  { id: "phonepe-smart-spend-coach", far: 42, angle: 5.41, size: 2.7, map: "violet", air: "#CDB4FF", tilt: 0.46, ring: { inner: 1.32, outer: 2.35, color: "#E6D8F5", opacity: 0.95, seed: 11, gap: 0.62 } },
  { id: "rupee-radar", far: 50, angle: 4.93, size: 2.5, map: "jade", air: "#C9F2D2", tilt: 0.12 },
];
export const EARTH = PLANETS.findIndex((p) => p.lights);
/** The sun is stop 0, so planet 0 is stop 1. */
export const EARTH_STOP = EARTH + 1;
export const SUN_SIZE = 3.6;

/** The colour of a study's light on the Earth, by topic. */
export const TOPIC: Record<string, string> = {
  Healthcare: "#B7FF35", AI: "#4FE3DC", Consumer: "#FFD166", Fintech: "#C4B0FF", Marketplace: "#FF9F6E", SaaS: "#8DBBFF", B2B: "#F09BE2", Analytics: "#FFFFFF",
};

export interface Light { day: number; name: string; topic: string }
