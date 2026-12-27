import type { GuideReply } from "./types";

/** The small label under a reply. "Checked answer" stands only under an answer: never under "I don't have checked information". */
export function tagOf(a: Pick<GuideReply, "source" | "kind" | "job" | "fellBack">): string {
  if (a.source === "remote") return "AI answer";
  if (a.kind !== "answer") return a.fellBack ? "The AI didn't answer" : "";
  return a.job ? "Matched by fixed rules" : a.fellBack ? "Checked answer (the AI didn't answer)" : "Checked answer";
}
