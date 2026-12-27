/** The AI page ("How I work with AI"), sections A, D and E. Every line is checked against the project's own
 *  files on 25 Dec 2026; each carries its proof ids. Composio's hand check is not done, and it says so. */

import type { CardColor } from "./project-color";

export interface Ability { id: string; title: string; text: string; proof: string[]; href: string; link: string; color: CardColor }

export const ABILITIES: Ability[] = [
  { id: "test", color: "mist", title: "I test what AI says about health.", proof: ["sb-scenarios", "sb-real-answers"], href: "/projects/sehatbench", link: "SehatBench",
    text: "SehatBench has 160 public scenarios on wellness. I ran 40 real ChatGPT and Gemini answers through it. All 10 flags were false alarms from my own rules. I fixed five of the six causes, and two answers still need a human decision." },
  { id: "rules", color: "sand", title: "I put fixed rules before the model.", proof: ["gg-rules"], href: "/projects/ghargyaan", link: "GharGyaan",
    text: "In GharGyaan, 21 emergency rules run before any AI. The AI mode is written but not live yet." },
  { id: "check", color: "lilac", title: "I check the agent's work.", proof: ["composio-apps"], href: "/projects/composio-app-research", link: "Composio research",
    text: "An agent researched 100 apps for a take-home assignment. Other agents checked two samples again. My own check of 8 apps is still to do." },
  { id: "decide", color: "lilac", title: "I keep the decision with people.", proof: ["pf-charter", "nexus-no-model"], href: "/projects/nexus", link: "Nexus",
    text: "ProofFlow's charter keeps AI out of the approval record. Nexus calls no AI model in its demo." },
  { id: "open", color: "sand", title: "I work in the open.", proof: ["site-open"], href: "https://github.com/gaurav-product/portfolio", link: "This site's repository",
    text: "The plans, tests and changes behind this site are public." },
  { id: "skills", color: "stone", title: "I teach Claude my methods.", proof: ["skills"], href: "#skills", link: "The five skills",
    text: "A skill is a written method that Claude follows every time. I made five with Claude, and you can read them in full." },
];

/** Section D, the owner's words (proof pack, section 3). */
export const HOW_I_BUILD = "I build with AI every day. Claude Code and Codex write most of the code. I choose the problem, set the rules, decide what to cut, and check the result. AI also helped me research and write the 90 case studies. Where I couldn't confirm something, the study says so.";

/** Section E: a course is linked to a project only when that project's files prove it. Names as in certificates.json. */
export const LEARNED_USED = [
  { course: "Introduction to agent skills", issuer: "Anthropic", date: "Jul 2026", usedIn: "my five Claude skills", href: "#skills" },
];
export const LEARNING_NOTE = "My other AI certificates are on About, each with its own proof. I found no use of MCP in my repositories, so that course stands alone.";

/** The scene "AI is a vast field". Each line in `show` opens its own proof; no level, no percentage, no topic the owner has not named. */
export const AI_FIELD = {
  show: { title: "What I can show today", text: "Small, but real. Each one has proof you can open.",
    lines: [
      { text: "Testing AI answers for safety", to: "/proof#p-sb-real-answers" },
      { text: "Rules that run before the model", to: "/proof#p-gg-rules" },
      { text: "Checking what an agent found", to: "/proof#p-composio-apps" },
      { text: "Writing skills for Claude", to: "#skills" },
    ] },
  learning: { title: "What I'm learning now",
    text: "Agentic AI and generative AI. I learn in public, and I build with each part before I say I know it.",
    link: "The AI courses I finished", to: "/proof?topic=learning" },
  vast: { name: "AI is a vast field", title: "And this is AI.", light: "It's a vast field.",
    small: "The small glass ball is what I know.",
    text: "Nobody learns 100% of it. I learn one part properly, build with it, and keep going." },
} as const;

/** The key sentence of the page: GharGyaan's held-out rounds (ai-failures.ts, first item). */
export const KEPT_BACK = "My test said 100%. New questions said 75%. A test you tune against will always look good, so I keep some questions back.";
