/** Reads a pasted job post: the lines that ask for something, without the title, headings, company text and benefits. */

const BULLET = /^\s*(?:[-*•▪◦●–‣·]|\d{1,2}[.)])\s+/;
const plain = (l: string) => l.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim();

/** Headings that start a list of requirements, and those that start text about the company. */
const ASKS = /^(?:(?:key|core|main|your|the|job|role|minimum|basic|preferred|required|essential|desired|desirable|additional|bonus|technical|product) )*(?:requirements?|qualifications?|responsibilit(?:y|ies)|skills?|duties|role|job|experience|education|must haves?|good to haves?|nice to haves?|bonus points?|deliverables|tasks|eligibility)(?: (?:and|&|or) (?:requirements?|qualifications?|responsibilit(?:y|ies)|skills?|experience|duties|competenc(?:y|ies)))?(?: required)?$|^(?:what|who|how|why) (?:you|we|you'll|you're|we're|you will|it takes|success)\b.{0,40}$|^(?:you have|you are|you bring|you will|you'll|about you|about the (?:role|job|position)|(?:role|job|position) (?:overview|summary|description|purpose)|overview|summary|in this role|day to day|ideal candidate)$/;
const COMPANY = /^(?:about (?:us|the company|the team|[a-z]+)|who we are|our (?:story|mission|values|culture|team)|company (?:overview|description|profile)|(?:perks|benefits)(?: (?:and|&) (?:perks|benefits))?|what we offer|what's in it for you|why (?:join )?us|why join.*|why work.*|compensation|how to apply|equal opportunity.*|diversity.*|disclaimer)$/;
const LABEL = /^(?:job title|title|company|department|team|function|salary|ctc|compensation|stipend|employment type|job type|type|posted|posted on|job id|industry|reports? to|reporting to|openings|location|work mode|shift|start date|website|apply|deadline)\s*[:–-]/i;
const NOISE = /^(?:we(?:'|’)?re hiring|hiring|apply now|easy apply|full[- ]time|part[- ]time|internship|posted .*|\d+ applicants.*|(?:share|save|show more|show less|see more|freshers? (?:welcome|can apply))$)(?:\b.{0,60})?$/i;
const ROLE = /\b(?:manager|analyst|associate|owner|researcher|designer|engineer|developer|specialist|executive|director|lead|head|intern|consultant|coordinator|officer|nurse|scientist|strategist|apm)\b/i;
/** Words a title does not have: they ask for something. */
const ASKING = /\b(?:years?|yrs?|experience|preferred|required|must|with|work|write|run|build|lead a|skills?|knowledge|certifi\w+|degree|ability|you|to)\b/i;
const PROSE = /^(?:we|we're|we are|our|at [A-Z]|join|this role|the role|this is|you will (?:join|support|be part)|you'll (?:join|be part)|as an? |founded|headquartered)\b/i;
const WANTS = /\b(?:look(?:ing)? for|years?|yrs?|experience (?:in|with)|must|required|skills in|knowledge of)\b/i;

/** "We are looking for a product manager to join our team": who they hire, not what they ask for. */
const HIRING = /\b(?:looking for|seeking|hiring|searching for|in search of|need|want)\s+(?:an?|our|the|\d+)\b/i;
const ASKS_MORE = /\b(?:with|who|whose|years?|yrs?|experienced? (?:in|with)|must|skills?|able to|knowledge|has|have)\b/i;
/** Two sentences on one line. "B. Tech" and "Sr. Product Manager" stay whole. */
const SENTENCES = /(?<=[A-Za-z0-9)+/%]{2}[.;!])(?<!\b(?:Sr|Jr|Dr|Mr|Ms|Mrs|St|No|Pvt|Ltd|Inc|Co|vs|etc|Tech|Sc|Com)\.)\s+(?=[A-Z])/;

const SKILL = /\b(?:sql|excel|python|figma|notion|miro|jira|tableau|power bi|agile|scrum|analytics|research)\b/i;
const PLACE = /^(?:[A-Z][\w ]+, )?(?:India|USA|Remote|Hybrid|Bengaluru|Bangalore|New Delhi|Delhi(?: NCR)?|Gurugram|Gurgaon|Noida|Mumbai|Pune|Hyderabad|Chennai)(?:, India)?(?: \((?:hybrid|remote|on-?site)\))?$|\b(?:Pvt\.? Ltd|Private Limited|Ltd|LLP|Inc|Corp)\b\.?/i;
const NAME = /^[A-Z][\w.&-]*(?: [A-Z][\w.&-]*){0,2}$/;

/** The lines of a post that ask for something, in order. Short ones count too: "Run A/B tests", "MBA preferred", "SQL". */
export function requirements(text: string): string[] {
  const lines = text.replace(/\s+[•▪●]\s+/g, "\n• ").split(/\r?\n/)
    .flatMap((line) => line.split(SENTENCES).map((part, i) => ({ part, bullet: BULLET.test(line), more: i > 0 })));
  const out: string[] = [];
  let company = false, first = true, title = false; // title: the line before was the job title
  for (const { part, bullet, more } of lines) {
    const l = part.replace(BULLET, "").replace(/^[#*_\s]+|[*_\s]+$/g, "").trim();
    if (!/[a-z]{2}/i.test(l)) continue;
    const opening = first, afterTitle = title; first = false; title = false;
    const head = plain(l.replace(/:$/, ""));
    if (!bullet || /:$/.test(l)) {
      if (COMPANY.test(head) && head !== "about you") { company = true; continue; }
      if (ASKS.test(head) || /:$/.test(l)) { company = false; continue; }
    }
    if (company || LABEL.test(l) || (!bullet && NOISE.test(l))) continue;
    if (HIRING.test(l) && ROLE.test(l) && !ASKS_MORE.test(l)) continue;
    if (!bullet && ROLE.test(l) && l.split(/\s+/).length <= 9 && !ASKING.test(l)) { title = true; continue; }
    if (!bullet && opening && ROLE.test(l) && l.split(/\s+/).length <= 9 && !/\d/.test(l)) { title = true; continue; }
    if (!bullet && (PLACE.test(l) || (afterTitle && NAME.test(l) && !SKILL.test(l)))) continue; // the company and the city
    if ((!bullet || more) && PROSE.test(l) && !WANTS.test(l)) continue;
    if (!bullet && / · /.test(l) && !SKILL.test(l)) continue; // "Company · City (Hybrid)"
    const asks = l.replace(/^(?:nice to have|good to have|must have|preferred|bonus|requirements?|qualifications?|responsibilities)\s*[:–-]\s*/i, "");
    if (asks.length > 2 && !out.includes(asks)) out.push(asks);
  }
  return out.slice(0, 60);
}
