/** The parts most people look for first, in this order of use. Shown in the page's own order. */
const USEFUL = ["try", "problem", "summary", "claims", "prototype", "tradeoffs", "strategy", "results", "risks", "flows", "experimentation", "methodology", "prd", "analytics", "execution"];
const FIVE = 5;
/** Five links beside the text, and the rest under "All sections". */
export function splitSections<T extends { key: string }>(all: T[]): [T[], T[]] {
  if (all.length <= FIVE) return [all, []];
  const rank = (s: T) => { const i = USEFUL.indexOf(s.key); return i < 0 ? USEFUL.length : i; };
  const top = new Set([...all].sort((a, b) => rank(a) - rank(b)).slice(0, FIVE));
  return [all.filter((s) => top.has(s)), all.filter((s) => !top.has(s))];
}
