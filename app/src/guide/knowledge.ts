/**
 * The knowledge pack for the optional server-side AI brain (guide-api/). It is
 * built ONLY from the portfolio's content modules — the same verified facts the
 * site shows — so a language model behind the endpoint is grounded in exactly
 * what the portfolio says and nothing more. Regenerate with:
 *   node scripts/build-guide-knowledge.mjs
 */
import { profile, recruiterFacts } from "~/content/profile";
import { projects } from "~/content/projects";
import { experience, education, certifications, tools, learningByBuilding } from "~/content/experience";
import { newsletter } from "~/content/newsletter";
import { ventures, VENTURES_NOTE, MODEL_NOTE } from "~/content/ventures";
import { kb, NO_EVIDENCE_TERMS } from "~/content/kb";
import { blocksToText } from "./brain/local";
import * as patterns from "./brain/patterns";
import { HINGLISH } from "./lang";

export function buildKnowledgePack(): string {
  const out: string[] = [];
  out.push(`# ${profile.name} — ${profile.brand}`, profile.headline, profile.summary,
    `Location: ${profile.location}. ${profile.availability}.`,
    `Target roles: ${profile.roles.join(", ")}.`,
    `Contact: email ${profile.contact.email}; LinkedIn ${profile.contact.linkedin}; GitHub ${profile.contact.github}. Contact page: /contact. CV: /cv.`);

  out.push("", "## Employment");
  for (const r of experience) {
    out.push(`- ${r.role}${r.focus ? ` (${r.focus})` : ""}, ${r.employer} (${r.location}), ${r.period}${r.type ? `, ${r.type}` : ""}. ${r.scope}`);
    r.work.forEach((w) => out.push(`  - ${w}`));
    r.outcomes.forEach((o) => out.push(`  - Outcome: ${o.value} — ${o.label}`));
  }

  out.push(`- ${learningByBuilding.title}, ${learningByBuilding.period}: ${learningByBuilding.label}. ${learningByBuilding.summary}`,
    "Experience adds up to 3+ years across research and product, internship included. Never call it 3+ years of product management. Associate Product Manager is a role he is applying for, not one he held.");

  out.push("", "## Projects (status is exactly as stated; do not upgrade it)");
  for (const p of projects) {
    out.push(`- ${p.name} — ${p.subtitle}. Page: /projects/${p.slug}. ${p.kindLabel}. Role: ${p.role}. Period: ${p.period}. Status: ${p.status}.`, `  ${p.oneLine}`);
    p.highlights.forEach((h) => out.push(`  - ${h.text} [evidence: ${h.status}]`));
    (p.limits ?? []).forEach((l) => out.push(`  - Limit: ${l}`));
  }

  out.push("", "## Education");
  education.forEach((e) => out.push(`- ${e.what}, ${e.org}, ${e.period}${"note" in e ? ` — ${e.note}` : ""}`));
  out.push("", "## Certifications");
  certifications.forEach((c) => out.push(`- ${c.issuer}: ${c.items.join("; ")}`));
  out.push("", "## Tools and methods");
  Object.entries(tools).forEach(([k, v]) => out.push(`- ${k}: ${v.join(", ")}`));
  out.push("", "## Newsletter", `${newsletter.name}: ${newsletter.cadence} on ${newsletter.platform} — ${newsletter.tagline}. ${newsletter.subscribers} subscribers, ${newsletter.snapshot.editions} editions, +${newsletter.snapshot.newLast7Days} subscribers in the 7 days before ${newsletter.snapshot.asOf} (${newsletter.snapshot.verification.toLowerCase()} snapshot from his LinkedIn newsletter page; not live data).`);

  out.push(`Latest edition: "${newsletter.snapshot.latest.title}", published ${newsletter.snapshot.latest.date}: ${newsletter.snapshot.latest.url}`);
  out.push(`Three editions to start with: ${newsletter.startHere.map((e) => `"${e.title}" (${e.about.replace(/\.$/, "")})`).join("; ")}.`);
  out.push("", `## Recruiter answers (confirmed by ${profile.name}, 25 Dec 2026)`,
    `- Joining: ${recruiterFacts.join}.`,
    `- Based in ${recruiterFacts.base}. ${recruiterFacts.relocation}. ${recruiterFacts.remote}. No other city has been named: for any other city, ask him by email.`,
    `- Languages: ${recruiterFacts.languages.join(" and ")}.`,
    `- Salary, expected pay and phone number are not shared here. Email ${profile.contact.email}.`,
    "- LYBL is short for Live Your Best Life (USA), his employer from Sep 2022 to Jul 2024.");
  const challenges = projects.filter((p) => p.group === "challenges");
  out.push("", "## Competitions and challenges (he took part; no win is recorded for any of them)",
    ...challenges.map((p) => `- ${p.name}: ${p.workLine ?? p.status}. Page: /projects/${p.slug}.`));

  out.push("", "## Emerging Ventures (concepts in development — never describe them as built, launched or validated)", VENTURES_NOTE);
  for (const v of ventures) {
    out.push(`- ${v.name} (${v.category}) — ${v.status}. Vision: “${v.vision}”. Page: /ventures/${v.slug}; 3D world: /ventures/${v.slug}/world.`, `  Problem: ${v.problem.join(" ")}`, `  Proposed solution: ${v.solution}`,
      `  Proposed features: ${v.features.map((f) => f.name).join("; ")}`, `  Business model (${MODEL_NOTE}): ${v.model.join("; ")}`);
    if (v.example) out.push(`  ${v.example.label}: ${v.example.rows.map(([k, val]) => `${k} ${val}`).join("; ")}`);
    v.trust?.forEach((t) => out.push(`  Trust/legal: ${t}`));
  }

  out.push("", "## Verified Q&A");
  for (const e of kb) out.push(`Q: ${e.q}`, `A: ${blocksToText(e.answer)}`, `Links: ${e.links.map((l) => `${l.label} (${l.to})`).join("; ")}`, "");

  out.push("## Not in the portfolio (always refuse)", NO_EVIDENCE_TERMS.join(", "));
  out.push("", "## Site pages", "/, /about, /experience, /projects, /case-studies (my case studies and company teardowns), /product-thinking, /ai-lab, /skills, /explore, /universe (the Gaurav.OS solar system: one planet per project, and the Earth holding the 90 case studies — /universe?at=earth), /worlds (3D worlds of the 7 projects), /writing/the-teardown (the newsletter: latest edition and three to start with), /writing/the-teardown/3d (newsletter in 3D), /ventures, /recruiter, /contact, /cv");
  return out.join("\n");
}

/** What the server checks besides the pack: the site's refusal patterns and its Hinglish words. */
export function serverChecks() {
  const guards = Object.fromEntries(Object.entries(patterns).map(([k, re]) => [k, { source: re.source, flags: re.flags }]));
  return { guards, hinglish: [...HINGLISH] };
}
