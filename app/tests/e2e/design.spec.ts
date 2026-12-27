import { test, expect } from "@playwright/test";

// Design add-on, per-page rules: at most ten text styles, no text under 15 px, no green text or
// icons (green is only the marker line and one small dot), and at most one main button per section, in light and dark.
const PAGES = ["/", "/experience", "/about", "/contact", "/case-studies", "/research/12", "/projects/careconnect", "/projects"];

for (const url of PAGES) for (const light of ["light", "dark"] as const) {
  test(`${url} follows the design rules, ${light}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: light });
    await page.addInitScript(() => { try { localStorage.setItem("gos-intro-seen", "1"); sessionStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } });
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("data-theme", light);
    const r = await page.evaluate(() => {
      const visible = (el: Element) => { const cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden" && el.getClientRects().length > 0; };
      const styles = new Set<string>(); const small: string[] = []; const greenText: string[] = [];
      for (const el of document.querySelectorAll(".site-top *, .site-nav *, main *, footer *")) {
        if (!visible(el) || el.closest("[aria-hidden='true'], .screen, svg.oz, .oz-launch")) continue;
        const cs = getComputedStyle(el);
        const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
        if (hasText) {
          styles.add([cs.fontFamily.split(",")[0], cs.fontSize, cs.fontWeight].join(" "));
          if (parseFloat(cs.fontSize) < 15 && !el.closest(".sr-only")) small.push(`${el.tagName} ${cs.fontSize} "${el.textContent!.trim().slice(0, 30)}"`);
        }
        if ((hasText || el.tagName === "svg") && /rgb\(183, 255, 53/.test(cs.color)) greenText.push(`${el.tagName} "${el.textContent!.trim().slice(0, 30)}"`);
      }
      // the main button colour of this light, as the browser writes it
      const probe = document.body.appendChild(document.createElement("i")); probe.style.background = "var(--color-green)";
      document.documentElement.style.setProperty("--test-main", getComputedStyle(probe).backgroundColor); probe.remove();
      const mainButtons: string[] = [];
      for (const s of document.querySelectorAll("main section, main .stack-card")) {
        const n = [...s.querySelectorAll(":scope a, :scope button")].filter((b) => {
          if (!visible(b) || b.closest("section, .stack-card") !== s) return false;
          const bg = getComputedStyle(b).backgroundColor;
          return bg === getComputedStyle(document.documentElement).getPropertyValue("--test-main");
        }).length;
        if (n > 1) mainButtons.push(`${s.getAttribute("aria-labelledby") ?? s.id ?? "section"}: ${n}`);
      }
      return { styles: [...styles], small, greenText, mainButtons };
    });
    expect(r.styles.length, r.styles.join("\n")).toBeLessThanOrEqual(10);
    expect(r.small).toEqual([]);
    expect(r.greenText).toEqual([]);
    expect(r.mainButtons).toEqual([]);
  });
}

// Every visible text is one of the ten styles, as the browser sets it: size, weight and letter spacing together.
// Bold words, labels and buttons are the lead, body or small style at 600; code has its own size.
const TYPE_PAGES = [...PAGES, "/ai-lab", "/skills", "/proof", "/demos", "/recruiter", "/product-thinking", "/fit", "/writing/the-teardown", "/projects/nexus", "/experience/lybl", "/nowhere"];
for (const url of TYPE_PAGES) test(`${url} uses only the ten text styles`, async ({ page }) => {
  await page.goto(url);
  const odd = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("span")), allowed = new Set<string>();
    const key = (cs: CSSStyleDeclaration, w = cs.fontWeight) => { const px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0; return `${px.toFixed(1)} / ${w} / ${(ls / px).toFixed(3)}`; };
    const css = document.documentElement;
    for (const n of ["hero", "title", "section", "statement", "card", "lead", "body", "small", "number", "sheet", "code"]) {
      const v = (k: string) => getComputedStyle(css).getPropertyValue(`--text-${n}--${k}`).trim();
      probe.style.cssText = `font-size: var(--text-${n}); font-weight: ${v("font-weight") || 400}; letter-spacing: ${v("letter-spacing") || 0}`;
      const cs = getComputedStyle(probe);
      allowed.add(key(cs)); if (["lead", "body", "small", "code"].includes(n)) allowed.add(key(cs, "600"));
    }
    probe.remove();
    const out = new Set<string>();
    for (const el of document.querySelectorAll(".site-top *, .site-nav *, main *, footer *")) {
      if (!el.getClientRects().length || el.closest(".sr-only, svg, [lang=hi]") || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
      const cs = getComputedStyle(el), k = key(cs);
      // effect 6, the one that changes a weight: light at rest, bold under the pointer. Its size and spacing are still a style's own
      if (el.matches(".weigh") && ["560", "680"].includes(cs.fontWeight) && [...allowed].some((a) => a.replace(/ \d+ /, " ") === k.replace(/ \d+ /, " "))) continue;
      // effect 7, once on the site: a word in my note's font and weight, inside a section title
      if (el.matches(".story-title .on-note") && cs.fontWeight === "480" && Math.abs(parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) + 0.015) < 0.001) continue;
      if (cs.visibility !== "hidden" && !allowed.has(k)) out.add(`${k}  ${el.tagName} "${el.textContent!.trim().slice(0, 40)}"`);
    }
    return [...out];
  });
  expect(odd).toEqual([]);
});

// Paper pictures (2.1): pages with their own paper object show it; no dark 3D render sits on a paper header.
for (const url of ["/experience", "/case-studies", "/ai-lab", "/contact"]) {
  test(`${url} shows its paper scene and no dark render`, async ({ page }) => {
    await page.goto(url);
    const img = page.getByTestId("hero-scene").locator("img:visible");
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    expect(await img.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(/\/scenes\/[a-z-]+-(light|dark)\.webp$/);
    await expect(page.locator("header [data-cinematic]")).toHaveCount(0);
  });
}

// No words in capitals on paper pages (design add-on): status labels keep their words, in sentence case.
for (const url of ["/", "/projects/careconnect", "/case-studies", "/about", "/recruiter", "/ai-lab"]) {
  test(`${url} has no label written in capitals`, async ({ page }) => {
    await page.goto(url);
    const caps = await page.locator("main").evaluate((m) => {
      const out: string[] = [];
      const walk = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if ((n.parentElement?.closest("code, pre, [aria-hidden=true]"))) continue;
        // two or more capital words in a row that are not a known short form
        for (const hit of n.textContent!.match(/\b[A-Z]{3,}(?:[ ·,/-]+[A-Z]{2,})+\b/g) ?? []) if (hit.split(/[ ·,/-]+/).some((w) => w.length > 3)) out.push(hit);
      }
      return out;
    });
    expect(caps).toEqual([]);
  });
}
