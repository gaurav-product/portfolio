/** Owner inputs (master prompt, Dec 2026). Change a title here and the site,
 *  the CV, search, metadata and Oz all follow. Never invent a value. */
export const ASK_TITLE = "Product Associate – Research & Analytics"; // confirmed by the owner, 25 Dec 2026
export const ASK_FOCUS = "Product, research and analysis · Evamastu";
export const INTERN_TITLE = "Product Management Intern";
/** Role ids are part of the URL (/experience/:id); both older ids redirect here. */
export const ASK_ROLE_ID = "product-associate-adhyatm-sadhna-kendra";
export const INTERN_ROLE_ID = "pm-intern-adhyatm-sadhna-kendra";
export const LYBL_ROLE_ID = "research-expert-lybl";
export const OLD_ROLE_REDIRECTS: Record<string, string> = {
  "apm-adhyatm-sadhna-kendra": ASK_ROLE_ID,
  "associate-researcher-adhyatm-sadhna-kendra": ASK_ROLE_ID,
};
/** The one programme name (replaces the older programme name everywhere). */
export const PROGRAMME = "Future-Ready Product Management with Applied AI Program";
export const PROGRAMME_ORG = "iHUB DivyaSampark, IIT Roorkee, with Masai School";
