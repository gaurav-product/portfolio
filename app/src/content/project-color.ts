/** One card colour for each project, everywhere it appears (final look, section 1). The values are in app.css. */
export type CardColor = "sage" | "lilac" | "sand" | "mist" | "stone";
const COLORS: Record<string, CardColor> = { careconnect: "sage", nexus: "lilac", ghargyaan: "sand", sehatbench: "mist", proofflow: "stone", vetready: "sand" };
export const cardColor = (slug: string): CardColor => COLORS[slug] ?? "stone";
