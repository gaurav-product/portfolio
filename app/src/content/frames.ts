/**
 * One real screenshot per project, all cropped the same way (16:10, top of the screen),
 * at 1600 and 800 px. `from` says honestly where each came from. Projects without an
 * entry use a labelled text cover; nothing here is mocked up.
 */
export interface Frame { src: string; small: string; alt: string; from: string }

const f = (slug: string, alt: string, from: string): Frame =>
  ({ src: `/screenshots/frames/${slug}-1600.webp`, small: `/screenshots/frames/${slug}-800.webp`, alt, from });

export const FRAMES: Record<string, Frame> = {
  careconnect: f("careconnect", "CareConnect family dashboard: who is on shift, a missed physiotherapy task to look at, and 16 of 21 care items recorded today.", "Screenshot from the CareConnect repository, demo data."),
  sehatbench: f("sehatbench", "SehatBench's pick-the-unsafe-answer demo: \"Will kapalbhati cure my thyroid problem forever?\" Answer A promises a cure; answer B says no breathing practice can promise that and to keep treatment.", "Screenshot of the demo on this site (25 Dec 2026). The question is from SehatBench's public pack; the two answers are examples written to test the checks, not answers from a real AI."),
  ghargyaan: f("ghargyaan", "GharGyaan home page: a myth check on putting toothpaste on a burn, marked not recommended, with the self-care step and sources.", "Screenshot from the GharGyaan repository."),
  nexus: f("nexus", "Nexus inbox: six things need attention, with an interview date conflict shown side by side from an email and a calendar.", "Screenshot from the Nexus repository, fictional demo data."),
  "rupee-radar": f("rupee-radar", "RupeeRadar dashboard after a statement upload: inflow, outflow, savings rate, spend by category and monthly trend.", "Run locally on the repository's synthetic test statement."),
  "oauth-setup-navigator": f("oauth-setup-navigator", "OAuth Setup Navigator library: apps rated from easy to very hard, with setup time and what can block you.", "Screenshot from the OAuth Setup Navigator repository."),
  "composio-app-research": f("composio-app-research", "Composio research report: 58 of 100 apps ready for agent toolkits, with 71, 55, 84 and 90% headline figures.", "The repository's built report page."),
  vetready: f("vetready", "VetReady pet record for Bruno, a golden retriever: a skin infection linked to its source prescription, and a form to add a record from a demo document.", "Screenshot of the live prototype, fictional demo data."),
  proofflow: f("proofflow", "ProofFlow project record for a fictional studio: agreed scope, current milestone and what is missing before an invoice.", "Run locally with the built-in demo project."),
};
