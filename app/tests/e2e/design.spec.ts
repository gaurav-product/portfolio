import { test, expect } from "@playwright/test";

// Design add-on, per-page rules: at most ten text styles, no text under 15 px, no green text or
// icons on paper (green is only the highlighter there), at most one main button per section,
// and the paper-first look (paper pages and black product pages).
const PAGES: [string, "paper" | "dark"][] = [
  ["/", "paper"], ["/experience", "paper"], ["/about", "paper"], ["/contact", "paper"], ["/research", "paper"],
  ["/projects/careconnect", "paper"], ["/projects", "dark"],
];

for (const [url, tone] of PAGES) {
  test(`${url} follows the design rules`, async ({ page }) => {
    await page.addInitScript(() => { try { localStorage.setItem("gos-intro-seen", "1"); sessionStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } });
    await page.goto(url);
    await expect(page.locator("html")).toHaveClass(new RegExp(`tone-${tone}`));
    const r = await page.evaluate(() => {
      const visible = (el: Element) => { const cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden" && el.getClientRects().length > 0; };
      const styles = new Set<string>(); const small: string[] = []; const greenOnPaper: string[] = [];
      const onPaper = (el: Element) => (el.closest(".tone-paper, .tone-dark, .paper")?.matches(".tone-paper, .paper")) ?? false;
      for (const el of document.querySelectorAll("header *, main *, footer *")) {
        if (!visible(el) || el.closest("[aria-hidden='true'], .screen, svg.oz, .oz-launch")) continue;
        const cs = getComputedStyle(el);
        const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
        if (hasText) {
          styles.add([cs.fontFamily.split(",")[0], cs.fontSize, cs.fontWeight].join(" "));
          if (parseFloat(cs.fontSize) < 15 && !el.closest(".sr-only")) small.push(`${el.tagName} ${cs.fontSize} "${el.textContent!.trim().slice(0, 30)}"`);
        }
        if (onPaper(el) && (hasText || el.tagName === "svg") && /rgb\(183, 255, 53/.test(cs.color)) greenOnPaper.push(`${el.tagName} "${el.textContent!.trim().slice(0, 30)}"`);
      }
      const mainButtons: string[] = [];
      for (const s of document.querySelectorAll("main section")) {
        const n = [...s.querySelectorAll(":scope a, :scope button")].filter((b) => {
          if (!visible(b) || b.closest("section") !== s) return false;
          const bg = getComputedStyle(b).backgroundColor;
          const paper = onPaper(b);
          return paper ? bg === "rgb(8, 11, 9)" : bg === "rgb(183, 255, 53)";
        }).length;
        if (n > 1) mainButtons.push(`${s.getAttribute("aria-labelledby") ?? s.id ?? "section"}: ${n}`);
      }
      return { styles: [...styles], small, greenOnPaper, mainButtons };
    });
    expect(r.styles.length, r.styles.join("\n")).toBeLessThanOrEqual(10);
    expect(r.small).toEqual([]);
    expect(r.greenOnPaper).toEqual([]);
    expect(r.mainButtons).toEqual([]);
  });
}
