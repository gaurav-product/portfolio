/** The small jobs and the tour are asked for in words. A question that only mentions them is not a job. */
import { describe, expect, it } from "vitest";
import { MAIL_BODY, mailLink, smallJob } from "~/guide/jobs";
import { ASKS_TOUR, TOUR_STOPS } from "~/guide/tour";
import { proof } from "~/content/proof";
import { placeOf } from "~/content/proof-places";

const YES: [string, unknown][] = [
  ["dark mode", { do: "theme", to: "dark" }], ["Turn on light mode", { do: "theme", to: "light" }], ["dark mode karo", { do: "theme", to: "dark" }],
  ["डार्क मोड चालू करो", { do: "theme", to: "dark" }], ["Switch the theme", { do: "theme", to: "other" }],
  ["Copy his email", { do: "copy" }], ["email copy karo", { do: "copy" }], ["उनका ईमेल कॉपी करो", { do: "copy" }],
  ["Write to Gaurav", { do: "mail" }], ["Send him an email", { do: "mail" }], ["Email him", { do: "mail" }], ["Can you draft a message to Gaurav?", { do: "mail" }],
  ["Gaurav ko email likho", { do: "mail" }], ["उन्हें ईमेल लिखिए", { do: "mail" }],
];
const NO = ["Does CareConnect have dark mode?", "How do I email him?", "What is his email?", "Send me his email address", "Email me a copy of his CV", "Write an email to my boss",
  "Does he write a newsletter?", "How do I contact him?", "Has he written PRDs?", "Tell me about CareConnect", "What does he write?"];

describe("small jobs", () => {
  it.each(YES)("%s", (q, job) => expect(smallJob(q)).toEqual(job));
  it.each(NO)("not a job: %s", (q) => expect(smallJob(q)).toBeNull());
  it("the email keeps its lines and its signs", () => {
    const href = mailLink("a@b.c", "Hi & hello", MAIL_BODY);
    expect(href).toContain("subject=Hi%20%26%20hello");
    expect(href).toContain("%0D%0A");
    expect(MAIL_BODY).not.toMatch(/\d/); // nothing about the visitor is filled in for them
  });
});

describe("the quick tour", () => {
  it("has four stops on four different pages, each a real entry of the proof file", () => {
    expect(new Set(TOUR_STOPS.map(placeOf)).size).toBe(4);
    for (const id of TOUR_STOPS) expect(proof(id).claim).toBeTruthy();
  });
  it("starts when it is asked for", () => {
    for (const q of ["quick tour", "Give me a tour", "Take the tour", "tour dikhao", "मुझे टूर दिखाओ"]) expect(ASKS_TOUR.test(q), q).toBe(true);
    for (const q of ["Give me 60 seconds", "What is CareConnect?", "Did he plan a tour app?"]) expect(ASKS_TOUR.test(q), q).toBe(false);
  });
});
