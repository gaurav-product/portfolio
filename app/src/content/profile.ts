/** Identity and positioning. Facts: Healthcare CV (Nov 2026). Positioning
 *  line: owner's brief. No phone number anywhere in public code. */
const contact = {
  email: "gauravkumarsingh773@gmail.com",
  linkedin: "https://www.linkedin.com/in/gaurav-singh-product",
  linkedinLabel: "linkedin.com/in/gaurav-singh-product",
  github: "https://github.com/gaurav-product",
  githubLabel: "github.com/gaurav-product",
  } as const;

/** Gaurav's public accounts, from his master prompt (25 Dec 2026). One list, rendered everywhere (footer, Contact,
 *  About, under the newsletter) and in the page's sameAs data. LinkedIn and GitHub stay first: recruiters use them
 *  most, and email is shown right after them. Links only: no follower counts. */
const social = [
  { id: "linkedin", name: "LinkedIn", handle: "gaurav-singh-product", href: contact.linkedin },
  { id: "github", name: "GitHub", handle: "gaurav-product", href: contact.github },
  { id: "instagram", name: "Instagram", handle: "@gaurav.os", href: "https://www.instagram.com/gaurav.os" },
  { id: "youtube", name: "YouTube", handle: "@gauravos.official", href: "https://www.youtube.com/@gauravos.official" },
  { id: "x", name: "X", handle: "@gaurav_product", href: "https://x.com/gaurav_product" },
  { id: "threads", name: "Threads", handle: "@gaurav.os", href: "https://www.threads.com/@gaurav.os" },
  { id: "facebook", name: "Facebook", handle: "gauravos.official", href: "https://www.facebook.com/gauravos.official" },
] as const;

export const profile = {
  /** Public-facing name (owner's decision, Nov 2026). */
  name: "Gaurav Singh",
  /** Full legal name — used only on the formal CV (/cv and its PDF). */
  legalName: "Gaurav Kumar Singh",
  brand: "Gaurav.OS",
  brandLine: "Product, research and analysis",
  tagline: "I turn research into products you can try.",
  /** One supporting sentence under the hero line. */
  heroSupport: "AI and product · 3+ years in research and product · New Delhi · Available now",
  seoDescription: "I'm Gaurav. I study the problem, test the idea, and build what holds up. Products you can open, in wellness and AI. New Delhi.",
  headline: "Product research · Product analysis · Prototyping · Wellness and AI",
  cvHeadline: "Product research and analysis",
  intro:
    "I build digital products by combining product discovery, user research, analytical thinking, technology and responsible AI.",
  summary:
    "I began in yoga and breathing practice, where I learned to watch what people do, and not only listen to what they say. That led me to user research, and then to product.",
  /** Recruiter Mode's summary: the work, not the story. */
  recruiterSummary:
    "I bring 3+ years across research and product, internship included. At Live Your Best Life I ran 30+ user interviews that fed three feature iterations. At Adhyatm Sadhna Kendra I wrote the PRD for a wellness platform built by a team. Since March 2026 I've been building and testing my own products in public.",
  /** The CV's summary: the same facts, with the full employer name and the product's name. */
  cvSummary:
    "I bring 3+ years across research and product, internship included. At Live Your Best Life (USA) I ran 30+ structured user interviews that fed three feature iterations. At Adhyatm Sadhna Kendra I wrote the PRD for Evamastu, a wellness platform built by a team.",
  location: "New Delhi, India",
  availability: "Available to interview now",
  /** Roles Gaurav is applying for (not roles held). */
  roles: [
    // one list, used everywhere (proof pack, section 3)
    "AI Product Associate", "Associate Product Manager", "Product Analyst", "Product Research", "AI or product internships", // roles applying for
  ],

  capabilityTags: [
    "Product Management", "Product Discovery", "AI Product Development", "Healthcare Technology",
    "User Research", "Product Analytics", "Product Strategy",
  ],
  contact,
  social,
  cvFile: "/media/gaurav-kumar-singh-cv.pdf",
  /** Replaceable portrait. Set src to a new file (and update provenance) to swap
   *  in an original photograph; set src to null to show the brand mark instead. */
  portrait: {
    src: "/photo/gaurav-photo-480.webp" as string | null,
    srcLarge: "/photo/gaurav-photo-960.webp",
    alt: "Photo of Gaurav Singh",
    provenance: "Photo supplied by Gaurav (25 Dec 2026) for the site. Resized only (it was already square); face and body unchanged.",
    width: 480, height: 480,
  },
} as const;

/** One line, the same words on every page that says what I am learning. */
export const LEARNING_NOW = "Learning now: agentic AI and generative AI.";

/** Answers recruiters ask for, confirmed by Gaurav on 25 Dec 2026. Salary and phone are never shown: "Email me". */
export const recruiterFacts = {
  join: "Immediately",
  base: "New Delhi",
  relocation: "Open to relocating, including Bengaluru",
  relocationCity: "Bengaluru",
  remote: "Open to remote work",
  languages: ["Hindi", "English"],
  /** The same facts in Hindi, for Oz's Hindi replies. */
  hi: { base: "नई दिल्ली", relocationCity: "बेंगलुरु", languages: ["हिंदी", "अंग्रेज़ी"] },
} as const;

/** Homepage highlights. Each figure is defined precisely and sourced.
 *  Evamastu team figures are self-reported and never used here. */
export const highlights = [
  {
    value: "3+ years", label: "Across research and product",
    definition: "Sep 2022 – Jul 2024 research at Live Your Best Life (USA), then Nov 2024 – Feb 2026 at Adhyatm Sadhna Kendra, internship included: 39 months. Not 3+ years of product management.",
    source: "owner",
  },
  {
    value: "30+", label: "Structured user interviews",
    definition: "Conducted at Live Your Best Life (USA), 2022–2024. A further 20+ discovery interviews were run for Aaroh.",
    source: "cv",
  },
  {
    value: "160", label: "Public safety-test scenarios",
    definition: "SehatBench v0.1.0: 160 public scenarios in English, Hindi and Hinglish across four packs. Not medically validated.",
    source: "repo-sehatbench",
  },
  {
    value: "90", label: "Published product case studies",
    definition: "Daily case studies, Jul–Sep 2026, in a public repository. Analysis of real companies, not products I launched.",
    source: "repo-corpus",
  },
] as const;
