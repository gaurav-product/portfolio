import { PROGRAMME } from "./roles";
import { learningByBuilding } from "./experience";

/** What Gaurav is doing now (December 2026). Statuses are copied from the project pages, never upgraded. */
export const NOW_UPDATED = "December 2026";

export const now = [
  { id: "build", label: "Build", name: "Aaroh", to: "/projects/aaroh",
    text: "A wellness guide that explains, and never diagnoses. Pre-launch, with no live users; I am resetting its positioning and scope.",
    status: "PRE-LAUNCH · PROTOTYPE" },
  { id: "learn", label: "Learn", name: "Gaurav.OS", to: "/case-studies",
    text: `This site and the 90 product case studies behind it, where I practise product thinking in public. Alongside it: the ${PROGRAMME} (Dec 2025 – Aug 2026).`,
    status: learningByBuilding.label },
  { id: "open-source", label: "Open source", name: "SehatBench", to: "/projects/sehatbench",
    text: "A public safety test for wellness AI in English, Hindi and Hinglish. v0.1.0 is out; the next step is checking the AI judge against human labels.",
    status: "OPEN SOURCE · v0.1.0 · NOT MEDICALLY VALIDATED" },
] as const;
