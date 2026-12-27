import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { projects } from "~/content/projects";
import { capabilities, capabilityById } from "~/content/capabilities";
import { experience, education } from "~/content/experience";
import { profile, highlights } from "~/content/profile";
import { SOURCES } from "~/content/sources";
import { kb } from "~/content/kb";
import { districts } from "~/content/districts";
import { staticPaths, NAV, TOOLS } from "~/content/routes-manifest";
import { legacy } from "~/content/data";
import { corpus } from "~/content/corpus";

const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(ROOT, "src");
const allSource = () => {
  const out: string[] = [];
  (function walk(d: string) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : out.push(fs.readFileSync(p, "utf8")); } })(SRC);
  return out.join("\n");
};
const paths = new Set(staticPaths());
const routeOf = (to: string) => to.split(/[?#]/)[0].replace(/\/$/, "") || "/";

import { OLD_ROLE_REDIRECTS } from "../../src/content/roles";

describe("factual guardrails", () => {
  const src = allSource();
  it("never names the removed MCA institution", () => expect(src).not.toMatch(/Chaudhary Charan Singh|CCSU/i));
  it("states the MCA from the owner's facts (Dec 2026)", () => expect(education.find((e) => e.id === "mca")?.org).toBe("Maharaja Agrasen Himalayan Garhwal University"));
  it("contains no phone number anywhere in public source", () => { expect(src).not.toMatch(/\+91[\s\d]{6,}/); expect(src).not.toMatch(/81275/); });
  it("never calls GharGyaan shipped or deployed", () => {
    const g = projects.find((p) => p.slug === "ghargyaan")!;
    expect(g.status).toBe("PROTOTYPE · DEMO MODE");
    expect(JSON.stringify(g)).toMatch(/not deployed/i);
    expect(JSON.stringify(g)).toMatch(/4 safety misses|four held-out misses|four safety misses/i);
  });
  it("labels PhonePe as academic case data with an unrun A/B test", () => {
    const p = projects.find((x) => x.slug === "phonepe-smart-spend-coach")!;
    expect(p.kind).toBe("academic");
    expect(p.highlights.some((h) => h.status === "CASE DATA")).toBe(true);
    expect(p.highlights.some((h) => h.status === "DESIGNED, NOT RUN")).toBe(true);
  });
  it("describes Aaroh as a pre-launch prototype with no live users", () => {
    const a = projects.find((x) => x.slug === "aaroh")!;
    expect(a.status).toBe("PRE-LAUNCH · PROTOTYPE");
    expect(a.role).toBe("Founder and product lead");
    expect(JSON.stringify(a)).not.toMatch(/FastAPI/);
  });
  it("keeps employment separate from projects", () => {
    expect(experience.map((r) => r.employer)).toEqual(["Adhyatm Sadhna Kendra", "Adhyatm Sadhna Kendra", "Live Your Best Life (USA)"]);
    expect(projects.filter((p) => p.kind === "professional").map((p) => p.slug)).toEqual(["evamastu"]);
  });
  it("every highlight has a defined source", () => highlights.forEach((h) => expect(SOURCES[h.source]).toBeTruthy()));
  it("public email is the only contact detail besides profiles", () => expect(Object.keys(profile.contact).sort()).toEqual(["email", "github", "githubLabel", "linkedin", "linkedinLabel"]));
});

describe("referential integrity", () => {
  it("every project skill exists in the capability library", () => projects.forEach((p) => p.skills.forEach((s) => expect(capabilityById(s), `${p.slug} → ${s}`).toBeTruthy())));
  it("every cited source exists", () => projects.forEach((p) => { p.highlights.forEach((h) => h.sources.forEach((s) => expect(SOURCES[s], s).toBeTruthy())); p.sections.forEach((x) => x.sources?.forEach((s) => expect(SOURCES[s], s).toBeTruthy())); }));
  it("capability evidence points at real projects, roles or corpus stages", () => {
    const stageIds = new Set([...corpus.stages.map((s) => s.id), ...corpus.capabilities.map((s) => s.id)]);
    capabilities.forEach((c) => c.evidence.forEach((e) => {
      const [k, id] = e.ref.split(":");
      if (k === "project") expect(projects.some((p) => p.slug === id), e.ref).toBe(true);
      else if (k === "role") expect(experience.some((r) => r.id === id), e.ref).toBe(true);
      else expect(stageIds.has(id), e.ref).toBe(true);
    }));
  });
  it("capability status is derived from evidence, never asserted", () => capabilities.forEach((c) => {
    const work = c.evidence.some((e) => /^(project|role):/.test(e.ref));
    expect(c.status).toBe(work ? "Demonstrated in work" : c.evidence.length ? "Applied in case studies" : "Not yet evidenced");
  }));
  it("capability ids are unique", () => expect(new Set(capabilities.map((c) => c.id)).size).toBe(capabilities.length));
  it("nav, KB links and district destinations resolve to prerendered routes", () => {
    NAV.forEach((n) => expect(paths.has(n.to), n.to).toBe(true));
    kb.forEach((e) => e.links.forEach((l) => expect(paths.has(routeOf(l.to)), l.to).toBe(true)));
    districts.forEach((d) => d.destinations.forEach((x) => expect(paths.has(routeOf(x.to)), x.to).toBe(true)));
  });
  it("every project cover and district background exists in the brand library", () => {
    const pub = path.join(ROOT, "../brand/assets");
    [...projects.map((p) => p.cover), ...districts.map((d) => d.background)].forEach((f) => expect(fs.existsSync(path.join(pub, f.replace("/brand/", ""))), f).toBe(true));
  });
  it("corpus counts are internally consistent", () => {
    expect(corpus.studies.length).toBe(corpus.counts.directories);
    expect(corpus.studies.filter((s) => !s.summary).length).toBe(corpus.counts.empty);
    expect(new Set(corpus.studies.map((s) => s.day)).size).toBe(90);
  });
  it("prerenders one route per project, role, skill, tool, study, note, venture, world and old universe address", () => {
    // 30 static pages (/demos added) (STATIC_PAGES, /proof, Playground and the Teardown 3D workshop included; /research, /now and the old ShopLedger address are counted as moved pages)
    expect(paths.size).toBe(30 + ventures.length + worlds.length + ventureWorlds.length + Object.keys(UNIVERSE_REDIRECTS).length + projects.length + experience.length + Object.keys(OLD_ROLE_REDIRECTS).length + capabilities.length + TOOLS.length + corpus.studies.length + legacy.lab_notes.length + districts.length);
  });
});

describe("media and screenshots", () => {
  it("ships one introduction film: the 45-second master, streamable (index first), and no older encodes", () => {
    const p = path.join(ROOT, "public/media/gaurav-os-intro-45s.mp4");
    const head = fs.readFileSync(p).subarray(0, 64).toString("latin1");
    expect(head.slice(4, 8)).toBe("ftyp");
    expect(head.indexOf("moov")).toBeGreaterThan(0); // "faststart": playback can begin before the whole file arrives
    expect(fs.statSync(p).size).toBeLessThan(25 * 1024 * 1024);
    const media = fs.readdirSync(path.join(ROOT, "public/media"));
    expect(media.filter((f) => /^gaurav-os-intro.*[.](mp4|webm|mov)$/.test(f))).toEqual(["gaurav-os-intro-45s.mp4"]);
    for (const old of ["gaurav-os-intro-av1-1080p.mp4", "gaurav-os-intro-h264-720p.mp4", "gaurav-os-intro.mp4", "gaurav-os-poster.webp", "gaurav-os-poster.jpg", "gaurav-os-intro-45s-poster.webp"]) expect(media, old).not.toContain(old);
    // the data step must not copy the legacy site's poster back in (the old static site's docs/media was deleted on 25 Dec 2026)
    expect(fs.readFileSync(path.join(ROOT, "scripts/prepare-data.mjs"), "utf8")).not.toContain("gaurav-os-poster");
  });
  it("the poster is the owner-supplied thumbnail: a real JPEG, 1080 × 1920 (9:16), referenced by both players", () => {
    const b = fs.readFileSync(path.join(ROOT, "public/media/gaurav-os-intro-45s-poster.jpg"));
    expect([b[0], b[1], b[2]]).toEqual([0xff, 0xd8, 0xff]); // JPEG data under a .jpg name
    let i = 2, size: number[] = [];
    while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; } i += 2 + len; }
    expect(size).toEqual([1080, 1920]);
    const film = fs.readFileSync(path.join(ROOT, "src/components/IntroFilm.tsx"), "utf8");
    expect(film).toContain('poster: "/media/gaurav-os-intro-45s-poster.jpg"');
    expect(film).toContain('src: "/media/gaurav-os-intro-45s.mp4"');
    const gate = fs.readFileSync(path.join(ROOT, "src/components/IntroGate.tsx"), "utf8");
    expect(gate).toContain("poster={asset(FILM.poster)}"); expect(gate).toContain("src={asset(FILM.src)}");
  });
  it("the portrait is replaceable and present", () => {
    expect(profile.portrait.src).toBeTruthy();
    expect(fs.existsSync(path.join(ROOT, "public", profile.portrait.src!))).toBe(true);
    expect(profile.portrait.provenance).toMatch(/supplied by Gaurav/); // provenance is always stated
    expect(profile.portrait.width).toBe(profile.portrait.height);
  });
  it("publishes only screenshots approved in the review file", () => {
    const approvals = JSON.parse(fs.readFileSync(path.join(ROOT, "../brand/screenshot-review/approvals.json"), "utf8"));
    const published = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/screenshots.json"), "utf8"));
    expect(Object.keys(approvals)).toHaveLength(37);
    for (const s of published) { expect(approvals[s.id]?.approved, s.id).toBe(true); expect(s.data_note).toBeTruthy(); }
  });
  it("study text never contains the owner's phone number", () => {
    const dir = path.join(SRC, "data/generated/studies");
    for (const f of fs.readdirSync(dir)) expect(fs.readFileSync(path.join(dir, f), "utf8"), f).not.toMatch(/8127\s?5\s?1\s?2340/);
  });
  it("every in-page link in a study points at a heading that exists in that document", () => {
    const dir = path.join(SRC, "data/generated/studies");
    let links = 0, unlinked = 0;
    for (const f of fs.readdirSync(dir)) {
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      for (const html of [j.html, j.assumptions?.html].filter(Boolean) as string[]) {
        const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
        for (const m of html.matchAll(/<a href="#([^"]*)"/g)) { links++; expect(ids.has(m[1]), `${f}: #${m[1]}`).toBe(true); }
        unlinked += (html.match(/class="md-deadlink"/g) || []).length;
      }
    }
    expect(links).toBeGreaterThan(3000); // the tables of contents are really linked, not just stripped
    // at the pinned corpus commit, only 11 source links have no single matching heading (shown as text)
    expect(unlinked).toBeLessThanOrEqual(11);
  });
});

describe("asset manifest", () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, "../brand/asset-manifest.json"), "utf8"));
  it("every manifest entry exists with its declared provenance and status", () => {
    for (const a of m.assets) {
      expect(fs.existsSync(path.join(ROOT, "..", a.file)), a.file).toBe(true);
      expect(a.provenance).toMatch(/ORIGINAL/);
      expect(a.status).toBeTruthy();
    }
  });
  it("every published screenshot was approved by the owner", () => {
    const approvals = JSON.parse(fs.readFileSync(path.resolve(ROOT, "../brand/screenshot-review/approvals.json"), "utf8"));
    for (const sh of screenshotList as { id: string; src: string }[]) {
      expect(approvals[sh.id]?.approved, sh.id).toBe(true);
      expect(fs.existsSync(path.join(ROOT, "public", sh.src)), sh.src).toBe(true);
    }
    // nothing outside the approval pipeline points at the original repository files
    expect(allSource().replace(/"source": "https:\/\/github\.com\/gaurav-product\/[^"]+"/g, "")).not.toMatch(/docs\/10-evidence\/screenshots|docs\/assets\/screenshots|docs\/images\/0/);
  });
});

import cinematicManifest from "../../src/data/generated/cinematic.json";
import screenshotList from "../../src/data/screenshots.json";
import { ventures } from "~/content/ventures";
import { worlds, ventureWorlds, UNIVERSE_REDIRECTS } from "~/content/universe";
describe("cinematic images", () => {
  const pub = path.resolve(__dirname, "../../public");
  it("every generated size exists on disk and is labelled as an illustration", () => {
    for (const a of (cinematicManifest as any).assets) {
      expect(a.provenance).toMatch(/^(AI-GENERATED ILLUSTRATION|ORIGINAL 3D RENDER|OWNER-SUPPLIED BRAND ARTWORK)/);
      if (a.provenance.startsWith("ORIGINAL 3D RENDER")) { expect(a.baked_text).toEqual([]); expect(a.alt).toMatch(/^3D render: /); }
      for (const s of Object.values<any>(a.sizes)) expect(fs.existsSync(path.join(pub, s.file.replace(/^\//, ""))), s.file).toBe(true);
      expect(Object.keys(a.avif ?? {}), `${a.id} AVIF widths`).toEqual(Object.keys(a.sizes));
      for (const s of Object.values<any>(a.avif)) expect(fs.existsSync(path.join(pub, s.file.replace(/^\//, ""))), s.file).toBe(true);
    }
  });
  it("all eight brief images are integrated; every district has its illustration and keeps its SVG", () => {
    const m = cinematicManifest as any;
    const ids = m.assets.map((a: any) => a.id);
    expect(m.missing).toEqual([]);
    expect(m.assets.filter((a: any) => a.brief_image !== null).flatMap((a: any) => a.brief_image).sort()).toEqual([1, 2, 4, 5, 6, 7, 8]); // 3 shares the campus image with 1
    for (const d of districts) { expect(ids, d.id).toContain(d.image); expect(d.background).toMatch(/\.svg$/); }
    expect(districts.map((d) => d.name)).toContain("Professional Experience");
  });
});

describe("public identity", () => {
  it("uses Gaurav Singh publicly and keeps the legal name for the formal CV only", () => {
    expect(profile.name).toBe("Gaurav Singh");
    expect(profile.legalName).toBe("Gaurav Kumar Singh");
    expect(profile.seoDescription.startsWith("I'm Gaurav.")).toBe(true);
    expect(profile.seoDescription).not.toContain("Kumar");
    expect(profile.portrait.alt).toBe("Photo of Gaurav Singh"); // a real photo since 25 Dec 2026
    const src = path.resolve(__dirname, "../../src");
    // readdirSync returns OS-native separators (content\profile.ts on Windows): compare as POSIX paths
    const offenders = fs.readdirSync(src, { recursive: true }).map((f) => String(f).replace(/\\/g, "/"))
      .filter((f) => /\.(tsx?|css)$/.test(f) && !f.startsWith("data/") && !f.includes("generated"))
      .filter((f) => fs.readFileSync(path.join(src, f), "utf8").includes("Gaurav Kumar Singh"));
    expect(offenders).toEqual(["content/profile.ts"]); // legalName lives only there
  });
});

import { newsletter, writing as writingList } from "../../src/content/experience";
describe("The Teardown newsletter", () => {
  it("states only the owner-supplied facts, consistently everywhere", () => {
    // 852 subscribers and 15 editions: read by Gaurav from his own LinkedIn newsletter page on 25 Dec 2026 (master prompt §1)
    expect(newsletter).toMatchObject({ name: "The Teardown", platform: "LinkedIn", cadence: "Weekly" });
    expect(newsletter.snapshot).toMatchObject({
      asOf: "25 Dec 2026", subscribers: 852, newLast7Days: 6, editions: 15, verification: "Self-reported",
      latest: { title: "1% of What? The Problem With ChatGPT's New Shared Limit", date: "21 Dec 2026",
        url: "https://www.linkedin.com/pulse/1-what-problem-chatgpts-new-shared-limit-gaurav-singh-w8guc/" },
    });
    // the old, wrong description of the latest edition ("about 22 Dec 2026", Swiggy) must not come back
    expect(JSON.stringify(newsletter)).not.toMatch(/about 22 Dec 2026/);
    expect(newsletter.startHere.map((e) => e.title)).toEqual([
      "Arattai beat WhatsApp on the App Store. Here's why it couldn't keep the users.",
      "AI Can Place Your Food Order. So Why Isn't Anyone Using It?",
      "Inside Swiggy: The Product Decisions Behind India's Food Delivery Marketplace",
    ]);
    // the display string is derived from the snapshot, never typed twice
    expect(newsletter.subscribers).toBe(String(newsletter.snapshot.subscribers));
    expect(newsletter.subscribersNote).toContain(newsletter.snapshot.asOf);
    const entry = writingList.find((w) => w.title === newsletter.name)!;
    expect(entry.status).toBe("SELF-REPORTED");
    expect(entry.detail).toContain(`${newsletter.subscribers} subscribers`);
    expect(entry.detail).toContain(newsletter.subscribersNote);
    expect(newsletter.url).toBe("https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7488215816266584064");
    expect(entry.href).toBe(newsletter.url);
  });
});

import { certificationGroups, certificationCount } from "~/content/experience";
import { CERTIFICATES, CERT_TOPICS, topSeven, certCount } from "~/content/certificates";
describe("certifications and learning", () => {
  it("every certificate badge is a real file in the brand library (supplied by Gaurav, not redrawn)", () => {
    const badges = certificationGroups.flatMap((g) => g.items.filter((i) => i.badge).map((i) => i.badge!));
    expect(badges.length).toBeGreaterThan(0);
    for (const b of badges) expect(fs.existsSync(path.join(ROOT, "../brand/assets", b.replace(/^\/brand\//, ""))), b).toBe(true);
  });
  it("lists the 15 certificates in certificates.json under the name on the certificate, not the LinkedIn heading", () => {
    const names = CERTIFICATES.map((c) => c.name);
    expect(certCount).toBe(15);
    expect(certificationCount).toBe(15);
    expect(new Set(names.map((t) => t.toLowerCase())).size).toBe(names.length);
    for (const real of ["Introduction to agent skills", "Introduction to Model Context Protocol", "Claude Platform 101", "Claude with Amazon Bedrock", "Claude Code 101", "AI Fluency: Framework & Foundations", "Claude 101", "Agile Project Management"]) expect(names).toContain(real);
    for (const heading of CERTIFICATES.flatMap((c) => c.linkedin ? [c.linkedin] : [])) expect(names, heading).not.toContain(heading);
    expect(names).not.toContain("Qualcomm AI Upskilling"); // listed as its two certificates
  });
  it("shows seven first, in the order set by the owner, each with a topic, date and Open certificate link", () => {
    expect(topSeven.map((c) => c.id)).toEqual(["programme", "agent-skills", "mcp", "platform-101", "ai-fluency", "qc-hands-on", "gfg-pm"]);
    for (const c of CERTIFICATES) { expect(CERT_TOPICS, c.name).toContain(c.topic); expect(c.date, c.name).toMatch(/^(\d{1,2} )?(May|Jun|Jul|Aug) 2026$/); }
    // links come only from certificates.json: the issuer's own page, or the IIT Roorkee certificate picture
    const HOSTS = ["verify.skilljar.com", "www.credly.com", "www.geeksforgeeks.org", "www.life-global.org"];
    for (const c of CERTIFICATES) if (c.id === "programme") expect(fs.existsSync(path.join(ROOT, "public", c.url))).toBe(true); else expect(HOSTS, c.name).toContain(new URL(c.url).host);
    for (const g of certificationGroups) if (g.logo) expect(fs.existsSync(path.join(ROOT, "public", g.logo)), g.logo).toBe(true);
  });
  it("the IIT Roorkee course is one certificate course, issued by iHUB DivyaSampark, never an IIT degree", () => {
    const p = CERTIFICATES.find((c) => c.id === "programme")!;
    expect(p.issuer).toBe("iHUB DivyaSampark, IIT Roorkee");
    expect(p.kind).toBe("Instructor-led online certificate course");
    expect(p.period).toBe("23 Dec 2025 – 23 Aug 2026");
    expect(p.credentialId).toBe("MSTIH-FRPM2611050");
    expect(p.issuer).not.toMatch(/Masai/);
    expect(JSON.stringify(CERTIFICATES)).not.toMatch(/certified|professional certification/i);
  });
});

describe("districts reach their projects", () => {
  it("every project assigned to a district is linked from that district", () => {
    for (const p of projects.filter((x) => x.district)) {
      const d = districts.find((x) => x.id === p.district)!;
      // the 90-study corpus is read at /research; every actual project at its own page
      const home = p.slug === "90-day-case-studies" ? "/case-studies" : `/projects/${p.slug}`;
      expect(d.destinations.map((x) => x.to), `${p.slug} in ${p.district}`).toContain(home);
    }
  });
});

import { workNotes } from "../../src/content/projects";
describe("VetReady (master prompt §2.5)", () => {
  it("links to its live prototype, which opens without login", () => {
    const v = workNotes.find((w) => w.slug === "vetready")!;
    expect(v.href).toBe("https://vet-ready-handover.lovable.app");
    expect("linkNote" in v ? v.linkNote : undefined).toBeUndefined();
    expect(v.status).toBe("TAKE-HOME ASSIGNMENT");
    expect(v.oneLine).toMatch(/Fictional data\. It gives no diagnosis/);
  });
});
