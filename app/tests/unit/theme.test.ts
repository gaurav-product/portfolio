import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { THEME_EARLY_SCRIPT, THEME_COLOR } from "~/lib/theme";
import { fieldFor } from "~/lib/field";

/* Final look: one design, two lights. Reads the named colours from the stylesheet, so the numbers here can't drift. */
const css = fs.readFileSync("src/app.css", "utf8");
const block = (sel: string) => { const i = css.indexOf(sel + " {"); expect(i, sel).toBeGreaterThan(-1); return css.slice(i, css.indexOf("\n}", i)); };
const vars = (b: string) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const light = vars(block(":root, .on-paper")), dark = vars(block('html[data-theme="dark"], .space, body:has(.space:not([data-past-top])) :is(.site-top, .site-nav)'));

type C = [number, number, number, number];
const parse = (c: string): C => {
  if (c.startsWith("#")) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).concat(1) as C;
  const [r, g, b, a = "1"] = c.match(/[\d.]+/g)!; return [+r, +g, +b, +a];
};
const over = (top: C, under: C): C => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) as C;
const lum = (c: C) => { const [r, g, b] = c.slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: C, b: C) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const [mode, t] of [["light", light], ["dark", dark]] as const) {
  describe(`${mode} colours`, () => {
    const base = parse(t["color-bg"]);
    const cards = ["sage", "lilac", "sand", "mist", "stone"].map((n) => `card-${n}`);
    const tints = Object.entries(t).filter(([k]) => /^tint-/.test(k)).map(([, v]) => v);
    it("text reads at 4.5 on the base, the sheets, the colour field and every project card", () => {
      const grounds = [t["color-bg"], t["color-surface"], t["color-raise"], ...cards.map((c) => t[c]), ...tints];
      expect(tints.length).toBeGreaterThanOrEqual(15);
      for (const g of grounds) for (const c of ["color-ink", "color-ink-soft", "color-muted"]) expect(ratio(parse(t[c]), over(parse(g), base)), `${c} on ${g}`).toBeGreaterThanOrEqual(4.5);
    });
    it("words that have not filled yet still read at 4.5 on the base", () => expect(ratio(parse(t["color-unread"]), base)).toBeGreaterThanOrEqual(4.5));
    it("status colours read at 4.5 and the focus ring at 3", () => {
      for (const c of ["color-good", "color-amber", "color-red"]) expect(ratio(parse(t[c]), base), c).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["color-focus"]), base)).toBeGreaterThanOrEqual(3);
    });
    it("the main button reads", () => expect(ratio(parse(t["color-green-ink"]), parse(t["color-green"]))).toBeGreaterThanOrEqual(4.5));
    it("text on glass reads over a black button, a white sheet and the green line", () => {
      for (const under of ["#121613", "#FFFFFF", "#B7FF35", "#F1F4F0"]) for (const g of ["glass-1", "glass-2"])
        expect(ratio(parse(t["color-ink"]), over(parse(t[g]), parse(under))), `${g} over ${under}`).toBeGreaterThanOrEqual(4.5);
    });
  });
}

describe("theme", () => {
  it("the early script knows the same two base colours as the stylesheet", () => {
    expect(light["color-bg"]).toBe(THEME_COLOR.light); expect(dark["color-bg"]).toBe(THEME_COLOR.dark);
  });
  it("follows the device first, then the remembered press", () => {
    const run = (stored: string | null, deviceDark: boolean) => {
      const html = { dataset: {} as Record<string, string>, classList: { add() {} } };
      new Function("document", "localStorage", "matchMedia", THEME_EARLY_SCRIPT)(
        { documentElement: html, querySelector: () => null }, { getItem: () => stored }, () => ({ matches: deviceDark }));
      return html.dataset.theme;
    };
    expect(run(null, true)).toBe("dark"); expect(run(null, false)).toBe("light");
    expect(run("light", true)).toBe("light"); expect(run("dark", false)).toBe("dark"); expect(run("nonsense", false)).toBe("light");
  });
  it("each group of pages has its own tints", () => {
    expect(["/", "/demos", "/projects", "/projects/careconnect", "/ai-lab", "/skills", "/proof", "/about", "/experience/", "/contact", "/recruiter", "/case-studies", "/product-thinking", "/writing/the-teardown"].map(fieldFor))
      .toEqual(["home", "home", "work", "work", "ai", "ai", "ai", "about", "about", "about", "about", "read", "read", "read"]);
  });
});
