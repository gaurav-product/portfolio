import { describe, it, expect } from "vitest";
import { profile } from "../../src/content/profile";
import { structuredData } from "../../src/lib/meta";

/** The accounts and links come from Gaurav's master prompt (25 Dec 2026, §1). One list, in this order:
 *  LinkedIn and GitHub first (recruiters use them most; email is shown right after them), then the rest. */
const EXPECTED = [
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/gaurav-singh-product"],
  ["github", "GitHub", "https://github.com/gaurav-product"],
  ["instagram", "Instagram", "https://www.instagram.com/gaurav.os"],
  ["youtube", "YouTube", "https://www.youtube.com/@gauravos.official"],
  ["x", "X", "https://x.com/gaurav_product"],
  ["threads", "Threads", "https://www.threads.com/@gaurav.os"],
  ["facebook", "Facebook", "https://www.facebook.com/gauravos.official"],
];

describe("social accounts", () => {
  it("are one list with exactly the seven accounts, in order", () => {
    expect(profile.social.map((s) => [s.id, s.name, s.href])).toEqual(EXPECTED);
  });
  it("reuse the contact links, so LinkedIn and GitHub are written once", () => {
    expect(profile.social[0].href).toBe(profile.contact.linkedin);
    expect(profile.social[1].href).toBe(profile.contact.github);
  });
  it("carry no follower counts", () => {
    for (const s of profile.social) expect(Object.keys(s).sort()).toEqual(["handle", "href", "id", "name"]);
  });
  it("are all in the page's sameAs data for search engines", () => {
    const ld = structuredData()["script:ld+json"] as { "@graph": { "@type": string; sameAs?: string[] }[] };
    const person = ld["@graph"].find((g) => g["@type"] === "Person")!;
    expect(person.sameAs).toEqual(EXPECTED.map(([, , href]) => href));
  });
});
