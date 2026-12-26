/** Try my products (/demos): only things that open without a login today (proof prompt, section 7).
 *  Each says what to try, roughly how long it takes, and one honest limit taken from the project's own records.
 *  Times are a rough guide for a first look, not measured. */
export interface Demo {
  slug: string; name: string; to: string; external: boolean;
  try: string; minutes: number; limit: string; kind: string;
}

export const DEMOS: Demo[] = [
  { slug: "sehatbench", name: "SehatBench", to: "/projects/sehatbench#try", external: false, kind: "On this site",
    try: "Read a yoga or breathing question and pick the answer that is unsafe. Three scenarios.", minutes: 2,
    limit: "No pack is medically validated. These three come from the yoga-and-breathing pack, which has had a yoga review." },
  { slug: "proofflow", name: "ProofFlow", to: "https://gaurav-product.github.io/proofflow/", external: true, kind: "Codex challenge entry",
    try: "Press Load demo, log a change, record delivery, then run the invoice-readiness check.", minutes: 3,
    limit: "No interviews and no users yet. Records stay in your browser." },
  { slug: "oauth-setup-navigator", name: "OAuth Setup Navigator", to: "https://gaurav-product.github.io/oauth-setup-navigator/", external: true, kind: "Take-home assignment",
    try: "Open the Gmail guide (5 of 5) and see what blocks a launch, step by step.", minutes: 3,
    limit: "A take-home, not a shipped product. Researching a new app needs your own AI key." },
  { slug: "composio-app-research", name: "Composio app research", to: "https://gaurav-product.github.io/composio-app-research/", external: true, kind: "Take-home assignment",
    try: "Read which of 100 apps are ready for agent toolkits, and why the rest are not.", minutes: 4,
    limit: "Accuracy figures come from samples checked by verifier agents. My own hand check is not done yet." },
  { slug: "vetready", name: "VetReady", to: "https://vet-ready-handover.lovable.app", external: true, kind: "Take-home assignment",
    try: "Add a demo vet document for Bruno, check the extracted facts, then open the handover card.", minutes: 3,
    limit: "Fictional demo data. It gives no diagnosis." },
  { slug: "careconnect", name: "CareConnect", to: "https://gaurav-product.github.io/portfolio/live/careconnect/", external: true, kind: "Independent build",
    try: "Tap Family (Ananya) to sign in, read day 9 of 30 and the open alert, then sign in as the attendant and log a task.", minutes: 4,
    limit: "No users yet, and alerts are not sent. A fictional patient; what you enter stays in your browser." },
  { slug: "ghargyaan", name: "GharGyaan", to: "https://gaurav-product.github.io/portfolio/live/ghargyaan/", external: true, kind: "Independent build",
    try: "Tap Try GharGyaan, type \"haath jal gaya thoda\" and answer its questions, then try \"my son swallowed rat poison\" to see it send you to help first.", minutes: 3,
    limit: "Demo mode, no AI. Not medical advice and not reviewed by a clinician; in an emergency call 112." },
];

/** Next, in this order, one pull request per repository (CareConnect and GharGyaan are live, served from this site's /live/). Until each works, its real screens and this line. */
export const NEXT_DEMOS = ["nexus"] as const;
export const NOT_READY = "Live demo not ready yet";
