import { ASK_TITLE, ASK_FOCUS, INTERN_TITLE, ASK_ROLE_ID, INTERN_ROLE_ID, LYBL_ROLE_ID, PROGRAMME, PROGRAMME_ORG } from "./roles";

/** Employment only: exactly three roles, newest first (owner's master prompt,
 *  Dec 2026). Independent builds and academic work live in projects.ts and are
 *  never shown as jobs. Apr 2025 – Feb 2026 + Nov 2024 – Apr 2025 + Sep 2022 –
 *  Jul 2024 = 39 months, so "3+ years across research and product" is correct;
 *  it is never "3+ years of product management". */
export interface Role {
  id: string;
  role: string;
  /** A short line shown under the title. */
  focus?: string;
  employer: string;
  location: string;
  period: string;
  start: string; // YYYY-MM
  end: string;
  /** Shown only where the source states it. */
  type?: "Full-time" | "Internship" | "Remote role";
  scope: string;
  work: string[];
  outcomes: { value: string; label: string }[];
  tools: string[];
  related: string[]; // project slugs
  sources: string[];
}

export const experience: Role[] = [
  {
    id: ASK_ROLE_ID,
    role: ASK_TITLE,
    focus: ASK_FOCUS,
    employer: "Adhyatm Sadhna Kendra",
    location: "New Delhi",
    period: "Apr 2025 – Feb 2026",
    start: "2025-04", end: "2026-02",
    scope: "Product, research and analysis for Evamastu, a digital wellness platform built by a team.",
    work: [
      "Wrote the PRD for Evamastu, a digital wellness platform built by a team.",
      "Turned research into features, assessment parts and measurable outcomes.",
      "Designed learning and wellness modules, and gave input on the UI.",
      "Worked on programme structure and documentation.",
      "Worked on research methods and evidence.",
    ],
    outcomes: [],
    tools: ["PRD writing", "Research synthesis", "Assessment design", "Module design", "Documentation"],
    related: ["evamastu"],
    sources: ["owner"],
  },
  {
    id: INTERN_ROLE_ID,
    role: INTERN_TITLE,
    employer: "Adhyatm Sadhna Kendra",
    location: "New Delhi",
    period: "Nov 2024 – Apr 2025",
    start: "2024-11", end: "2025-04",
    type: "Internship",
    scope: "Internship at Adhyatm Sadhna Kendra.",
    // INTERN_WORK is blank in the owner's inputs: title and dates only, no bullet points.
    work: [],
    outcomes: [],
    tools: [],
    related: ["evamastu"],
    sources: ["owner"],
  },
  {
    id: LYBL_ROLE_ID,
    role: "Research Expert",
    employer: "Live Your Best Life (USA)",
    location: "Remote",
    period: "Sep 2022 – Jul 2024",
    start: "2022-09", end: "2024-07",
    type: "Remote role",
    scope: "Product research for a US wellness company.",
    work: [
      "Led multiple product research projects end to end and developed research-backed wellness modules.",
      "Conducted 30+ structured user interviews; synthesised behavioural patterns and onboarding drop-offs into recommendations adopted across 3 major feature iterations.",
      "Ran competitive analysis and A/B tests on feature and content variants; tracked engagement for 500+ users and delivered weekly insight reports that shaped sprint prioritisation.",
    ],
    outcomes: [
      { value: "30+", label: "structured user interviews" },
      { value: "500+", label: "users' engagement tracked" },
      { value: "3", label: "feature iterations adopted the findings" },
    ],
    tools: ["User interviews", "Synthesis", "Competitive analysis", "A/B testing", "Engagement analytics"],
    related: [],
    sources: ["cv"],
  },
];

/** After February 2026: independent work, not a job. */
export const learningByBuilding = {
  title: "Learning product by building",
  period: "Mar 2026 – present",
  label: "Independent work, not a job",
  summary: "Building and testing my own products in public: Aaroh, SehatBench, CareConnect and take-home assignments, plus this site.",
} as const;

export const education = [
  { id: "programme", what: PROGRAMME, org: PROGRAMME_ORG, period: "Dec 2025 – Aug 2026", kind: "Program", note: "One certificate programme, not an IIT degree." },
  { id: "mca", what: "MCA", org: "Maharaja Agrasen Himalayan Garhwal University", period: "2022 – 2024", kind: "Degree" },
  { id: "msc", what: "M.Sc.", org: "S-VYASA University, Bengaluru", period: "2020 – 2022", kind: "Degree" },
  { id: "bsc", what: "B.Sc.", org: "University of Patanjali, Haridwar", period: "2017 – 2020", kind: "Degree" },
] as const;

/** Certifications and learning (owner-supplied, Nov 2026). Issuer, title and issue date.
 *  url: the public certificate page, opened from the owner's LinkedIn on 25 Dec 2026 (certificates.json).
 *  Items without a url have no proof yet; proof.ts labels them.
 *  The generic "Qualcomm AI Upskilling" entry is now listed as its two certificates. */
/** badge: the issuer's own badge image for that certificate, supplied by Gaurav (shown beside it) */
export interface Certification { title: string; date?: string; url?: string; badge?: string }
export interface CertificationGroup { issuer: string; logo?: string; items: Certification[] }
export const certificationGroups: CertificationGroup[] = [
  { issuer: "Qualcomm", logo: "/brand/issuers/qualcomm.svg", items: [
    { title: "AI Upskilling Certificate: Technical Foundations", date: "Aug 2026", url: "https://www.credly.com/badges/087f1b9d-be4d-4af7-9383-2ec87e822908", badge: "/brand/issuers/qualcomm-ai-upskilling-technical-foundations.webp" },
    { title: "AI Upskilling Certificate: Hands-On Development from Model to App", date: "Aug 2026", url: "https://www.credly.com/badges/5873f37d-1000-46e8-b995-19a9f4a82dea" },
  ] },
  { issuer: "Anthropic", logo: "/brand/issuers/anthropic.svg", items: [
    { title: "Claude on Cloud Platforms", date: "Jul 2026", url: "https://verify.skilljar.com/c/4wa9jqy4xy4d" },
    { title: "AI Fluency", date: "Jul 2026", url: "https://verify.skilljar.com/c/54w4ou4ii7rv" },
    { title: "Claude Agent Development", date: "Jul 2026", url: "https://verify.skilljar.com/c/jm89skzwb7vu" },
    { title: "Model Context Protocol (MCP)", date: "Jul 2026", url: "https://verify.skilljar.com/c/mb6trwzc2692" },
    { title: "Claude Developer Platform", date: "Jul 2026", url: "https://verify.skilljar.com/c/n7c9dg62wpsg" },
    { title: "Claude Code Learning Path", date: "Jul 2026", url: "https://verify.skilljar.com/c/2mozf6xt3h2i" },
    { title: "Claude Fundamentals", date: "Jul 2026", url: "https://verify.skilljar.com/c/hpctvnifv3ey" },
  ] },
  { issuer: "HP LIFE", logo: "/brand/issuers/hp.svg", items: [
    { title: "Data Science & Analytics", date: "Jun 2026", url: "https://www.life-global.org/certificate/bc6904d9-cf08-4d58-be8f-5f03e40f410c" },
    { title: "Agile Project Management Certifications", date: "May 2026", url: "https://www.life-global.org/certificate/27e8b00b-9399-4b71-8af6-2d3193a65773" },
    { title: "Critical Thinking in the AI Era", date: "May 2026", url: "https://www.life-global.org/certificate/1b5e4e95-df81-4fe3-b659-8fca5eee1269" },
    { title: "AI for Business Professionals", date: "May 2026", url: "https://www.life-global.org/certificate/5667e19a-281a-4380-9886-6acfa214b0eb" },
  ] },
  { issuer: "GeeksforGeeks", logo: "/brand/issuers/geeksforgeeks.svg", items: [
    { title: "Breaking into Product Management", date: "Jun 2026", url: "https://www.geeksforgeeks.org/certificate/a81fa70514ee37963453297211f7b20a" },
  ] },
  { issuer: "Product and AI", items: [
    { title: "AI in Product Management and Product Strategy (Product School)" },
    { title: "Product Analytics (Pendo)" },
    { title: "Generative AI Mastermind" },
  ] },
];
/** Flat view used by the CV, Recruiter Mode, search and Oz (titles only). */
export const certifications = certificationGroups.map((g) => ({ issuer: g.issuer, items: g.items.map((i) => i.title) }));
/** The four shown first on About and on the CV; the rest fold under "All certificates". */
export const TOP_CERTS: string[] = ["Claude Developer Platform", "AI in Product Management and Product Strategy (Product School)", "Product Analytics (Pendo)", "Breaking into Product Management"];
export const topCertificates = TOP_CERTS.map((title) => { const g = certificationGroups.find((x) => x.items.some((i) => i.title === title))!; return { ...g.items.find((i) => i.title === title)!, issuer: g.issuer }; });
export const certificationCount = certificationGroups.reduce((n, g) => n + g.items.length, 0);

import { newsletter } from "./newsletter";
export { newsletter };

export const writing = [
  { title: "90 daily product case studies", detail: "Jul – Sep 2026 · public repository", href: "/case-studies", status: "VERIFIED" },
  // derived from the dated snapshot, so updating `newsletter` updates this line too
  { title: newsletter.name, detail: `${newsletter.cadence} ${newsletter.platform} newsletter · ${newsletter.snapshot.subscribers} subscribers, ${newsletter.snapshot.editions} editions (self-reported, ${newsletter.snapshot.asOf})`, href: newsletter.url ?? newsletter.page, status: "SELF-REPORTED" },
] as const;

/** Only skills with evidence on this site (owner's brief: no sprint planning,
 *  backlog grooming, Agile or Jira without proof). SQL is listed with no level. */
export const tools = {
  "Product": ["Requirements gathering", "PRD writing", "Roadmapping", "MVP definition", "RICE", "MoSCoW"],
  "Research and analytics": ["User & stakeholder interviews", "Research synthesis", "Competitive analysis", "Funnel analysis", "A/B test design", "KPIs & North Star metrics", "SQL"],
  "Health product safety": ["Evidence-level labelling", "Crisis routing", "Non-diagnostic guardrails", "Consent-based practitioner onboarding", "Claim registers", "Safety test suites"],
  Tools: ["Notion", "Miro", "Figma", "GitHub", "Python", "React", "TypeScript", "SQLite", "Claude API", "MCP", "Cursor", "Lovable"],
} as const;
