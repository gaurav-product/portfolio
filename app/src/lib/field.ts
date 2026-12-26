/** Which three tints of the soft colour field a page gets, so a visitor feels where they are (app.css, --tint-*). */
export type Field = "home" | "work" | "ai" | "about" | "read";

const GROUPS: [RegExp, Field][] = [
  [/^\/(projects|ventures)(\/|$)/, "work"],
  [/^\/(ai-lab|skills|proof|ask)(\/|$)/, "ai"],
  [/^\/(about|experience|contact|recruiter|fit|cv)(\/|$)/, "about"],
  [/^\/(case-studies|product-thinking|writing|research|atlas|lab-notes)(\/|$)/, "read"],
];
export const fieldFor = (pathname: string): Field => GROUPS.find(([re]) => re.test(pathname))?.[1] ?? "home";

/** One long case study: the field at half strength, so nothing competes with the text. */
export const isLongRead = (pathname: string) => /^\/(research|lab-notes)\/[^/]+/.test(pathname);
