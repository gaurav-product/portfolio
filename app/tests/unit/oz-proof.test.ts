import { describe, it, expect } from "vitest";
import { answerLocally } from "~/guide/brain/local";
import { replyLang } from "~/guide/lang";
import type { GuideReply } from "~/guide/brain/types";
import { PROOF } from "~/content/proof";
import { certCount } from "~/content/certificates";

/** Proof prompt, section 8: Oz answers these five from the proof file, each with a link. */
const ask = (q: string, topic?: string): GuideReply => answerLocally(q, replyLang(q, "auto"), topic);
const unproven = PROOF.filter((p) => p.label === "unproven");

describe("Oz answers from the proof file", () => {
  it.each([
    ["What AI work has he done?", ["SehatBench", "GharGyaan", "Composio", "My own check of 8 apps is still to do"], "/ai-lab"],
    ["Did AI write this?", ["Claude Code and Codex write most of the code", "I choose the problem"], "/ai-lab"],
    ["Which claims are not proven?", [...unproven.map((p) => p.claim.split(":")[0]), "My word"], "/proof"],
    ["Show me his certificates", ["iHUB DivyaSampark", "MSTIH-FRPM2611050", "Anthropic", String(certCount)], "/proof"],
    ["What are Claude skills?", ["written method", "Claim checker", "Release check"], "/ai-lab#skills"],
  ])("%s", (q, has, link) => {
    const a = ask(q);
    expect(a.kind).toBe("answer");
    for (const h of has) expect(a.text).toContain(h);
    expect(a.links.map((l) => l.to)).toContain(link);
  });

  it("never calls a participation a win, or shows the hidden certificate", () => {
    const a = ask("Show me his certificates");
    expect(a.text).not.toMatch(/winner|finalist|Build with Codex certificate/i);
  });

  it("the not-proven answer counts the labels from the proof file", () => {
    const a = ask("Which claims are not proven?");
    expect(a.text).toContain(`${unproven.length} `);
    expect(a.text).toContain(`${PROOF.filter((p) => p.label === "word").length} `);
  });

  it("“Claude skills” is not the CV skills answer", () => {
    expect(ask("What are Claude skills?").text).not.toMatch(/Requirements gathering/);
  });

  it.each([
    ["AI ne kya kaam kiya hai unhone?", "hinglish"],
    ["क्या यह AI ने लिखा है?", "hi"],
    ["Unke certificates dikhao", "hinglish"],
  ])("%s is answered in the asker's language", (q, lang) => {
    const a = ask(q);
    expect(a.kind).toBe("answer");
    expect(a.lang).toBe(lang);
  });
});
