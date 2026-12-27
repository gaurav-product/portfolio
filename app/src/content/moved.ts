import { planetPath } from "./stops";
import { projects } from "./projects";
import { ventures } from "./ventures";

/** Pages that merged into another. Each old address stays a prerendered page that moves on at once (routes/moved.tsx).
 *  /research → /case-studies keeps its filters (?category, ?evidence, ?q) because both pages read the same names.
 *  Every study keeps its own address, /research/<day>. */
const PAGES: Record<string, string> = {
  "/research": "/case-studies",
  "/now": "/about#now",
  // ShopLedger was replaced by ProofFlow as the Codex challenge entry (owner, 25 Dec 2026)
  "/projects/shopledger": "/projects",
};

/** The old 3D rooms, which became one solar system (/playground). A project's room opens its planet. A subject's room
 *  opens the page for that subject. */
const ROOMS: Record<string, string> = {
  "/universe": "/playground", "/worlds": "/playground", "/explore": "/playground", "/explore/city": "/playground",
  // Home, where OS opens with his tour (guide/GuideRoot.tsx)
  "/tour": "/#tour",
  "/writing/the-teardown/3d": "/writing/the-teardown", "/universe/the-teardown": "/writing/the-teardown",
  "/districts/product-leadership": "/product-thinking", "/districts/healthtech-innovation": "/projects?q=health", "/districts/ai-safety-lab": "/ai-lab",
  "/districts/research-analytics": "/case-studies", "/districts/professional-experience": "/experience", "/districts/knowledge-hq": "/about",
};
for (const p of projects) { const to = planetPath(p.slug); if (to) ROOMS[`/universe/${p.slug}`] = ROOMS[`/worlds/${p.slug}`] = to; }
for (const v of ventures) ROOMS[`/universe/${v.slug}`] = ROOMS[`/ventures/${v.slug}/world`] = `/ventures/${v.slug}`;

export const MOVED: Record<string, string> = { ...PAGES, ...ROOMS };
