import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { menuPlace } from "~/content/nav";
import { Rise, Fill, Count, splitWords, wordGap } from "~/motion/effects";
import { ease, part } from "~/motion/scroll";
import { OPEN_NOW } from "~/content/home";
import { cardColor } from "~/content/project-color";

describe("menu", () => {
  it("knows which place a page belongs to", () => {
    expect(["/", "/projects/", "/projects/nexus", "/ai-lab", "/about", "/experience", "/proof", "/projects-old"].map(menuPlace)).toEqual([null, 0, 0, 1, 2, 3, 3, 3]);
  });
});

describe("effects", () => {
  it("the whole text is in the HTML before any script runs, and nothing is held back", () => {
    const t = "I turn research into products you can try.";
    const plain = (h: string) => h.replace(/<[^>]+>/g, "").replace(/\u00A0|&nbsp;/g, " ");
    const rise = renderToString(<Rise>{t}</Rise>);
    expect(plain(rise)).toBe(t); expect(rise).toContain(`aria-label="${t}"`); expect(rise).not.toContain("data-wait");
    expect(renderToString(<Fill>{t}</Fill>)).toContain(`<span class="sr-only">${t}</span>`);
    expect(plain(renderToString(<Count to={160} />))).toBe("160160"); // once for screen readers, once drawn
  });
  it("no title ends with one word alone", () => expect(splitWords("Three you can open now").at(-1)).toBe("open\u00A0now"));
  it("scroll helpers stay between 0 and 1", () => { expect(part(0.2, 0.3, 0.5)).toBe(0); expect(part(0.4, 0.3, 0.5)).toBeCloseTo(0.5); expect(ease(0)).toBe(0); expect(ease(1)).toBe(1); });
});

it("every piece of work has one card colour, and the five main ones keep theirs", () => {
  const main = { careconnect: "sage", nexus: "lilac", ghargyaan: "sand", sehatbench: "mist", proofflow: "stone" };
  for (const [slug, color] of Object.entries(main)) expect(cardColor(slug)).toBe(color);
  // the colour comes from one list only: no page sets its own
  for (const c of OPEN_NOW) expect(c).not.toHaveProperty("color");
});

it("a title of any length has settled after 1.2 seconds", () => {
  for (const words of [1, 2, 8, 9, 14, 20]) expect(wordGap(words) * (words - 1) + 800, `${words} words`).toBeLessThanOrEqual(1200);
  expect(wordGap(8)).toBe(55);
});
