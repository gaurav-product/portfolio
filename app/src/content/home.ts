import type { CardColor } from "./project-color";

/** The words on Home. One idea on each screen: the story of CareConnect's decision D-01, three products to open,
 *  one sentence, one ending. Everything else about me lives on its own page. */

/** Under the title: who I am in one line, then the facts. */
export const HOME_INTRO = "I'm Gaurav. I study the problem, test the idea, and build what holds up.";
export const HOME_LINE = "3+ years across research and product · New\u00A0Delhi · Available\u00A0now";

/** CareConnect's research note. `found` is the finding: it turns green when the lens has read it. */
export const NOTE = {
  label: "Research note · CareConnect",
  before: "Finding an attendant wasn't the problem. ", found: "Knowing the day's care had happened", after: " was.",
  then: "So I rejected my own marketplace brief and built a care record for the first 30 days after discharge.",
};

/** What the scene shows, in four steps. */
export const STORY: [string, string][] = [
  ["I start with research.", "CareConnect, my first decision"],
  ["One finding changes the plan.", "It wasn't the problem in my own brief"],
  ["I cut what isn't needed.", "I dropped my own marketplace idea"],
  ["What's left is a product you can open.", "Demo data, no users yet"],
];

/** Three to open now, in this order: what to try, then what isn't proven. The other demos are on Try my products. */
export const OPEN_NOW: { slug: string; name: string; color: CardColor; text: string; limit: string;
  /** false when there is no case study to open yet */ page?: false;
  /** what the real screen shows, and the heights of its two pictures (1520 and 960 px wide) */ alt: string; height: number; phoneHeight: number }[] = [
  { slug: "proofflow", name: "ProofFlow", color: "stone",
    text: "Load the demo, log a change and record the delivery. Then check if the invoice is ready.",
    limit: "Not tested with users yet. Your entries stay in your browser.",
    height: 1496, phoneHeight: 1200, alt: "ProofFlow, demo data: a website project with its agreed scope, and a check that says the record is incomplete before the invoice." },
  { slug: "nexus", name: "Nexus", color: "lilac",
    text: "Open the interview conflict and see why two sources disagree. You choose which one is right.",
    limit: "Fictional data. No AI model is called. Not tested with users yet.",
    height: 1360, phoneHeight: 1092, alt: "Nexus, fictional data: six things need attention, first an interview date that an email and a calendar disagree on." },
  { slug: "vetready", name: "VetReady", color: "sand", page: false,
    text: "Add a demo vet document for Bruno, check the facts it found, then open the handover card.",
    limit: "Fictional data. It gives no diagnosis.",
    height: 1367, phoneHeight: 1200, alt: "VetReady, fictional data: the record of Bruno, a golden retriever, and a form to add a vet document." },
];

/** CareConnect's decision D-01, told in words after the products. */
export const REJECTED = {
  title: "The brief I rejected",
  text: "I planned a marketplace to help families find a home attendant. My research showed that finding one wasn't the problem. Knowing the day's care had happened was. So I changed the product.",
};

export const KEY_SENTENCE = "When the evidence is against my idea, I change the idea. Then I build it, test it, and say what isn't proven yet.";
