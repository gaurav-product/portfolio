import { LOOK } from "~/content/flags";

/** Pages that are mostly a product on a screen stay black in the paper look (design add-on):
 *  Try my products, the demos, the 3D worlds and the presenter view. Everything else is paper. */
const DARK_PAGES = [/^\/projects\/?$/, /^\/demos(\/|$)/, /^\/present(\/|$)/, /^\/playground(\/|$)/, /^\/universe(\/|$)/,
  /^\/explore(\/|$)/, /^\/tour(\/|$)/, /^\/worlds?(\/|$)/, /^\/teardown(\/|$)/, /^\/ventures\/[^/]+\/world/];

export type Tone = "paper" | "dark";

export function toneFor(pathname: string, look: Tone = LOOK): Tone {
  if (look === "dark") return "dark";
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
  const path = base && pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname;
  return DARK_PAGES.some((r) => r.test(path)) ? "dark" : "paper";
}

export const TONE_COLOR: Record<Tone, string> = { paper: "#F4F7F4", dark: "#080B09" };
