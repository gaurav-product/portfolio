/** Ten invented job posts, written the way real ones are. For each: every line that is a requirement, in order, with the
 *  group it belongs in, decided by hand from the facts on this site. Anything not listed (title, company, benefits) is not a requirement. */
import type { Match } from "~/lib/fit";
type Level = Match["level"];
export interface Post { role: string; text: string; expect: [starts: string, level: Level, note?: RegExp][] }

export const POSTS: Post[] = [
  { role: "Product manager", text: `Senior Product Manager, Payments
Example Fintech Pvt Ltd · Bengaluru (Hybrid)

About us
We are a fast-growing payments company used by thousands of merchants.

What you'll do
• Own the product roadmap for merchant onboarding
• Write clear PRDs and user stories
• Work closely with engineering, design and business teams
• Define success metrics and track them after launch
• Manage stakeholders across the company

Requirements
• 5+ years of experience as a product manager
• Strong SQL skills
• MBA preferred

Benefits
• Health insurance for you and your family
• Flexible working hours`,
    expect: [["Own the product roadmap", "work"], ["Write clear PRDs", "work"], ["Work closely with engineering", "work"], ["Define success metrics", "work"], ["Manage stakeholders", "none"],
      ["5+ years", "part", /hasn't held a product manager title.*asks for 5/i], ["Strong SQL", "cv"], ["MBA preferred", "none", /MCA/]] },

  { role: "APM", text: `Associate Product Manager (APM)
Location: Gurugram

Responsibilities:
- Talk to users and turn what you learn into features
- Help write product requirement documents
- Prioritise the backlog using RICE or similar
- Run A/B tests
- Analyse competitors
Qualifications:
- 0-2 years of experience in product, research or analytics
- Bachelor's degree in any field
- Familiarity with Figma
- Agile/Scrum experience is a plus`,
    expect: [["Talk to users", "work"], ["Help write", "work"], ["Prioritise", "work"], ["Run A/B tests", "work"], ["Analyse competitors", "work"], ["0-2 years", "work", /3\+ years across research and product, internship included/],
      ["Bachelor's degree", "work", /B\.Sc\./], ["Familiarity with Figma", "work"], ["Agile/Scrum", "none"]] },

  { role: "Product analyst", text: `Product Analyst
Key responsibilities
1. Analyse user behaviour and product funnels
2. Build dashboards in Tableau or Power BI
3. Design and measure A/B experiments
4. Share weekly insights with product teams
5. Run cohort and retention analysis
Must have
1. 3+ years of experience in analytics or research
2. Advanced SQL and Excel
3. Python for data analysis
4. Knowledge of statistics`,
    expect: [["Analyse user behaviour", "work"], ["Build dashboards", "none"], ["Design and measure", "work"], ["Share weekly", "work"], ["Run cohort", "none"],
      ["3+ years", "work", /3\+ years across research and product, internship included/], ["Advanced SQL", "cv", /Excel/], ["Python", "cv"], ["Knowledge of statistics", "none"]] },

  { role: "Product associate", text: `We're hiring: Product Associate

Role overview
You will support the product team on a learning app.

What you will do
* Conduct user interviews and usability tests
* Document product decisions
* Create prototypes in Figma
* Coordinate releases with engineering
What we're looking for
* 1-3 years of relevant experience
* Excellent written and verbal communication
* Comfortable with Notion and Miro
* Fluent in English and Hindi
* Can join immediately`,
    expect: [["Conduct user interviews", "work"], ["Document product decisions", "work"], ["Create prototypes", "work"], ["Coordinate releases", "none"], ["1-3 years", "work", /3\+ years across research and product/],
      ["Excellent written", "work"], ["Comfortable with Notion", "cv"], ["Fluent in English", "work"], ["Can join immediately", "work"]] },

  { role: "Product owner", text: `Job title: Product Owner
Department: Digital
Responsibilities
- Own and groom the product backlog
- Write acceptance criteria for each story
- Lead sprint planning and retrospectives
- Define the MVP and manage scope
Requirements
- 4+ years as a Product Owner in an Agile team
- CSPO certification
- Hands-on with Jira and Confluence
- Experience in insurance or banking`,
    expect: [["Own and groom", "none"], ["Write acceptance criteria", "work"], ["Lead sprint planning", "none"], ["Define the MVP", "work"], ["4+ years", "part", /hasn't held a product owner title.*asks for 4/i], ["CSPO", "none"],
      ["Hands-on with Jira", "none"], ["Experience in insurance", "none"]] },

  { role: "Growth", text: `Growth Product Manager
The role
- Improve activation and onboarding
- Plan and run growth experiments
- Optimise conversion across the funnel
- Own paid acquisition on Google and Meta ads
- Set up lifecycle emails and push notifications
You have
- 2+ years in growth or product
- Data-driven mindset
- Experience with Mixpanel or Amplitude
- SEO knowledge`,
    expect: [["Improve activation", "work"], ["Plan and run growth", "work"], ["Optimise conversion", "work"], ["Own paid acquisition", "none"], ["Set up lifecycle", "none"], ["2+ years", "work", /across research and product/], ["Data-driven", "work"], ["Experience with Mixpanel", "none"], ["SEO", "none"]] },

  { role: "AI product", text: `AI Product Manager - GenAI
What you'll own
- Evaluate LLM outputs for quality and safety
- Write prompts and system instructions
- Define guardrails for AI features
- Work with ML engineers on RAG pipelines
- Build and ship AI agents to production
What you bring
- 3+ years of product management experience
- Experience testing AI products
- Understanding of hallucinations and how to reduce them
- Experience training machine learning models`,
    expect: [["Evaluate LLM outputs", "work"], ["Write prompts", "work"], ["Define guardrails", "work"], ["Work with ML engineers", "work"], ["Build and ship AI agents", "none", /learning agentic AI/],
      ["3+ years", "part", /hasn't held a product manager title/i], ["Experience testing AI", "work"], ["Understanding of hallucinations", "work"], ["Experience training", "none"]] },

  { role: "UX research", text: `UX Researcher
About the role
We need a curious researcher to join our design team.
Responsibilities
- Plan and run moderated usability tests
- Conduct in-depth user interviews
- Create personas and journey maps
- Synthesise qualitative research into recommendations
- Run large-scale surveys
Requirements
- 3+ years in UX research
- Master's degree in HCI or Psychology
- Diary studies`,
    expect: [["Plan and run moderated", "work", /course work/], ["Conduct in-depth", "work"], ["Create personas", "work"], ["Synthesise", "work"], ["Run large-scale surveys", "none"], ["3+ years", "part", /3\+ years across research and product/],
      ["Master's degree", "part", /subject/], ["Diary studies", "none"]] },

  { role: "Health tech", text: `Product Manager – Digital Health
Responsibilities
- Build products for patients and caregivers
- Map the care journey after hospital discharge
- Work with doctors on clinical safety boundaries
- Protect health data and user consent
Requirements
- Experience in healthcare or wellness
- 2 years of experience in healthtech
- Knowledge of HIPAA and DPDP
- Willing to relocate to Bengaluru`,
    expect: [["Build products for patients", "work"], ["Map the care journey", "work"], ["Work with doctors", "part", /doesn't name doctors/], ["Protect health data", "work"], ["Experience in healthcare", "work"], ["2 years", "part", /3\+ years across research and product/],
      ["Knowledge of HIPAA", "none"], ["Willing to relocate", "work"]] },

  { role: "Doesn't fit (backend engineer)", text: `Senior Backend Engineer
Responsibilities
- Design and maintain REST APIs in Java and Spring Boot
- Run services on AWS and Kubernetes
- Improve database performance and query latency
- Be on call for production incidents
- Mentor junior engineers
Requirements
- 6+ years of backend engineering experience
- B.Tech in Computer Science
- Deep knowledge of distributed systems
- Experience with Kafka`,
    expect: [["Design and maintain", "none"], ["Run services", "none"], ["Improve database", "none"], ["Be on call", "none", /^$/], ["Mentor", "none"], ["6+ years", "none"], ["B.Tech", "none", /MCA/], ["Deep knowledge", "none"], ["Experience with Kafka", "none"]] },
];
