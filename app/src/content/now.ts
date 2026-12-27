import { PROGRAMME } from "./roles";
import { learningByBuilding } from "./experience";

/** What Gaurav is doing now (December 2026). Statuses are copied from the project pages, never upgraded. */
export const NOW_UPDATED = "December 2026";

export const now = [
  { id: "build", label: "Build", name: "Aaroh", to: "/projects/aaroh",
    text: "A wellness guide that explains why, and never diagnoses. It hasn't launched. I'm resetting who it is for and what it does.",
    status: "PRE-LAUNCH · PROTOTYPE" },
  { id: "learn", label: "Learn", name: "Gaurav.OS", to: "/case-studies",
    text: `This site and the 90 case studies behind it, where I practise product thinking in public. I also finished the ${PROGRAMME} (Dec 2025 – Aug 2026).`,
    status: learningByBuilding.label },
  { id: "open-source", label: "Open source", name: "SehatBench", to: "/projects/sehatbench",
    text: "A public safety test for wellness AI in English, Hindi and Hinglish. Version 0.1.0 is out. Next, I'll compare the AI judge with human ratings.",
    status: "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED" },
] as const;
