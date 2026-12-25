/** Pages that merged into another (Stage 3.1). Each old address stays a prerendered page that moves on at once.
 *  /research → /case-studies keeps its filters (?category, ?evidence, ?q) because both pages read the same names.
 *  Every study keeps its own address, /research/<day>. */
export const MOVED: Record<string, string> = {
  "/research": "/case-studies",
  "/now": "/about#now",
};
