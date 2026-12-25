/** Status and evidence labels are stored in capitals (they are also keys the code checks). The design
 *  add-on allows no capitals on screen, so this writes them in sentence case: the same words, each part
 *  after "·" starting with a capital. Short forms stay as they are. Text with lower case is left alone. */
const KEEP = new Set(["MVP", "CV", "AI", "OS", "PRD", "UX", "UI", "API", "MCP", "SQL", "CSV", "RAG", "PM", "USA", "LYBL", "JTBD", "OAUTH"]);

export function sentenceLabel(raw: string): string {
  // a version or number token ("v0.1.0") may hold lower case; any other lower case means it is already written
  if (raw.split(/\s+/).some((w) => !/\d/.test(w) && /[a-z]/.test(w))) return raw;
  return raw
    .split(" · ")
    .map((part) => {
      let first = true;
      return part.replace(/[A-Za-z][A-Za-z0-9.]*/g, (w) => {
        const out = KEEP.has(w) || /\d/.test(w) ? w : first ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase();
        first = false;
        return out;
      });
    })
    .join(" · ");
}
