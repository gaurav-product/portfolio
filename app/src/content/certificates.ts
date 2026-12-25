/** Certificates, from certificates.json only (checked 25 Dec 2026: each link opened from the owner's LinkedIn).
 *  `name` is the title on the certificate page, not the LinkedIn heading. These are course completions:
 *  never "certified" or "professional certification". Certificates marked "Hide" in the file stay off the site until the owner sends proof
 *  (the Build with Codex certificate is one of them: ProofFlow names the challenge, not a certificate). */
import { PROGRAMME } from "./roles";

export type CertTopic = "AI and agents" | "Data" | "Product";
export interface Cert {
  id: string; name: string; issuer: string; date: string; topic: CertTopic;
  /** where "Open certificate" goes: the issuer's page, or the certificate picture */
  url: string;
  /** the LinkedIn heading, kept only to find old references */
  linkedin?: string;
  kind?: string; period?: string; credentialId?: string; note?: string; badge?: string;
}

export const PROGRAMME_PICTURE = "/certificates/future-ready-product-management-applied-ai.webp";

export const CERTIFICATES: Cert[] = [
  { id: "programme", name: PROGRAMME, issuer: "iHUB DivyaSampark, IIT Roorkee", date: "23 Aug 2026", topic: "Product", url: PROGRAMME_PICTURE,
    kind: "Instructor-led online certificate course", period: "23 Dec 2025 – 23 Aug 2026", credentialId: "MSTIH-FRPM2611050",
    note: "Taught with Masai School. One certificate course, not an IIT degree." },
  { id: "agent-skills", name: "Introduction to agent skills", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Claude Agent Development", url: "https://verify.skilljar.com/c/jm89skzwb7vu" },
  { id: "mcp", name: "Introduction to Model Context Protocol", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Model Context Protocol (MCP)", url: "https://verify.skilljar.com/c/mb6trwzc2692" },
  { id: "platform-101", name: "Claude Platform 101", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Claude Developer Platform", url: "https://verify.skilljar.com/c/n7c9dg62wpsg" },
  { id: "bedrock", name: "Claude with Amazon Bedrock", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Claude on Cloud Platforms", url: "https://verify.skilljar.com/c/4wa9jqy4xy4d" },
  { id: "claude-code-101", name: "Claude Code 101", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Claude Code Learning Path", url: "https://verify.skilljar.com/c/2mozf6xt3h2i" },
  { id: "ai-fluency", name: "AI Fluency: Framework & Foundations", issuer: "Anthropic", date: "9 Jul 2026", topic: "AI and agents", linkedin: "AI Fluency", url: "https://verify.skilljar.com/c/54w4ou4ii7rv" },
  { id: "claude-101", name: "Claude 101", issuer: "Anthropic", date: "Jul 2026", topic: "AI and agents", linkedin: "Claude Fundamentals", url: "https://verify.skilljar.com/c/hpctvnifv3ey" },
  { id: "qc-foundations", name: "AI Upskilling Certificate: Technical Foundations", issuer: "Qualcomm", date: "11 Aug 2026", topic: "AI and agents", url: "https://www.credly.com/badges/087f1b9d-be4d-4af7-9383-2ec87e822908", badge: "/brand/issuers/qualcomm-ai-upskilling-technical-foundations.webp" },
  { id: "qc-hands-on", name: "AI Upskilling Certificate: Hands-On Development from Model to App", issuer: "Qualcomm", date: "Aug 2026", topic: "AI and agents", url: "https://www.credly.com/badges/5873f37d-1000-46e8-b995-19a9f4a82dea" },
  { id: "hp-data", name: "Data Science & Analytics", issuer: "HP LIFE", date: "29 Jun 2026", topic: "Data", url: "https://www.life-global.org/certificate/bc6904d9-cf08-4d58-be8f-5f03e40f410c" },
  { id: "hp-agile", name: "Agile Project Management", issuer: "HP LIFE", date: "22 May 2026", topic: "Product", linkedin: "Agile Project Management Certifications", url: "https://www.life-global.org/certificate/27e8b00b-9399-4b71-8af6-2d3193a65773" },
  { id: "hp-critical", name: "Critical Thinking in the AI Era", issuer: "HP LIFE", date: "22 May 2026", topic: "AI and agents", url: "https://www.life-global.org/certificate/1b5e4e95-df81-4fe3-b659-8fca5eee1269" },
  { id: "hp-ai-business", name: "AI for Business Professionals", issuer: "HP LIFE", date: "22 May 2026", topic: "AI and agents", url: "https://www.life-global.org/certificate/5667e19a-281a-4380-9886-6acfa214b0eb" },
  { id: "gfg-pm", name: "Breaking into Product Management", issuer: "GeeksforGeeks", date: "23 Jun 2026", topic: "Product", url: "https://www.geeksforgeeks.org/certificate/a81fa70514ee37963453297211f7b20a" },
];

/** Shown first, in this order (proof pack, section 5); the rest open with "See all". */
export const TOP_SEVEN = ["programme", "agent-skills", "mcp", "platform-101", "ai-fluency", "qc-hands-on", "gfg-pm"];
export const CERT_TOPICS: CertTopic[] = ["AI and agents", "Data", "Product"];
export const topSeven = TOP_SEVEN.map((id) => CERTIFICATES.find((c) => c.id === id)!);
export const certCount = CERTIFICATES.length;
export const certIssuers = [...new Set(CERTIFICATES.map((c) => c.issuer))];
export const certProofId = (c: Cert) => `cert:${c.id}`;
