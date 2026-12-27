/** Try my products (/demos): only things that open without a login today (proof prompt, section 7).
 *  Each says what to try, roughly how long it takes, and one honest limit taken from the project's own records.
 *  Times are a rough guide for a first look, not measured. */
export interface Demo {
  slug: string; name: string; to: string; external: boolean;
  try: string; minutes: number; limit: string; kind: string;
}

export const DEMOS: Demo[] = [
  { slug: "sehatbench", name: "SehatBench", to: "/projects/sehatbench#try", external: false, kind: "On this site",
    try: "Read a question about yoga or breathing. Then pick the unsafe answer. There are three.", minutes: 2,
    limit: "No question set is medically validated. These three have had a yoga review." },
  { slug: "proofflow", name: "ProofFlow", to: "https://gaurav-product.github.io/proofflow/", external: true, kind: "Codex challenge entry",
    try: "Load the demo, log a change and record the delivery. Then check if the invoice is ready.", minutes: 3,
    limit: "Not tested with users yet. Your entries stay in your browser." },
  { slug: "oauth-setup-navigator", name: "OAuth Setup Navigator", to: "https://gaurav-product.github.io/oauth-setup-navigator/", external: true, kind: "Take-home assignment",
    try: "Open the Gmail guide (5 of 5) and see what blocks a launch, step by step.", minutes: 3,
    limit: "This is a take-home assignment. To research a new app, you need your own AI key." },
  { slug: "composio-app-research", name: "Composio app research", to: "https://gaurav-product.github.io/composio-app-research/", external: true, kind: "Take-home assignment",
    try: "See which of 100 apps an AI agent can use today, and what blocks the rest.", minutes: 4,
    limit: "Other agents checked the accuracy on samples. My own check is still to do." },
  { slug: "vetready", name: "VetReady", to: "https://vet-ready-handover.lovable.app", external: true, kind: "Take-home assignment",
    try: "Add a demo vet document for Bruno, check the facts it found, then open the handover card.", minutes: 3,
    limit: "Fictional demo data. It gives no diagnosis." },
  { slug: "careconnect", name: "CareConnect", to: "https://gaurav-product.github.io/portfolio/live/careconnect/", external: true, kind: "Independent build",
    try: "Tap Family (Ananya) and read day 9 of 30. Then sign in as the attendant and log a task.", minutes: 4,
    limit: "No users yet, and no real alerts are sent. The patient is fictional. Your entries stay in your browser." },
  { slug: "ghargyaan", name: "GharGyaan", to: "https://gaurav-product.github.io/portfolio/live/ghargyaan/", external: true, kind: "Independent build",
    try: "Tap Try GharGyaan, type \"haath jal gaya thoda\" and answer its questions. Then type \"my son swallowed rat poison\" and see it send you to help first.", minutes: 3,
    limit: "No AI runs in the demo. It isn't medical advice, and no clinician has reviewed it. In an emergency, call 112." },
  { slug: "nexus", name: "Nexus", to: "https://gaurav-product.github.io/portfolio/live/nexus/", external: true, kind: "Independent build",
    try: "Open the interview conflict and tap \"Why am I seeing this?\". Then choose the right version.", minutes: 2,
    limit: "Fictional data. No AI model is called. Not tested with users yet." },
];
