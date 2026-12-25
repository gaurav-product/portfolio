/** The owner's newsletter. Only what the owner has stated or shown is used.
 *
 *  There is no live data connection: LinkedIn offers no public API for newsletter statistics. The figures
 *  below are a MANUALLY MAINTAINED snapshot, read by Gaurav from his own LinkedIn newsletter page on
 *  25 Dec 2026. They are self-reported (not independently verified) and are always shown with their date and
 *  source. To update: change `snapshot` (and its `asOf`), nothing else. Every page, Oz and the share images
 *  read from here, and tests/unit/single-source.test.ts fails if a count is typed anywhere else.
 *
 *  `url` is LinkedIn's subscribe page; `page` is the newsletter's public page (its editions). */
const snapshot = {
  asOf: "25 Dec 2026",
  subscribers: 852,
  /** new subscribers in the 7 days before asOf, as LinkedIn showed it to the author */
  newLast7Days: 6,
  editions: 15,
  /** the latest edition, as Gaurav described it on 25 Dec 2026 (its exact title was not given, so the topic is shown) */
  latestPublished: "about 22 Dec 2026",
  latestTopic: "Swiggy's food delivery marketplace",
  source: "Gaurav's LinkedIn newsletter page, read by him on 25 Dec 2026",
  verification: "Self-reported",
} as const;

export const newsletter = {
  name: "The Teardown",
  platform: "LinkedIn",
  cadence: "Weekly",
  tagline: "Products, strategy and lessons", // from the newsletter's own logo
  /** the newsletter's own description on LinkedIn */
  description: "One product taken apart every week. What broke, why it broke, and what I would ship next as a PM.",
  url: "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7488215816266584064" as string | null, // LinkedIn subscribe page, supplied by Gaurav
  page: "https://www.linkedin.com/newsletters/7488215816266584064/", // the newsletter page (seen in the 10 Nov 2026 recording)
  profileUrl: "https://www.linkedin.com/in/gaurav-singh-product",
  /** display forms, derived from the snapshot so the count is written once */
  subscribers: String(snapshot.subscribers),
  subscribersNote: `self-reported, ${snapshot.asOf}`,
  snapshot,
} as const;

