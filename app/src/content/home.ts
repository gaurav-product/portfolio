import type { CardColor } from "./project-color";

/** The words on Home. One idea on each screen: the story of CareConnect's decision D-01, three products to open,
 *  one sentence, one ending. Everything else about me lives on its own page. */

/** Under the title. The years line and its proof are on Experience. */
export const HOME_LINE = "AI and product · New\u00A0Delhi · Available now";

/** CareConnect's research note. `found` is the finding: it turns green when the lens has read it. */
export const NOTE = {
  label: "Research note · CareConnect",
  before: "Finding an attendant was not the problem. ", found: "Proving the day's care happened", after: " was.",
  then: "So I rejected my own marketplace brief and built a care record for the first 30 days after discharge.",
};

/** What the scene shows, in four steps. */
export const STORY: [string, string][] = [
  ["I start with research.", "CareConnect, decision D-01"],
  ["One finding changes the plan.", "It wasn't the problem in my own brief"],
  ["I cut what isn't needed.", "I rejected my own marketplace idea"],
  ["What's left is a product you can open.", "Demo data, no users yet"],
];

/** Three to open now, in this order. The other demos are on Try my products. */
export const OPEN_NOW: { slug: string; name: string; color: CardColor; text: string; button: string }[] = [
  { slug: "careconnect", name: "CareConnect", color: "sage", button: "Open the demo",
    text: "A care record for the first 30 days after hospital. My research rejected my own first idea." },
  { slug: "nexus", name: "Nexus", color: "lilac", button: "Open the demo",
    text: "Finds conflicts between your email, calendar and files, and shows the source of each one." },
  { slug: "sehatbench", name: "SehatBench", color: "mist", button: "Pick the unsafe answer",
    text: "Tests whether wellness AI gives unsafe answers, in English, Hindi and Hinglish." },
];

export const KEY_SENTENCE = "When the evidence is against my idea, I change the idea. Then I build it, test it, and say clearly what isn't proven yet.";
