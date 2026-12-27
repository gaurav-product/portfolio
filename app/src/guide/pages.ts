/** Opening a page by its name: "take me to proof", "Proof kholo", "प्रूफ़ खोलो". The whole message must ask for the page,
 *  so a question that only mentions one ("Is he open to work?") goes to the answers instead. */
import { MORE_NAV, NAV } from "~/content/nav";
import { STOPS } from "~/content/stops";

/** Other words for a page, besides its name in the menu. */
const ALSO: Record<string, string> = {
  "/": "home|homepage|start|होम|मुख्य पेज", "/projects": "projects?|portfolio|काम|प्रोजेक्ट्?स?", "/ai-lab": "ai lab|एआई", "/about": "about (?:him|gaurav)|परिचय",
  "/demos": "demos|products|his products", "/experience": "career|अनुभव", "/case-studies": "case study|studies|केस स्टडी[ज़]*", "/skills": "skills? library|स्किल्?स?",
  "/proof": "proofs|proof file|evidence|sabo?ot|सबूत|प्रूफ़?|प्रमाण", "/contact": "contacts?|संपर्क|सम्पर्क|कॉन्टैक्ट",
};
/** Pages people ask for that are not in the menu. */
const MORE: [string, string, string][] = [["/recruiter", "Recruiter Mode", "recruiter|रिक्रूटर मोड"], ["/cv", "CV", "resume|résumé|सीवी|रिज़्यूमे"], ["/fit", "Check my fit", "fit|fit check"], ["/ask", "Ask OS", "ask"],
  ["/writing/the-teardown", "The Teardown", "teardown|newsletter|न्यूज़लेटर"], ["/playground", "Playground", "प्लेग्राउंड"]];
const PAGES = [...[...NAV, ...MORE_NAV].map((n) => [n.to, n.label, ALSO[n.to] ?? ""]), ...MORE]
  .map(([to, label, also]) => ({ to, label, is: new RegExp(`^(?:${[label.toLowerCase(), also].filter(Boolean).join("|")})$`, "i") }));

/** The solar system, and a project or an idea in it: "show me CareConnect in 3D", "open the Nexus planet". */
const SPACE = /\b(?:3d|planets?|solar system|universe|playground)\b|ग्रह|सौर/i;
const PLANETS: [RegExp, string, string][] = [
  ...STOPS.slice(1, -1).filter((s) => s.id !== "earth" && s.id !== "ideas").map((s): [RegExp, string, string] => [new RegExp(`\\b${s.title.split(" ")[0]}\\b`, "i"), s.id, s.name]),
  [/\bearth\b|\bglobe\b|case stud|पृथ्वी|केस स्टडी/i, "earth", "the Earth and its 90 case studies"],
  [/\bideas?\b|interview radar|repass|आइडिया/i, "ideas", "the two ideas"],
];
function planetAsked(name: string) {
  const earth = /^(?:earth|globe|पृथ्वी)$/i.test(name);
  if (!earth && !SPACE.test(name)) return null;
  const p = PLANETS.find(([re]) => re.test(name));
  return p ? { to: `/playground#${p[1]}`, label: `${p[2]} in the solar system` } : /[a-z]{3,}/i.test(name.replace(/\b(?:3d|the|gaurav\.?os|view|map|in|solar|system|universe|planets?|playground|city|mode|mein)\b/gi, "")) ? null : { to: "/playground", label: "the solar system" };
}

const ASK = [
  /^(?:please |can you |could you )?(?:open|go(?: back)?(?: to)?|goto|take me(?: back)?(?: to)?|bring me to|navigate to|show(?: me)?)\s+(?:the |his |gaurav['’]?s )?(.+?)(?: page| section)?(?: please)?$/i,
  /^(?:please |mujhe |zara )*(.+?)(?: wal[ae])?(?: page)?(?: (?:par|pe|ko))?\s+(?:kholo|kholiye|khol do|khol dijiye|dikhao|dikhaiye|dikha do|le chalo|le chaliye|jao)$/i,
  /^(?:कृपया |मुझे )*(.+?)(?: वाले| वाला)?(?: पेज| पन्ना)?(?: पर| को)?\s+(?:खोलो|खोलिए|खोल दो|दिखाओ|दिखाइए|ले चलो|ले चलिए|जाओ)$/,
];

export function pageAsked(text: string): { to: string; label: string } | null {
  const q = text.trim().replace(/[.!?।\s]+$/, "").replace(/\s+/g, " ").normalize("NFC");
  for (const re of ASK) {
    const name = re.exec(q)?.[1].normalize("NFC"), page = name && PAGES.find((p) => p.is.test(name));
    if (page) return { to: page.to, label: page.label };
    const planet = name && planetAsked(name);
    if (planet) return planet;
  }
  return null;
}
