/** The AI page ("How I work with AI"), sections A, D and E. Every line is checked against the project's own
 *  files on 25 Dec 2026; each carries its proof ids. Composio's hand check is not done, and it says so. */

export interface Ability { id: string; title: string; text: string; proof: string[]; href: string; link: string }

export const ABILITIES: Ability[] = [
  { id: "test", title: "Test AI answers for health safety", proof: ["sb-scenarios", "sb-real-answers"], href: "/projects/sehatbench", link: "SehatBench",
    text: "SehatBench has 160 public scenarios in four topic packs. On 21 Dec 2026 I checked 40 real ChatGPT and Gemini answers with it. Every flag was a false alarm from my own rules, so I fixed the rules." },
  { id: "rules", title: "Put fixed rules before the model", proof: ["gg-rules"], href: "/projects/ghargyaan", link: "GharGyaan",
    text: "In GharGyaan, 21 emergency rules run before any AI. The live AI mode is written but not deployed." },
  { id: "check", title: "Check what an AI agent researched", proof: ["composio-apps"], href: "/projects/composio-app-research", link: "Composio research",
    text: "For a take-home, an agent researched 100 apps and verifier agents checked a 30-app sample and a fresh 15-app holdout. My own hand check of 8 apps is not done yet." },
  { id: "decide", title: "Keep AI out of the decision", proof: ["pf-charter", "nexus-no-model"], href: "/projects/nexus", link: "Nexus",
    text: "ProofFlow's charter says: \"No AI decision-making in the core approval record.\" Nexus calls no AI model in demo mode, and its PRD allows AI rephrasing only if it adds nothing that is not in the evidence." },
  { id: "open", title: "Work in the open", proof: ["site-open"], href: "https://github.com/gaurav-product/portfolio", link: "This site's repository",
    text: "This site's plans, tests and pull requests are public, so anyone can see how it was built." },
  { id: "skills", title: "Teach Claude my methods", proof: ["skills"], href: "#skills", link: "The five skills",
    text: "I wrote five Claude skills so Claude follows the same method every time. Their full text is below." },
];

/** Section D, the owner's words (proof pack, section 3). */
export const HOW_I_BUILD = "I build with AI every day. Claude Code and Codex write most of the code. I choose the problem, set the rules, decide what to cut, and check the result. AI also helped me research and write the 90 case studies. Where I couldn't confirm something, the study says so.";

/** Section E: a course is linked to a project only when that project's files prove it. Names as in certificates.json. */
export const LEARNED_USED = [
  { course: "Introduction to agent skills", issuer: "Anthropic", date: "Jul 2026", usedIn: "my five Claude skills", href: "#skills" },
];
export const LEARNING_NOTE = "My other AI certificates are listed on About, each with its own proof. I found no real use of MCP in my repositories, so that course is shown alone.";
