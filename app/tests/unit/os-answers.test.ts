/** Step 5, part 2: a yes/no question gets its answer in the first sentence, claims carry their proof, and OS can compare and match a job. */
import { describe, it, expect } from "vitest";
import { answerLocally } from "~/guide/brain/local";
import { replyLang } from "~/guide/lang";
import { PROOF, proof } from "~/content/proof";
import { placeOf } from "~/content/proof-places";
import { cutOff } from "~/guide/sentence";
import { checkFit } from "~/lib/fit";
import { tagOf } from "~/guide/brain/tag";

const ask = (q: string) => answerLocally(q, replyLang(q, "auto"));
const opening = (q: string) => ask(q).text.split("\n")[0];

describe("a yes/no question is answered in the first sentence", () => {
  it("the owner's example, word for word, with its proof", () => {
    const a = ask("Has he tested AI in a real product?");
    expect(a.text).toMatch(/^Not with real users yet\. He has tested real AI answers in SehatBench\./);
    expect(a.kind).toBe("answer");
    expect(a.proof).toEqual(["sb-real-answers"]);
  });

  it.each([
    ["Has he tested AI with real users?", /^Not with real users yet\./],
    ["Has he worked with AI?", /^Yes\./],
    ["Does he use AI?", /^Yes\./],
    ["Has he built AI products?", /^Yes\./],
    ["Do his products have users?", /^Not yet\./],
    ["Does he have users?", /^Not yet\./],
    ["Has he launched a product?", /^Not one of his own with users yet\./],
    ["Has he shipped a product?", /^Not one of his own with users yet\./],
    ["Has he written a PRD?", /^Yes\. .*Evamastu.*team/],
    ["Has he done user research?", /^Yes\. .*30\+/],
    ["Has he talked to users?", /^Yes\. .*30\+/],
    ["Has he done A/B testing?", /^Yes\. .*Live Your Best Life/],
    ["Has he run an experiment?", /^Yes\. .*Live Your Best Life/],
    ["Can he code?", /^Mostly with AI\. Claude Code and Codex write most of the code/],
    ["Can he design?", /^Not as a job\./],
    ["Is he a product manager?", /^No\./],
    ["Does he know SQL?", /^Yes\. .*no level/],
    ["Does he know Python?", /^Yes/],
    ["Does he know Jira?", /^Not on his CV\./],
    ["Did he win any competition?", /^No\. .*No win/],
    ["Did AI write this?", /^Partly/],
    ["Can he join immediately?", /^Yes\. .*join immediately/],
    ["Is he available?", /^Yes\./],
    ["Does he have a notice period?", /^No\. .*join immediately/],
    ["Is he open to relocating?", /^Yes\./],
    ["Can he work remotely?", /^Yes/],
    ["Has he led a team?", /^The site doesn't show/],
    ["Is he a fresher?", /^No\. He isn't a fresher/],
    ["Does he have product experience?", /^Yes\./],
    ["Does he have an MBA?", /^No\. /],
    ["Does he have a degree?", /^Yes\./],
    ["Is he certified?", /^Yes\./],
    ["Does he have a PMP certificate?", /^No\. /],
    ["Does he write?", /^Yes\. He writes The Teardown/],
    ["Does he have weaknesses?", /^Yes\./],
    ["Is he based in Delhi?", /^Yes\./],
    ["Is he in Mumbai?", /^No\. He's based in New Delhi/],
    ["Does he speak Hindi?", /^Yes\./],
    ["Does he speak Tamil?", /^No\. Tamil isn't one he lists/],
    ["Has he worked in healthcare?", /^Yes, in wellness\./],
    ["Has he worked in fintech?", /^Not in a job\./],
    ["Is this proven?", /^Not all of it\./],
    ["Are his claims proven?", /^Not all of it\./],
    ["Did he work at Google?", /^No\. Google isn't on his CV/],
    ["Did he work at PhonePe?", /^No\. .*didn't work at, or for, PhonePe\. /],
    ["Is SehatBench medically validated?", /^No\. .*not medically validated/],
    ["Is CareConnect live?", /^Yes, as a demo\./],
    ["Can I try CareConnect?", /^Yes\./],
    ["Can I try Aaroh?", /^Not yet\./],
    ["Is Aaroh launched?", /^No\. .*pre-launch/],
    ["Does CareConnect have users?", /^No users yet\./],
    ["Is VetReady a real product?", /^No\. .*take-home assignment/],
    ["Did ProofFlow win?", /^No\. .*No win/],
    ["Did he build CareConnect alone?", /^Yes, with AI\./],
    ["Did he build Evamastu alone?", /^No, a team built it\./],
    ["Does GharGyaan use AI?", /^Not yet\./],
    ["Does Nexus use AI?", /^Not in the demo\./],
    ["Should I hire him?", /^That is your call\./],
    ["Kya unhone AI ko real product mein test kiya hai?", /^Abhi real users ke saath nahi\./],
    ["क्या उन्होंने असली प्रोडक्ट में AI टेस्ट किया है?", /^अभी असली यूज़र के साथ नहीं।/],
    ["Kya unhe SQL aata hai?", /^Haan\./],
    ["क्या वे तुरंत जॉइन कर सकते हैं?", /^हाँ।/],
  ])("%s", (q, re) => expect(opening(q)).toMatch(re));

  it("never says yes to something the site does not show", () => {
    for (const q of ["Does he have 10 years of experience?", "Is he an expert in SQL?", "Has he managed a budget?", "Is he looking for a design job?", "Does he have a patent?", "Is he a doctor?",
      "Has he raised funding?", "Does Aaroh have users?", "Is Aaroh clinically proven?", "Did he win a hackathon?", "Did he lead the Evamastu team?", "Can he work in Canada?", "Does he have a PhD?", "Is he an engineer?"])
      expect(opening(q), q).not.toMatch(/^Yes/);
  });
  it("“What…” questions keep their plain answer", () => {
    for (const q of ["What AI work has he done?", "What are his weaknesses?", "What is his education?"]) expect(opening(q), q).not.toMatch(/^(Yes|No)\b/);
  });
});

describe("the owner's fixes of 27 Dec 2026", () => {
  const USERS = "Yes, in research: he ran 30+ user interviews at Live Your Best Life. His own products have no users yet.";
  it.each(["Has he worked with real users?", "Has he worked with users?", "Did he work with real customers?", "Has he ever worked directly with users?"])("%s", (q) => expect(opening(q)).toBe(USERS));
  it("the same in Hinglish and Hindi", () => {
    expect(opening("Kya unhone real users ke saath kaam kiya hai?")).toMatch(/^Haan, research mein:.*30\+.*users nahi/);
    expect(opening("क्या उन्होंने असली यूज़र के साथ काम किया है?")).toMatch(/^हाँ, रिसर्च में:.*30\+/);
  });
  it.each(["Has he used SQL?", "Has he worked with SQL?", "Is he good with SQL?", "Does he have SQL experience?"])("“%s” starts like “Can he write SQL?”", (q) => {
    if (/good/.test(q)) return expect(opening(q)).not.toMatch(/^Yes/); // the site gives no level
    expect(opening(q)).toBe(opening("Can he write SQL?"));
    expect(opening(q)).toMatch(/^Yes\. SQL is on his CV/);
  });
  it.each(["Which AI models has he used?", "What AI models does he use?", "Which LLMs has he worked with?", "Which AI tools does he use?", "Has he used ChatGPT?", "Does he use Claude?", "Has he used Gemini?"])("“%s” names them first", (q) =>
    expect(opening(q)).toMatch(/^(Yes\. )?He tested ChatGPT and Gemini answers in SehatBench, and he builds with Claude Code and Codex\./));
  it.each(["Why should I not hire him?", "Why shouldn't I hire him?", "Why not hire him?", "Reasons not to hire Gaurav", "What could go wrong if I hire him?"])("“%s” gives the gaps first", (q) => {
    const a = ask(q);
    expect(a.topic).toBe("gaps");
    expect(a.text.split("\n").slice(0, 2).join(" ")).toMatch(/gaps.*hasn't held a product manager title/i);
  });
  it("“Why should I hire him?” keeps its own answer", () => expect(ask("Why should I hire him?").topic).toBe("whyHire"));
  it.each(["What did he learn from failure?", "Tell me about a failure", "Has he ever failed?", "What was his biggest mistake?", "What went wrong in his projects?"])("“%s”", (q) => {
    const a = ask(q);
    expect(a.kind).toBe("answer");
    expect(a.text).toMatch(/SehatBench/); expect(a.text).toMatch(/all 10 .*false alarms/i); expect(a.text).toMatch(/five of the six/);
    expect(a.text).toMatch(/CareConnect/);
    expect(a.links.map((l) => l.to)).toEqual(expect.arrayContaining(["/projects/sehatbench", "/projects/careconnect"]));
  });
  it.each(["Tell me about a time he changed his mind", "When did he change his mind?", "Has he ever changed his mind?", "Has he ever pivoted?", "Unhone kab apna mann badla?"])("“%s”", (q) => {
    const a = ask(q);
    expect(a.kind).toBe("answer");
    expect(a.text).toMatch(/CareConnect/); expect(a.text).toMatch(/marketplace/);
    expect(a.text).toMatch(/SehatBench/);
  });
});

describe("what he is learning", () => {
  it.each(["Is he learning agentic AI?", "What is he learning now?"])("%s", (q) =>
    expect(ask(q).text).toBe("He is learning agentic AI and generative AI now. AI is a vast field and nobody learns all of it, so he learns one part properly, builds with it, and keeps going."));
});

describe("answers carry things, not only text", () => {
  it("every proof an answer names exists, and every proof has a place on the site", () => {
    for (const q of ["Tell me about CareConnect", "What is SehatBench?", "Tell me about GharGyaan", "What is Nexus?", "Tell me about Aaroh", "What is ProofFlow?", "Has he written a PRD?", "Do his products have users?"]) {
      const a = ask(q);
      expect(a.proof?.length, q).toBeGreaterThan(0);
      a.proof!.forEach((id) => expect(proof(id).id).toBe(id));
    }
    for (const p of PROOF) expect(placeOf(p.id), p.id).toMatch(/^\//);
  });

  it("compares two products with the same facts side by side", () => {
    const c = ask("Compare CareConnect and SehatBench").compare!;
    expect(c.names).toEqual(["CareConnect", "SehatBench"]);
    expect(c.rows.map((r) => r[0])).toEqual(["Stage", "Problem", "His part, in his words", "Result", "Proof", "Try it"]);
    for (const [, a, b] of c.rows) { expect(a.trim()).not.toBe(""); expect(b.trim()).not.toBe(""); }
    const n = ask("Compare Nexus and Aaroh").compare!;
    expect(n.rows.find((r) => r[0] === "Result")![1]).toBe("No result yet. It's a prototype in demo mode.");
    for (const [, x, y] of n.rows) expect(`${x} ${y}`).not.toMatch(/Not recorded here/);
  });
  it("“compare” without two names asks which two; “match a job” asks for the job", () => {
    expect(ask("Compare two products").tool).toBe("compare");
    expect(ask("Compare CareConnect").tool).toBe("compare");
    expect(ask("Match a job").tool).toBe("job");
    expect(ask("Can you check my job description?").tool).toBe("job");
  });
});

describe("matching a job", () => {
  it("says how well each match can be shown, and a role on his word is never called proof", () => {
    const [m] = checkFit("- Run user interviews with customers every week");
    expect(m.level).toBe("work");
    const role = m.links.find((l) => l.to.startsWith("/experience/research-expert"))!;
    expect(role.label).toMatch(/Research Expert/);
    expect(role.proof).toBe("word");
    for (const l of checkFit("- Write PRDs\n- Test LLM features before launch\n- Build dashboards for the team").flatMap((x) => x.links)) expect(["public", "request", "word", "unproven"]).toContain(l.proof);
  });
});

describe("\"What is …?\" says what it is before where it stands", () => {
  it.each([
    ["What is CareConnect?", /^CareConnect: “A shared care record for the first 30 days after hospital\.” Status: MVP, no users yet/],
    ["What is SehatBench?", /^SehatBench: “An open safety test for wellness AI/],
    ["What is Aaroh?", /^Aaroh: “A wellness guide that explains why, and never diagnoses\.” Status: /],
  ])("%s", (q, first) => expect(opening(q)).toMatch(first));
});

describe("an answer is called checked only when it is one", () => {
  it.each(["What car does he drive?", "asdf qwer", "What does he think of cricket?"])("“%s” has no “Checked answer” label", (q) => {
    const a = ask(q);
    expect(a.text).toMatch(q === "asdf qwer" ? /^I didn't understand/ : /don't have checked information/);
    expect(tagOf(a)).toBe("");
  });
  it("an answer keeps its label", () => {
    expect(tagOf(ask("Can he join immediately?"))).toBe("Checked answer");
    expect(tagOf(ask("How many users does Aaroh have, and what revenue?"))).toBe("");
  });
});

describe("a selection is extended to whole words", () => {
  it.each([
    ["before any AI, 21 emergency ", "rul", "es run", ["", "es"]], ["wo", "rds here", " and", ["wo", ""]], ["", "21 emergency rules", " run", ["", ""]],
    ["it doe", "sn", "'t work", ["doe", "'t"]], ["hos", "pital, ", "then", ["hos", ""]], ["असली ", "यूज़", "र के", ["", "र"]],
  ])("%s[%s]%s", (before, picked, after, want) => expect(cutOff(before, picked, after)).toEqual(want));
});
