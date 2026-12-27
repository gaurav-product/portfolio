import { sentenceLabel } from "../lib/label";
import { PLANETS, TOPIC } from "../system/planets";
import { corpusSummary } from "./data";
import { DEMOS } from "./demos";
import { EMERGENCY_RULES } from "./emergency-rules";
import { IDEAS_NOT_BUILT, projects } from "./projects";

/** The eleven stops of the solar system (/playground). Names, statuses, lines and links come from the projects
 *  themselves; only `means`, what the planet's shape stands for, is written here. */
export interface StopLink { label: string; to: string; external?: boolean; about?: string }
export interface Stop {
  id: string;
  /** its name beside the small dots, and under its planet */
  name: string; tag?: string;
  status?: string; title: string; text: string; means?: string;
  topics?: { name: string; count: number; color: string }[];
  links: StopLink[];
}

/** Two planets use a shorter address than their project page. */
const ID: Record<string, string> = { "phonepe-smart-spend-coach": "phonepe" };
const SHORT: Record<string, string> = { "phonepe-smart-spend-coach": "PhonePe case" };
export const EARTH_ID = "earth";

const MEANS: Record<string, string> = {
  "evamastu": "A calm world with a ring around it: one product, held together by a team.",
  "aaroh": "Its golden rivers run back to a source, as every explanation should.",
  "careconnect": "Two moons, the family and the attendant, around one shared record.",
  "ghargyaan": `${EMERGENCY_RULES} rocks guard it. They are the ${EMERGENCY_RULES} emergency rules that run before any AI.`,
  "nexus": "Three moons: email, calendar and files. They rarely line up.",
  "phonepe-smart-spend-coach": "Look for the dark gap in its ring. That is the step where people stopped.",
  "rupee-radar": "Hundreds of thin bands, like the lines of a statement.",
};

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const STUDIES = corpusSummary.counts.written;
const planetProjects = PLANETS.filter((p) => p.id !== EARTH_ID);

function projectStop(slug: string): Stop {
  const p = projects.find((x) => x.slug === slug)!, demo = DEMOS.find((d) => d.slug === slug);
  return {
    id: ID[slug] ?? slug, name: SHORT[slug] ?? p.name, status: sentenceLabel(p.status), title: p.name, text: p.oneLine, means: MEANS[slug],
    links: [...(demo ? [{ label: "Try it", to: demo.to, external: demo.external, about: p.name }] : []), { label: "Read the case study", to: `/projects/${slug}`, about: p.name }],
  };
}
const earthStop: Stop = {
  id: EARTH_ID, name: "Earth", status: `${STUDIES} days, ${STUDIES} products`, title: `${STUDIES} case studies`,
  text: "Each light is one study of a real company's product. I didn't launch these products. I took them apart to learn.",
  topics: Object.entries(corpusSummary.categories).map(([name, count]) => ({ name, count, color: TOPIC[name] })).sort((a, b) => b.count - a.count),
  links: [{ label: "Read the case studies", to: "/case-studies" }],
};

export const STOPS: Stop[] = [
  { id: "start", name: "Start", title: "Every project is a world.", links: [],
    text: `${NUMBERS[planetProjects.length]} projects, ${STUDIES} case studies and ${NUMBERS[IDEAS_NOT_BUILT.length].toLowerCase()} ideas, in one solar system. Travel from the sun outwards, or choose a planet.` },
  ...PLANETS.map((p) => (p.id === EARTH_ID ? earthStop : projectStop(p.id))),
  { id: "ideas", name: "Ideas", status: "Concepts, not built", title: "Still dust.",
    text: `${IDEAS_NOT_BUILT.map((i) => i.name).join(" and ")} are two ideas on paper. Dust can become a planet, but only if people need it. Nothing is built or tested yet.`,
    links: IDEAS_NOT_BUILT.map((i) => ({ label: i.name, to: i.href })) },
  { id: "end", name: "End", status: "That's the system", title: "Pick a world, or meet its maker.",
    text: "Every project here has a page with its proof, its limits and what I learned.", links: [{ label: "See all work", to: "/projects" }, { label: "Contact me", to: "/contact" }] },
];

/** The address of a project's planet, or null when it has none. */
export function planetPath(slug: string): string | null {
  if (slug === "90-day-case-studies") return `/playground#${EARTH_ID}`;
  return PLANETS.some((p) => p.id === slug) ? `/playground#${ID[slug] ?? slug}` : null;
}

/** The licence of the Earth pictures (CC BY 4.0) asks for this line. */
export const SPACE_CREDIT = {
  text: "Earth pictures: Solar System Scope, CC BY 4.0, based on NASA imagery, changed. The other planets are original artwork.",
  source: { text: "Solar System Scope", href: "https://www.solarsystemscope.com/textures/" },
  licence: { text: "CC BY 4.0", href: "https://creativecommons.org/licenses/by/4.0/" },
};
