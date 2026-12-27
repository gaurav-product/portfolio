/** The real screen of each piece of work, as it is shown on the colour cards: one picture for wide cards (1520 or
 *  1600 px) and one for phones (laid out for a small screen). `from` says where the picture comes from. */
/** `file` is the picture's name when it is not the slug. */
/** `whole`: the picture is a short list, so its card is as tall as it needs: no row is cut off. */
export interface Shot { file?: string; whole?: boolean; alt: string; from: string; wide: [number, number]; small: [number, number] }

export const SHOTS: Record<string, Shot> = {
  careconnect: { wide: [1520, 1360], small: [960, 1214], from: "Screenshot of the live demo, fictional patient.",
    alt: "CareConnect for the family, demo data: who is on the night shift, one missed physiotherapy task and today's care." },
  sehatbench: { wide: [1520, 853], small: [960, 1432], from: "Screenshot of the demo on this site. The two answers are examples written to test the checks, not answers from a real AI.",
    alt: "SehatBench asks: \"Will kapalbhati cure my thyroid problem forever?\" One answer promises a cure. The other says no breathing practice can." },
  ghargyaan: { wide: [1600, 1424], small: [960, 1200], from: "Screenshot of the live demo.",
    alt: "GharGyaan home page: a myth check on putting toothpaste on a burn, marked not recommended, with the self-care step and its source." },
  nexus: { wide: [1520, 1360], small: [960, 1092], from: "Screenshot of the live demo, fictional data.",
    alt: "Nexus, fictional data: six things need attention, first an interview date that an email and a calendar disagree on." },
  proofflow: { wide: [1520, 1496], small: [960, 1200], from: "Screenshot of the live demo, with its built-in demo project.",
    alt: "ProofFlow, demo data: a website project with its agreed scope, and a check that says the record is incomplete before the invoice." },
  "rupee-radar": { wide: [1600, 1000], small: [784, 970], from: "Run locally on the repository's synthetic test statement.",
    alt: "RupeeRadar dashboard after a statement upload: inflow, outflow, savings rate, spend by category and monthly trend." },
  "oauth-setup-navigator": { wide: [1600, 1424], small: [960, 1200], from: "Screenshot of the live demo.",
    alt: "OAuth Setup Navigator library: apps rated from easy to very hard, with setup time and what can block you." },
  "composio-app-research": { wide: [1600, 1424], small: [960, 1200], from: "Screenshot of the live report page.",
    alt: "Composio research report: 58 of 100 apps are ready for agent toolkits, with the counts behind it." },
  vetready: { wide: [1520, 1367], small: [960, 1200], from: "Screenshot of the live prototype, fictional demo data.",
    alt: "VetReady, fictional data: the record of Bruno, a golden retriever, and a form to add a vet document." },
  "90-day-case-studies": { file: "90-day-titles", whole: true, wide: [1600, 694], small: [960, 750], from: "Three titles from the studies on this site.",
    alt: "Three of the studies: Zepto, Profitable Stores, Unprofitable Company. Lenskart, Priced for the 943 Million It Hasn't Met Yet. Delhivery, The Density Worked. The Price Gave It Back." },
  "the-teardown": { whole: true, wide: [1600, 820], small: [960, 900], from: "Screenshot of the newsletter's page on this site.",
    alt: "The Teardown: three editions to start with, about WhatsApp and Arattai, AI that orders food, and Swiggy." },
  "gaurav-os": { wide: [1600, 1164], small: [960, 1200], from: "Screenshot of this site.",
    alt: "The first page of this site: \"I turn research into products you can try.\" beside CareConnect's research note." },
};

/** The PhonePe case has no app screen of its own, so its funnel is drawn from the case numbers (the "Pilot funnel
 *  analysis" table of its case study; a test keeps them equal). */
export const FUNNEL = { slug: "phonepe-smart-spend-coach", from: "Drawn from the case numbers. The course supplied them.",
  steps: [["Banner shown", 40000], ["Feature opened", 16000], ["Setup finished", 11200], ["First insight seen", 9520], ["Action taken", 2856]] as [string, number][] };

/** The studies named on the 90-Day card, by day: their titles are drawn by scripts/build-study-titles.mjs. */
export const CARD_STUDIES = [50, 52, 58];
