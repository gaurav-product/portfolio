/** One card colour for each project, everywhere it appears (final look, section 1). The values are in app.css. */
export type CardColor = "sage" | "lilac" | "sand" | "mist" | "stone";
const COLORS: Record<string, CardColor> = {
  careconnect: "sage", nexus: "lilac", ghargyaan: "sand", sehatbench: "mist", proofflow: "stone", vetready: "sand",
  evamastu: "lilac", aaroh: "sage", "rupee-radar": "mist", "oauth-setup-navigator": "sage", "composio-app-research": "lilac",
  "phonepe-smart-spend-coach": "mist", "90-day-case-studies": "stone", "gaurav-os": "sand", "the-teardown": "sage",
};
export const cardColor = (slug: string): CardColor => COLORS[slug] ?? "stone";
