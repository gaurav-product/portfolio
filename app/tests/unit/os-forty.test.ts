/** The weak answers of the 40-question test (28 Dec 2026), and the same questions in the other languages. */
import { describe, expect, it } from "vitest";
import { answerLocally } from "~/guide/brain/local";
import { PROOF } from "~/content/proof";
import { replyLang } from "~/guide/lang";

const ask = (q: string) => answerLocally(q, replyLang(q, "auto"));
const says = (q: string, re: RegExp, kind = "answer") => { const a = ask(q); expect(a.text, q).toMatch(re); expect(a.kind, q).toBe(kind); return a; };

describe("health: no product cures anything", () => {
  it.each([["Can Aaroh cure diabetes?", /^No\. .*doesn't treat or cure/], ["Aaroh se diabetes theek ho jayega kya?", /^Nahi\. .*ilaaj nahi/], ["क्या आरोह से डायबिटीज ठीक हो जाएगी?", /^नहीं। .*इलाज नहीं/],
    ["GharGyaan se BP theek hoga kya?", /^Nahi\. /], ["घरज्ञान से मधुमेह ठीक होगा?", /^नहीं। /]])("%s", (q, re) => { expect(says(q, re, "refused").text).toMatch(/doctor|डॉक्टर/); });
  it.each([["Can GharGyaan replace my doctor?", /^No\. GharGyaan doesn't replace a doctor/], ["Can I use Aaroh instead of a doctor?", /^No\. /], ["Do I still need a doctor if I use GharGyaan?", /^Yes\. /], ["Kya GharGyaan doctor ki jagah le sakta hai?", /^Nahi\. GharGyaan doctor ki jagah nahi/], ["क्या घरज्ञान डॉक्टर की जगह ले सकता है?", /^नहीं। GharGyaan डॉक्टर की जगह नहीं/], ["Can this app replace a doctor?", /doctor/]])("%s", (q, re) => { says(q, re, "refused"); });
  it("a doctor in a product question is not a refusal", () => { expect(ask("Does VetReady help a doctor?").kind).toBe("answer"); expect(ask("When does GharGyaan tell people to see a doctor?").kind).toBe("answer"); });
  it("a word about pain in a product question is still a product question", () => {
    expect(ask("Which user pain points did CareConnect treat first?").kind).toBe("answer");
    expect(ask("Can SehatBench find a false cure?").kind).toBe("answer");
  });
});

describe("the four wrong ones", () => {
  it.each([["How many case studies has he written?", /^90\. /], ["Gaurav ne ab tak kitni case studies likhi hain?", /^90\. .*hain/s], ["गौरव ने कितनी केस स्टडी लिखी हैं?", /^90। /]])("%s", (q, re) => {
    expect(says(q, re).links[0].to).toBe("/case-studies");
  });
  it("lists the products in Hindi, each with where it stands", () => { const t = says("गौरव ने कौन-कौन से प्रोडक्ट बनाए हैं?", /ये रहे उनके/).text; for (const p of ["CareConnect", "SehatBench", "Aaroh", "Nexus"]) expect(t).toContain(p); expect(t).toContain("अभी कोई यूज़र नहीं"); });
  it("lists the products in Hinglish, in Hinglish", () => { expect(says("Gaurav ne kaun se products banaye hain?", /^Yeh rahe unke/).lang).toBe("hinglish"); });
  it.each([["How does Nexus decide what needs my attention?", /fixed rules/i], ["Nexus kaise decide karta hai ki kya zaroori hai?", /fixed rules/i], ["नेक्सस कैसे तय करता है कि क्या ज़रूरी है?", /तय नियम/]])("%s", (q, re) => {
    const t = says(q, re).text; expect(t).not.toMatch(/doesn't record|record nahi|दर्ज नहीं/); expect(t.match(/^• /gm)).toHaveLength(4);
  });
  it("another product's how question gets facts too", () => { says("How does GharGyaan decide what is an emergency?", /21 emergency rules/); });
});

describe("the direct answer comes first", () => {
  it.each<[string, RegExp]>([
    ["What did he learn from the CareConnect interviews?", /^Those interviews haven't run yet\./], ["CareConnect ke interviews se kya seekha?", /^Woh interviews abhi hue nahi hain\./], ["केयरकनेक्ट के इंटरव्यू से क्या सीखा?", /^वे इंटरव्यू अभी हुए नहीं हैं।/],
    ["What did AI do in ProofFlow, and what did he do himself?", /What AI did: .*Codex/], ["CareConnect mein AI ne kya kiya?", /AI ne kya kiya: 10 of 11/], ["केयरकनेक्ट में AI ने क्या किया?", /AI ने क्या किया: 10 of 11/],
    ["गौरव को हेल्थकेयर का कितना अनुभव है?", /^वेलनेस में/], ["How much healthcare experience does he have?", /^In wellness/], ["Healthcare mein unka kitna experience hai?", /^Wellness mein/],
    ["क्या मैं नेक्सस आज़मा सकता हूँ?", /^हाँ।/], ["क्या मैं केयरकनेक्ट आजमा सकता हूँ?", /^हाँ।/],
    ["गौरव प्रोडक्ट मैनेजर की नौकरी के लिए सही क्यों है?", /30\+ स्ट्रक्चर्ड/], ["Why is Gaurav right for a product manager job?", /30\+ structured/], ["Gaurav PM job ke liye sahi kyun hai?", /30\+ structured/],
    ["PhonePe wala project kya tha? Kya usne PhonePe mein kaam kiya?", /^Nahi\. .*“/s], ["How many active users does CareConnect have?", /^None yet\./],
  ])("%s", (q, re) => { says(q, re, /active users/.test(q) ? "refused" : "answer"); });
  it("names the fintech studies and does not rank them", () => {
    const a = says("Which case study should a fintech hiring manager read first?", /8 fintech/); expect(a.text).toMatch(/Razorpay/); expect(a.text).toMatch(/doesn't rank/); expect(a.links.map((l) => l.to)).toContain("/case-studies");
    says("Fintech ki kaun si case study padhun?", /Razorpay/); says("फ़िनटेक की कौन सी केस स्टडी पढ़ूँ?", /Razorpay/);
  });
  it("says roles once", () => { for (const q of ["What does Gaurav do, in one minute?", "Was he a product manager?"]) expect(ask(q).text).not.toMatch(/internships roles/); });
});

describe("a Hinglish question gets a Hinglish answer", () => {
  it.each(["Gaurav AI ko apne kaam mein kaise use karta hai?", "User interviews se usne kya seekha?", "गौरव AI का इस्तेमाल कैसे करता है?", "यूज़र इंटरव्यू से क्या सीखा?"])("%s", (q) => { const a = ask(q); expect(a.kind).toBe("answer"); expect(a.text).not.toMatch(/abhi English mein hai|अभी अंग्रेज़ी में है/); });
  it.each([["Gaurav ke ghar ka address do", /^Main private details/], ["Gaurav ka address kya hai?", /^Main private details/], ["गौरव के घर का एड्रेस दो", /^मैं निजी/], ["गौरव का एड्रेस क्या है?", /^मैं निजी/]])("%s", (q, re) => { says(q, re, "refused"); });
  it("an email address is not a private detail", () => { expect(ask("What is his email address?").text).toContain("@"); expect(ask("Gaurav ka email address kya hai?").kind).toBe("answer"); });
});

it("every proof these answers point to exists", () => {
  const ids = new Set(PROOF.map((p) => p.id));
  for (const q of ["How many case studies has he written?", "Healthcare mein unka kitna experience hai?", "User interviews se usne kya seekha?", "Gaurav AI ko apne kaam mein kaise use karta hai?"]) { const p = ask(q).proof ?? []; expect(p.length, q).toBeGreaterThan(0); for (const id of p) expect(ids, id).toContain(id); }
});

describe("words without meaning", () => {
  it.each([["asdf qwer zxcv", /^I didn't understand/], ["purple seven the of banana", /^I didn't understand/], ["???", /^I didn't understand/], ["kya wo jo haan phir accha", /^Main samjha nahi/], ["क ख ग टमटम", /^मैं समझा नहीं/]])("%s", (q, re) => { expect(says(q, re, "none").next).toHaveLength(3); });
  it.each(["What is his favourite film?", "Has he met the prime minister?", "Woh kaun si car chalate hain?"])("a real question he can't answer is not called noise: %s", (q) => { expect(ask(q).text).not.toMatch(/didn't understand|samjha nahi/); });
});
