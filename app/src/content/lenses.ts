import type { ProjectCategory } from "~/content/types";
import type { CapabilityCategory } from "~/content/capabilities";

/** A lens only reorders and emphasises existing content. It never adds any. */
export const LENSES: { id: string; label: string; projects: Partial<Record<ProjectCategory, number>>; caps: CapabilityCategory[]; why: string }[] = [
  { id: "all", label: "All roles", projects: { "Professional Projects": 3, Healthcare: 1, "Product Management": 1 }, caps: ["Discovery", "Execution", "Analytics", "AI", "Healthcare"], why: "Default ordering: employment first, then the strongest independent and academic work." },
  { id: "apm", label: "Associate Product Manager (applying for)", projects: { "Professional Projects": 4, "Product Management": 2, Research: 1 }, caps: ["Execution", "Discovery", "Product Strategy", "Analytics"], why: "Requirements writing, prioritization and the PRD work come first. This is a role Gaurav is applying for, not one he has held." },
  { id: "analyst", label: "Product Analyst", projects: { Analytics: 4, Growth: 3, "Professional Projects": 2 }, caps: ["Analytics", "Growth", "Discovery"], why: "Funnel analysis and experiment design come first." },
  { id: "ai", label: "AI Product", projects: { AI: 4, Healthcare: 1 }, caps: ["AI", "Healthcare", "Product Strategy"], why: "Guardrails, evaluation and AI product boundaries come first." },
  { id: "health", label: "Healthcare Product", projects: { Healthcare: 4, "Professional Projects": 1 }, caps: ["Healthcare", "AI", "Discovery"], why: "Health products and safety design come first." },
  { id: "research", label: "Product Research", projects: { Research: 4, "Professional Projects": 1, Healthcare: 1 }, caps: ["Discovery", "Analytics", "Communication & Collaboration"], why: "Interviews, synthesis and the 90-study corpus come first." },
];


/** The three role views the Work page offers (a subset of the lenses). */
export const ROLE_VIEWS = ["apm", "analyst", "research"] as const;
export const lensById = (id: string | null) => LENSES.find((l) => l.id === id);
/** How strongly an item with these categories fits a lens. Items without categories score 0. */
export const lensScore = (lensId: string, categories: readonly ProjectCategory[] = []) => {
  const l = lensById(lensId); return l ? categories.reduce((a, c) => a + (l.projects[c] ?? 0), 0) : 0;
};
