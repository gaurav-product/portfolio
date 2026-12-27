// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { textIn } from "~/guide/GuideRoot";

const box = { left: 10, top: 10, width: 80, height: 80, right: 90, bottom: 90, x: 10, y: 10, toJSON: () => ({}) } as DOMRect;
const original = document.elementsFromPoint;
afterEach(() => { (document as { elementsFromPoint?: unknown }).elementsFromPoint = original; document.body.innerHTML = ""; });

describe("Oz stepping aside (textIn)", () => {
  it("does not throw and finds nothing when the browser has no elementsFromPoint", () => {
    (document as { elementsFromPoint?: unknown }).elementsFromPoint = undefined;
    expect(() => textIn(box, null)).not.toThrow();
    expect(textIn(box, null)).toBe(false);
  });

  it("finds text under Oz when elementsFromPoint exists", () => {
    document.body.innerHTML = "<p id='t'>Some text</p>";
    const p = document.getElementById("t")!;
    document.elementsFromPoint = () => [p];
    const lines = Range.prototype.getClientRects;
    Range.prototype.getClientRects = () => [box] as unknown as DOMRectList;
    expect(textIn(box, null)).toBe(true);
    // the empty end of a line does not count: only its words do
    Range.prototype.getClientRects = () => [{ ...box, left: 200, right: 300, top: 10, bottom: 30 }] as unknown as DOMRectList;
    expect(textIn(box, null)).toBe(false);
    Range.prototype.getClientRects = lines;
  });

  it("ignores Oz's own parts", () => {
    document.body.innerHTML = "<div id='oz'><p>Hi</p></div>";
    const oz = document.getElementById("oz")!;
    document.elementsFromPoint = () => [oz.firstElementChild!];
    expect(textIn(box, oz)).toBe(false);
  });
});
