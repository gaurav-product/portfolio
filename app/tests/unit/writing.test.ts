// @vitest-environment node
import { describe, it, expect } from "vitest";
import { pageTexts, writingProblems } from "../../scripts/writing-rules.mjs";
import { studyTitle } from "~/lib/study-title";
import { claimLabel } from "~/lib/label";
import { LABELS } from "~/content/proof";
import { projects } from "~/content/projects";
import { readingTime } from "~/lib/text";
import { answerLocally } from "~/guide/brain/local";

describe("the writing rules", () => {
  it("find a long dash, a word on the list and a sentence over 25 words", () => {
    expect(writingProblems("A guide — for you.")).toEqual(["long dash"]);
    expect(writingProblems("An honest answer.")).toEqual(["“honest”"]);
    expect(writingProblems(Array(26).fill("word").join(" "))).toEqual(["26 words"]);
    expect(writingProblems(Array(25).fill("word").join(" "))).toEqual([]);
  });
  it("leave quotes and full case studies alone, and nothing else", () => {
    expect(writingProblems("He wrote “an honest answer — for you”.")).toEqual([]);
    const [p, q] = pageTexts("<p>Short <span>text</span></p><section data-case-text><p>Long</p></section>");
    expect([p, q]).toEqual([{ text: "Short text", inCase: false }, { text: "Long", inCase: true }]);
  });
  it("hold for what the guide says in English", () => {
    for (const q of ["What is he learning now?", "Tell me about his newsletter", "Is he right for my role?", "Why should I hire Gaurav?", "What are his gaps?", "Has he led a team?", "Can he join immediately?", "What is his expected salary?", "qwzx vbnm"]) {
      const a = answerLocally(q, "en").text;
      expect(writingProblems(a.replace(/\n/g, ". "), { long: false }), q).toEqual([]);
    }
  });
});

describe("small text helpers", () => {
  it("a study's title is shown once: without the company, a day number or the general words", () => {
    const t = (company: string, title: string) => studyTitle({ company, title });
    expect(t("Netflix", "Netflix — Product Management Case Study")).toBe("");
    expect(t("Practo", "Practo Product Case Study")).toBe("");
    expect(t("Cipla", "Day 75 — Cipla: record revenue, and the profit that left with the cliff")).toBe("Record revenue, and the profit that left with the cliff");
    expect(t("Zepto", "Zepto — Profitable Stores, Unprofitable Company")).toBe("Profitable Stores, Unprofitable Company");
  });
  it("every project claim shows one of the four proof labels", () => {
    const names = Object.values(LABELS).map((l) => l.name);
    for (const p of projects) for (const h of p.highlights) expect(names, `${p.slug}: ${h.status}`).toContain(claimLabel(h.status));
  });
  it("reading time is 200 words a minute, at least one minute", () => { expect(readingTime(3571)).toBe("18 min read"); expect(readingTime(20)).toBe("1 min read"); });
  it("the guide says what he is learning, in three languages", () => {
    expect(answerLocally("What is he learning now?", "en").text).toMatch(/^He is learning agentic AI and generative AI now\./);
    expect(answerLocally("Abhi woh kya seekh rahe hain?", "hinglish").text).toMatch(/^Abhi woh agentic AI/);
    expect(answerLocally("अभी वे क्या सीख रहे हैं?", "hi").text).toMatch(/^अभी वे एजेंटिक AI/);
  });
});
