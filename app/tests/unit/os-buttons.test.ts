/** Every button OS can show is pressed here, in English, Hinglish and Hindi. Each one must give a real answer, in its own language.
 *  The walk starts at the first buttons and the ones after the tour, and follows every "next" button until there are no new ones. */
import { describe, expect, it } from "vitest";
import { answerLocally } from "~/guide/brain/local";
import { SUGGESTED } from "~/guide/brain/checked";
import { jobReply } from "~/guide/brain/job";
import { afterTour, quickPaths, tourButton } from "~/guide/suggest";
import { smallJob } from "~/guide/jobs";
import { ASKS_TOUR } from "~/guide/tour";
import { pageAsked } from "~/guide/pages";
import { MORE_NAV, NAV } from "~/content/nav";
import { replyLang, type Reply } from "~/guide/lang";

const NO_ANSWER = /don't have (a short answer|checked information)|chhota jawab|checked jaankari mere paas nahi|छोटा जवाब मेरे पास नहीं|जाँची हुई जानकारी मेरे पास नहीं|That's what the site records|itna hi record|इतना ही दर्ज|Tell me more about what/;
const LANGS: Reply[] = ["en", "hinglish", "hi"];

function press(button: string, r: Reply, topic?: string) {
  expect(replyLang(button, "auto"), `language of "${button}"`).toBe(r);
  if (ASKS_TOUR.test(button) || smallJob(button)) return null;
  const a = answerLocally(button, r, topic);
  expect(a.kind, `"${button}" → ${a.text.slice(0, 80)}`).toBe("answer");
  expect(a.text, `"${button}"`).not.toMatch(NO_ANSWER);
  expect(a.lang).toBe(r);
  return a;
}

describe.each(LANGS)("every button OS can show: %s", (r) => {
  it("has a real answer, and so do the buttons under it", () => {
    const seen = new Set<string>();
    const wait: [string, string?][] = [tourButton(r), ...quickPaths(r), ...afterTour(r), ...Object.values(SUGGESTED).map((s) => s(r)), ...(jobReply([], r).next ?? [])].map((b) => [b]);
    // the buttons under "I don't know", a refusal, a greeting and a small job
    for (const q of ["zzz qqq", "What is his salary?", "hello", "blockchain governance"]) for (const n of answerLocally(q, r).next ?? []) wait.push([n]);
    while (wait.length) {
      const [b, topic] = wait.pop()!;
      if (seen.has(b)) continue;
      seen.add(b);
      const a = press(b, r, topic);
      for (const n of a?.next ?? []) wait.push([n, a!.topic]);
    }
    expect(seen.size).toBeGreaterThan(30);
  });
  it("'What can't he do yet?' gives his gaps", () => {
    const gaps = afterTour(r).map((b) => answerLocally(b, r)).filter((a) => a.topic === "gaps");
    expect(gaps).toHaveLength(1);
    expect(gaps[0].text).toBe(answerLocally(SUGGESTED.gaps(r), r).text);
  });
});

describe("opening a page by its name", () => {
  const SAY: [Reply, (n: string) => string][] = [["en", (n) => `Take me to ${n}`], ["en", (n) => `Open the ${n} page`], ["en", (n) => `Go to ${n}`], ["hinglish", (n) => `${n} kholo`], ["hinglish", (n) => `Mujhe ${n} page par le chalo`]];
  it.each([...NAV, ...MORE_NAV].map((n) => [n.label, n.to] as const))("%s opens %s", (label, to) => {
    for (const [r, say] of SAY) for (const n of [label, label.toLowerCase()]) {
      const a = answerLocally(say(n), r);
      expect(a.navigate, say(n)).toBe(to);
      expect(a.kind).toBe("answer");
    }
  });
  it.each([["प्रूफ़ खोलो", "/proof"], ["मुझे सबूत वाले पेज पर ले चलो", "/proof"], ["होम पर ले चलो", "/"], ["संपर्क पेज खोलो", "/contact"], ["अनुभव दिखाओ", "/experience"], ["take me to the proof", "/proof"], ["show me his CV", "/cv"],
    ["take me to recruiter mode", "/recruiter"], ["open check my fit", "/fit"], ["go home", "/"], ["take me back home", "/"], ["please open the AI page", "/ai-lab"]])("%s → %s", (q, to) => expect(answerLocally(q, replyLang(q, "auto")).navigate).toBe(to));
  it.each(["Is he open to work?", "Is he open to relocating?", "Show me a demo", "Show me proof that he can write", "What is his experience?", "Show me his work with AI", "open source"])("not a page: %s", (q) => expect(pageAsked(q)).toBeNull());
});
