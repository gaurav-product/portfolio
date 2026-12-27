import type { GuideReply } from "./types";

/** The small label under a reply. "Checked answer" stands only under an answer: never under "I don't have checked information". */
export function tagOf(a: Pick<GuideReply, "source" | "kind" | "job" | "fellBack" | "topic">): string {
  if (a.source === "remote") return "AI answer";
  if (a.kind !== "answer") return a.fellBack ? "The AI didn't answer" : "";
  if (a.topic === "job" || a.topic === "tour") return ""; // he did something; it is not a fact about Gaurav
  return a.job ? "Matched by fixed rules" : a.fellBack ? "Checked answer (the AI didn't answer)" : "Checked answer";
}
