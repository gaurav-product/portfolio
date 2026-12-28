import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { CAT_COLOR } from "../../src/content/studyMap";
import { corpus } from "../../src/content/corpus";
import { aiUse } from "../../src/content/ai-use";
import { profile } from "../../src/content/profile";
import { handPose } from "../../src/components/StudyHand";

/** Final look, step 7: every other page. */
const css = fs.readFileSync("src/app.css", "utf8");
const light = css.slice(css.indexOf(":root, .on-paper {"), css.indexOf('html[data-theme="dark"], .space')), dark = css.slice(css.indexOf('html[data-theme="dark"], .space'));
const value = (block: string, name: string) => new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, "i").exec(block)?.[1] ?? `${name} missing`;
const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("topic colours", () => {
  it("every topic has one, as a named colour that follows the light", () => {
    expect(Object.keys(CAT_COLOR).sort()).toEqual(Object.keys(corpus.categories).sort());
    for (const c of Object.values(CAT_COLOR)) expect(c).toMatch(/^var\(--cat-[a-z0-9]+\)$/);
  });
  it("each can be seen on the page and on a card, in both lights", () => {
    for (const [mode, block] of [["light", light], ["dark", dark]] as const) for (const [topic, ref] of Object.entries(CAT_COLOR)) {
      const c = value(block, ref.slice(4, -1));
      for (const on of ["--color-bg", "--color-surface"]) expect(contrast(c, value(block, on)), `${topic} on ${on}, ${mode}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("words", () => {
  it("what I did on the case studies, in my words", () => {
    expect(aiUse("90-day-case-studies").me).toBe("I chose the products, set the format and the rules for sources, and checked the results.");
  });
  it("the CV's top line says what the site says", () => {
    expect(profile.cvHeadline).toBe("AI and product");
    expect(profile.heroSupport.startsWith(profile.cvHeadline)).toBe(true);
  });
});

describe("the hand of study covers", () => {
  it("is open at the top of the page and closes as the page scrolls", () => {
    expect(handPose(0, 800)).toBe(1);
    expect(handPose(300, 800)).toBeLessThan(handPose(100, 800));
    expect(handPose(2000, 800)).toBeCloseTo(0.12);
  });
});

describe("the browser icon and the share pictures", () => {
  it("the icon has a dark version, one green dot, and none of the old green", () => {
    const svg = fs.readFileSync("public/favicon.svg", "utf8");
    expect(svg).toContain("prefers-color-scheme: dark");
    expect(svg.match(/#B7FF35/g)).toHaveLength(1);
    expect(svg).toMatch(/<circle[^>]*#B7FF35/);
  });
  it("the share picture uses the site's colours, not the old paper", () => {
    const t = fs.readFileSync("scripts/og-template.mjs", "utf8");
    expect(t).not.toMatch(/#F4F7F4|#080B09|#4B534D/);
  });
});
