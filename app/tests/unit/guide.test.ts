import { describe, it, expect } from "vitest";
import { next, STATE_LABEL, type GuideState } from "~/guide/machine";
import { EXPR_FOR, exprFor, poseFor } from "~/guide/Oz";
import { LOOK_FOR } from "~/guide/Os";
import { detect, asksFor, replyLang, SPEECH_TAG } from "~/guide/lang";
import { answerLocally, GREETING, REFUSAL, toSpeech } from "~/guide/brain/local";
import { parseRemote } from "~/guide/brain/remote";
import { chunk, pickVoice } from "~/guide/voice/tts";
import { buildKnowledgePack } from "~/guide/knowledge";
import { projects } from "~/content/projects";

describe("guide state machine", () => {
  it("runs the happy path: open → ask → answer → speak → settle", () => {
    let s: GuideState = "sleeping";
    s = next(s, { type: "OPEN" }); expect(s).toBe("greeting");
    s = next(s, { type: "ASK" }); expect(s).toBe("thinking");
    s = next(s, { type: "ANSWER", kind: "answer" }); expect(s).toBe("happy");
    s = next(s, { type: "SPEECH_START" }); expect(s).toBe("speaking");
    s = next(s, { type: "SPEECH_END" }); expect(s).toBe("happy");
    s = next(s, { type: "SETTLE" }); expect(s).toBe("idle");
  });
  it("a refusal makes Oz sorry, no answer makes him confused, a failure is an error", () => {
    expect(next("thinking", { type: "ANSWER", kind: "refused" })).toBe("sorry");
    expect(next("thinking", { type: "ANSWER", kind: "none" })).toBe("confused");
    expect(next("listening", { type: "FAIL" })).toBe("error");
    for (const s of ["sorry", "confused", "error"] as GuideState[]) expect(next(s, { type: "SETTLE" })).toBe("idle");
  });
  it("closing waves goodbye first, then sleeps; reopening greets again", () => {
    for (const s of ["idle", "speaking", "listening", "thinking", "curious"] as GuideState[]) expect(next(s, { type: "CLOSE" })).toBe("leaving");
    expect(next("leaving", { type: "LEFT" })).toBe("sleeping");
    expect(next("leaving", { type: "OPEN" })).toBe("greeting");
    expect(next("sleeping", { type: "CLOSE" })).toBe("sleeping");
  });
  it("is curious while the visitor types, proud when he opens a page", () => {
    expect(next("idle", { type: "TYPING" })).toBe("curious");
    expect(next("curious", { type: "TYPING_END" })).toBe("idle");
    expect(next("curious", { type: "ASK" })).toBe("thinking");
    expect(next("thinking", { type: "TYPING" })).toBe("thinking"); // never interrupts an answer
    expect(next("happy", { type: "OPENED" })).toBe("proud");
    expect(next("proud", { type: "SETTLE" })).toBe("idle");
    expect(next("sleeping", { type: "TYPING" })).toBe("sleeping");
  });
  it("ignores events that do not apply (no races)", () => {
    expect(next("sleeping", { type: "SPEECH_END" })).toBe("sleeping");
    expect(next("sleeping", { type: "LISTEN" })).toBe("sleeping");
  });
  it("lets the visitor interrupt speech by listening", () => expect(next("speaking", { type: "LISTEN" })).toBe("listening"));
});

describe("OS: the name and the looks", () => {
  it("every state has one of the six looks, and says the same in words", () => {
    expect(Object.keys(LOOK_FOR).sort()).toEqual(Object.keys(STATE_LABEL).sort());
    expect(new Set(Object.values(LOOK_FOR))).toEqual(new Set(["idle", "listen", "think", "speak", "happy", "sorry"]));
    for (const s of ["confused", "error", "sorry"] as const) expect(LOOK_FOR[s]).toBe("sorry"); // no answer: never a smile
  });
  it.each(["en", "hinglish", "hi"] as const)("greets as OS, never as Oz (%s)", (r) => {
    expect(GREETING[r]).toMatch(/\bOS\b/);
    expect(GREETING[r]).not.toMatch(/\bOz\b/);
    expect(answerLocally("who are you", r).text).toMatch(/\bOS\b/);
  });
  it("still answers a visitor who says Oz", () => {
    expect(answerLocally("Hi Oz!", "en").text).toBe(GREETING.en);
    expect(answerLocally("Who is Oz?", "en").text).toContain("I'm OS, the guide on this site");
    expect(answerLocally("Oz, tell me about CareConnect", "en").card?.slug).toBe("careconnect");
  });
  it("the voice says two letters", async () => {
    const { pronounce } = await import("~/guide/voice/tts");
    expect(pronounce("Hi, I'm OS.")).toBe("Hi, I'm O S.");
  });
  it("no visitor reads the old name: not on a page, in a label or in an answer", () => {
    // names in code (AskOz, askOz) and comments may keep it
    const files = import.meta.glob("../../src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    expect(Object.keys(files).length).toBeGreaterThan(50);
    const seen = Object.entries(files).filter(([f]) => !f.endsWith("/Oz.tsx")).flatMap(([f, code]) => code
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "").split("\n").filter((l) => /\bOz\b/.test(l)).map((l) => `${f}: ${l.trim().slice(0, 80)}`));
    expect(seen).toEqual([]);
  });
});

describe("the old drawing: one expression per state", () => {
  it("maps every machine state to an expression", () => {
    const states: GuideState[] = ["sleeping", "greeting", "idle", "listening", "thinking", "speaking", "happy", "confused", "error", "curious", "proud", "sorry", "leaving"];
    for (const st of states) expect(EXPR_FOR[st], st).toBeTruthy();
    expect(Object.keys(EXPR_FOR).sort()).toEqual([...states].sort());
  });
  it("presents (points) only after an answer that offers something to open", () => {
    expect(exprFor("happy", "link")).toBe("presenting");
    expect(exprFor("happy", "product")).toBe("presenting");
    expect(exprFor("happy", null)).toBe("happy");
    expect(exprFor("greeting", "link")).toBe("happy"); // a wave hello is never a presentation
    expect(exprFor("sorry", "link")).toBe("sorry");
  });
  it("holds the right prop for each moment", () => {
    expect(poseFor("thinking").prop).toBe("notebook");
    expect(poseFor("curious").prop).toBe("magnifier");
    expect(poseFor("listening").prop).toBe("headphones");
    expect(poseFor("proud").prop).toBe("flag");
    expect(poseFor("talking", "product").prop).toBe("screen");
    expect(poseFor("presenting", "link").armR.hand).toBe("point");
  });
});

describe("language", () => {
  it("detects Devanagari, Hinglish and English", () => {
    expect(detect("गौरव के प्रोजेक्ट्स दिखाओ")).toBe("hi");
    expect(detect("Gaurav ke projects kya hain")).toBe("hinglish");
    expect(detect("What has Gaurav built?")).toBe("en");
  });
  it("honours explicit requests over detection", () => {
    expect(asksFor("tell me in Hindi")).toBe("hi");
    expect(replyLang("kya hai ye, in English please", "auto")).toBe("en");
    expect(replyLang("What has he built?", "hi")).toBe("hi");
  });
  it("speaks Hinglish with an Indian English voice", () => expect(SPEECH_TAG.hinglish).toBe("en-IN"));
});

describe("local brain is grounded", () => {
  it("refuses figures the portfolio does not hold, in every language", () => {
    // a named project: the refusal says what is recorded instead (its status), never a figure
    const aaroh = answerLocally("What is Aaroh's revenue?", "en");
    expect(aaroh.kind).toBe("refused");
    expect(aaroh.text).toMatch(/^I don't have checked information on that\. No user, revenue or funding figures are recorded for Aaroh/);
    // salary and phone: "Not shared here. Email me" (owner-confirmed, 25 Dec 2026)
    const pay = answerLocally("Gaurav ki salary kitni hai", "hinglish");
    expect(pay.kind).toBe("refused");
    expect(pay.text).toMatch(/^Salary aur phone number yahan share nahi kiye jaate/);
    expect(answerLocally("What is the net worth of Gaurav?", "en")).toMatchObject({ kind: "refused", text: REFUSAL.en });
    expect(answerLocally("how many active users does CareConnect have", "en").kind).toBe("refused");
  });
  it("refuses unrelated questions instead of improvising", () => {
    const r = answerLocally("What is the capital of Peru?", "en");
    expect(["refused", "none"]).toContain(r.kind); expect(r.text).toBe(REFUSAL.en);
  });
  it("lists only real projects with their real statuses", () => {
    const r = answerLocally("Explore Gaurav's projects", "en");
    expect(r.kind).toBe("answer");
    for (const p of projects.filter((p) => p.featured)) expect(r.text).toContain(p.name);
    expect(r.text).not.toMatch(/\b\d[\d,]* (users|customers)\b/i);
  });
  it("answers in Hindi from data fields", () => {
    const r = answerLocally("गौरव के प्रोजेक्ट्स दिखाओ", "hi");
    expect(r.lang).toBe("hi"); expect(r.kind).toBe("answer"); expect(r.text).toMatch(/[ऀ-ॿ]/);
  });
  it("turns 'open RupeeRadar' into navigation to the project page", () => {
    expect(answerLocally("open RupeeRadar", "en").navigate).toBe("/projects/rupee-radar");
    expect(answerLocally("take me to the contact page", "en").navigate).toBe("/contact");
  });
  it("speech text has no URLs or bullets and is capped", () => {
    const s = toSpeech("• one\n• two https://example.com → three".repeat(40));
    expect(s).not.toMatch(/https?:|•|→/); expect(s.length).toBeLessThanOrEqual(420);
  });
});

describe("remote brain response validation", () => {
  it("accepts a well-formed reply and keeps only internal links", () => {
    const r = parseRemote({ text: "Hi", kind: "answer", links: [{ label: "A", to: "/projects" }, { label: "B", to: "https://evil.example" }, { label: "C", to: "javascript:alert(1)" }] }, "en");
    expect(r?.links).toEqual([{ label: "A", to: "/projects" }]); expect(r?.source).toBe("remote");
  });
  it("rejects malformed or oversized replies (falls back to local)", () => {
    expect(parseRemote(null, "en")).toBeNull();
    expect(parseRemote({ text: "" }, "en")).toBeNull();
    expect(parseRemote({ text: "x".repeat(4001) }, "en")).toBeNull();
  });
});

describe("voice helpers", () => {
  it("chunks long text at sentence boundaries under the limit", () => {
    const parts = chunk("One sentence here. ".repeat(30), 180);
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(180);
  });
  it("prefers an Indian voice and falls back by base language", () => {
    const v = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;
    const voices = [v("US", "en-US"), v("Heera", "en-IN"), v("Kalpana", "hi-IN")];
    expect(pickVoice(voices, "en-IN")?.name).toBe("Heera");
    expect(pickVoice(voices, "hi-IN")?.name).toBe("Kalpana");
    expect(pickVoice([v("US", "en-US")], "en-IN")?.name).toBe("US");
    expect(pickVoice([v("US", "en-US")], "hi-IN")).toBeNull();
  });
});

describe("knowledge pack for the optional AI endpoint", () => {
  it("is built from content modules and lists the refusal terms", () => {
    const k = buildKnowledgePack();
    for (const p of projects) expect(k).toContain(p.name);
    expect(k).toContain("Not in the portfolio (always refuse)");
    expect(k).not.toContain("legalName");
  });
});

describe("Oz voice: quality ranking and pronunciation", () => {
  const v = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;
  it("prefers a natural or neural voice over a legacy desktop voice, and an Indian natural voice above all", async () => {
    const { pickVoice, voiceQuality } = await import("~/guide/voice/tts");
    const desk = v("Microsoft Hazel Desktop - English (Great Britain)", "en-GB");
    const google = v("Google UK English Female", "en-GB");
    const neerja = v("Microsoft Neerja Online (Natural) - English (India)", "en-IN");
    expect(voiceQuality(desk)).toBeLessThan(voiceQuality(google));
    expect(pickVoice([desk, google], "en-IN")?.name).toBe(google.name);
    expect(pickVoice([desk, google, neerja], "en-IN")?.name).toBe(neerja.name);
    // never crosses languages: no Hindi voice means no voice (the answer stays as text)
    expect(pickVoice([desk, google, neerja], "hi-IN")).toBeNull();
  });
  it("says names and abbreviations the way a person would", async () => {
    const { pronounce } = await import("~/guide/voice/tts");
    expect(pronounce("Gaurav.OS shipped a PRD at GharGyaan")).toBe("Gaurav O S shipped a P R D at Ghar Gyaan");
    expect(pronounce("Nov 2024 – Apr 2026")).toBe("Nov 2024, Apr 2026");
    expect(pronounce("20–25% lift")).toBe("20 to 25% lift");
    expect(pronounce("APMs at RAPMATE")).toBe("APMs at RAPMATE"); // whole words only
  });
});

// GitHub Pages serves the CV at /cv/ (trailing slash); the prerendered page hides Oz, so the
// browser must agree or React reports a hydration error (#418).
import { ozHiddenOn } from "~/guide/GuideRoot";
describe("where Oz hides", () => {
  it("hides on the CV with or without a trailing slash", () => {
    expect(ozHiddenOn("/cv")).toBe(true);
    expect(ozHiddenOn("/cv/")).toBe(true);
  });
  it("shows elsewhere", () => {
    expect(ozHiddenOn("/")).toBe(false);
    expect(ozHiddenOn("/cvx")).toBe(false);
    expect(ozHiddenOn("/about/")).toBe(false);
  });
});
