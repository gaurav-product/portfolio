import { anchorOf } from "./proof";

/** Where each claim is written on the site, so the guide can open that page and stand beside the sentence. A claim that no
 *  page shows with a mark is shown in the list on /proof. scripts/check-proof.mjs checks these against the built pages. */
const PLACES: [RegExp, string | ((id: string) => string)][] = [
  [/^(role-|lybl-|years$)/, "/experience"],
  [/^cert:/, "/about"],
  [/^(case|ai-use):(?!gaurav-os)/, (id) => `/projects/${id.split(":")[1]}`],
  [/^project:/, "/projects"],
  [/^aaroh-/, "/projects/aaroh"],
  [/^cc-(pivot|tests)$/, "/projects/careconnect"],
  [/^sb-scenarios$/, "/projects/sehatbench"],
  [/^(sb-real-answers$|gg-|composio-apps$|pf-charter$|nexus-no-model$|site-open$|skills$|corpus$|experiment:)/, "/ai-lab"],
  [/^idea:/, "/playground"],
];
export function placeOf(id: string): string {
  const p = PLACES.find(([re]) => re.test(id))?.[1];
  return !p ? `/proof#${anchorOf(id)}` : typeof p === "string" ? p : p(id);
}
