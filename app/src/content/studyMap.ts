/** The colour of each topic and the size of each evidence level, on /atlas and in the study library. The colours are in
 *  app.css, one set for each light. */
export const CAT_COLOR: Record<string, string> = {
  Healthcare: "var(--cat-healthcare)", AI: "var(--cat-ai)", Consumer: "var(--cat-consumer)", Fintech: "var(--cat-fintech)",
  Marketplace: "var(--cat-marketplace)", SaaS: "var(--cat-saas)", B2B: "var(--cat-b2b)", Analytics: "var(--cat-analytics)",
};
export const LEVEL_R: Record<string, number> = { VERIFIED: 9, DOCUMENTED: 7, SOURCED: 5.5, NARRATIVE: 4 };
