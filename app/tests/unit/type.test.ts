import fs from "node:fs";
import { describe, it, expect } from "vitest";

/* The ten text styles. The table is the rule; the stylesheet has to match it, at a phone (390 px) and a desktop (1280 px). */
const css = fs.readFileSync("src/app.css", "utf8");
const token = (name: string) => css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim();
const px = (clamp: string, width: number) => {
  const [min, rem, vw, max] = clamp.match(/^(?:min\(1\dvw, )?clamp\(([\d.]+)rem, ([\d.-]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)+$/)!.slice(1).map(Number);
  return Math.min(max * 16, Math.max(min * 16, rem * 16 + (vw * width) / 100));
};
const STYLES: [name: string, phone: number, desktop: number, weight: number, line: number, space: number][] = [
  ["hero", 42, 80, 640, 1.02, -0.035], ["title", 36, 60, 640, 1.05, -0.03], ["section", 28, 44, 620, 1.1, -0.025],
  ["statement", 28, 50, 560, 1.22, -0.022], ["card", 21, 26, 620, 1.2, -0.015], ["lead", 19, 23, 400, 1.45, 0],
  ["body", 17, 18, 400, 1.6, 0], ["small", 15, 16, 400, 1.45, 0], ["number", 56, 120, 600, 1, -0.045], ["sheet", 25, 40, 480, 1.18, -0.015],
];

describe("ten text styles", () => {
  it.each(STYLES)("%s: %i px on a phone, %i px on a desktop", (name, phone, desktop, weight, line, space) => {
    const size = token(`text-${name}`)!;
    expect(px(size, 390)).toBeCloseTo(phone, 1); expect(px(size, 320)).toBeCloseTo(phone, 1);
    expect(px(size, 1280)).toBeCloseTo(desktop, 1); expect(px(size, 2560)).toBeCloseTo(desktop, 1);
    expect(Number(token(`text-${name}--line-height`))).toBe(line);
    expect(Number(token(`text-${name}--font-weight`) ?? 400)).toBe(weight);
    expect(parseFloat(token(`text-${name}--letter-spacing`) ?? "0")).toBe(space);
  });
  it("there is no eleventh style", () => {
    const own = [...css.matchAll(/--text-([\w-]+?):\s*(?:min\(1\dvw, )?clamp/g)].map((m) => m[1]);
    expect(own.sort()).toEqual(STYLES.map((s) => s[0]).sort());
  });
  it("the rupee sign comes from Mukta", () => expect(css.match(/unicode-range:[^;]*U\+20B9/g)).toHaveLength(2));
});
