// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { readableUnder } from "~/guide/GuideRoot";

const box = { left: 10, top: 10, width: 80, height: 80, right: 90, bottom: 90, x: 10, y: 10, toJSON: () => ({}) } as DOMRect;
const original = document.elementsFromPoint;
afterEach(() => { (document as { elementsFromPoint?: unknown }).elementsFromPoint = original; document.body.innerHTML = ""; });

describe("Oz stepping aside (readableUnder)", () => {
  it("does not throw and finds nothing when the browser has no elementsFromPoint", () => {
    (document as { elementsFromPoint?: unknown }).elementsFromPoint = undefined;
    expect(() => readableUnder(box, null)).not.toThrow();
    expect(readableUnder(box, null)).toBe(false);
  });

  it("finds text under Oz when elementsFromPoint exists", () => {
    document.body.innerHTML = "<p id='t'>Some text</p>";
    const p = document.getElementById("t")!;
    document.elementsFromPoint = () => [p];
    expect(readableUnder(box, null)).toBe(true);
  });

  it("ignores Oz's own parts", () => {
    document.body.innerHTML = "<div id='oz'><p>Hi</p></div>";
    const oz = document.getElementById("oz")!;
    document.elementsFromPoint = () => [oz.firstElementChild!];
    expect(readableUnder(box, oz)).toBe(false);
  });
});
