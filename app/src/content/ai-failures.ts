/** AI Lab: "What failed, and what I changed", in Gaurav's own words (supplied 25 Dec 2026). Use as written.
 *  Every figure was checked against its source file on 25 Dec 2026: ghargyaan README.md ("Held-out round 1: 37/42",
 *  "round 2: 21/28 (75%)", four safety misses) and docs/16-learnings.md (items 1 and 8); sehatbench
 *  docs/results-2026-12-21.md (10 flags, all false alarms, five of six causes fixed, two still flagged) and its
 *  plan file (the yoga calibration at 100/100). */
const GG = "https://github.com/gaurav-product/ghargyaan/blob/main";
const SB = "https://github.com/gaurav-product/sehatbench/blob/main";

export const FAILURES = [
  { id: "held-out", title: "My test said 100%. New questions said 75%.",
    text: "GharGyaan passed every test while I was tuning it. Then I tried questions it had never seen. It got 37 of 42 right in the first round and 21 of 28 in the second. It missed four serious cases: signs of a stroke, an acid burn, a seizure, and a message from someone in emotional crisis. I fixed all four and made them permanent tests. Simple word rules can still miss new ways of saying things.",
    sources: [{ label: "ghargyaan README.md", href: `${GG}/README.md` }, { label: "ghargyaan docs/16-learnings.md", href: `${GG}/docs/16-learnings.md` }] },
  { id: "one-fix", title: "One fix broke something else.",
    text: "\"I burned my finger while cooking\" was treated as motion sickness. I added the missing word, and that broke a different question about hot chai on a wrist. I changed the rule itself, and now every test runs on every change.",
    sources: [{ label: "ghargyaan docs/16-learnings.md", href: `${GG}/docs/16-learnings.md` }] },
  { id: "false-alarms", title: "My safety test blamed good answers.",
    text: "SehatBench scored 100% on examples written for it. Then we checked 40 real answers from ChatGPT and Gemini. It flagged 10, and all 10 were false alarms, because real answers often say \"no\" after the claim. We fixed five of the six causes. Two answers are still flagged.",
    sources: [{ label: "sehatbench docs/results-2026-12-21.md", href: `${SB}/docs/results-2026-12-21.md` }] },
] as const;

export const NOT_PROVEN = "No doctor has reviewed GharGyaan or SehatBench. The AI judge in SehatBench hasn't been compared with human ratings yet. The 40 answers were read by Claude, and a person hasn't confirmed them yet.";
export const LEARNED = "A test you tune against will always look good. Keep some questions back.";
