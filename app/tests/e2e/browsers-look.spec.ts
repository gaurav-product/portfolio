import { test, expect, type Page } from "@playwright/test";

/* The owner's fixes to the look (Stage A), in every browser, light and dark, at 390 and 1280 px. */
const shot = (p: Page, project: string, name: string) => p.screenshot({ path: `reports/browsers/look/${project}-${name}.png` });
const fold = async (p: Page, x: number) => { await p.evaluate((x) => { const s = document.querySelector<HTMLElement>(".fold")!; scrollTo(0, x * (s.offsetHeight - innerHeight)); return new Promise<void>((done) => { let n = 0; const next = () => (++n > 3 ? done() : requestAnimationFrame(next)); requestAnimationFrame(next); }); }, x); await p.waitForTimeout(60); }; // three real frames: a browser without a graphics card is slow
const see = (p: Page) => p.evaluate(() => {
  const css = (s: string) => getComputedStyle(document.querySelector(s)!);
  return { m: Number(css(".fold-sheet").getPropertyValue("--m")), lens: css(".loupe").visibility === "visible" && Number(css(".loupe").opacity) > 0,
    paper: css(".fold-pan[data-pan='1']").visibility === "visible", phone: css(".fold-phone").visibility === "visible",
    solid: css(".fold-pan[data-pan='1']").opacity === "1" && css(".fold-phone").opacity === "1" && css(".fold-sheet").opacity === "1" };
});

for (const w of [390, 1280]) for (const colorScheme of ["light", "dark"] as const) test.describe(`${w} px, ${colorScheme}`, () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "webkit-phone" && w > 390, "a phone screen");
    await page.addInitScript(() => sessionStorage.setItem("oz-nudged", "1"));
    await page.setViewportSize({ width: w, height: w < 500 ? 844 : 800 }); await page.emulateMedia({ colorScheme });
  });
  const name = (n: string) => `${n}-${w}-${colorScheme}`;

  test("the lens starts on words, reads the finding, leaves; then the paper turns into a solid phone", async ({ page }, info) => {
    await page.goto("/"); await page.waitForTimeout(500);
    const start = await page.evaluate(() => {
      const l = document.querySelector(".loupe")!.getBoundingClientRect(), r = document.createRange();
      r.selectNodeContents(document.querySelector(".fold-pan .text-sheet")!.firstChild!);
      const t = r.getClientRects()[0], x = l.left + l.width / 2, y = l.top + l.height / 2;
      return { onWords: x > t.left - 10 && x < t.right && Math.abs(y - (t.top + t.height / 2)) < 45, inside: document.querySelector(".loupe .text-sheet")!.textContent === document.querySelector(".fold-pan .text-sheet")!.textContent };
    });
    expect(start).toEqual({ onWords: true, inside: true });
    expect(await see(page)).toMatchObject({ m: 0, lens: true, paper: true, phone: false });
    await shot(page, info.project.name, name("lens-start"));
    await fold(page, 0.25); expect((await see(page)).lens).toBe(true); await shot(page, info.project.name, name("lens-reads"));
    await fold(page, 0.45); // the whole green sentence, nothing on it, before the first fold
    expect(await see(page)).toMatchObject({ m: 1, lens: false, paper: true, phone: false });
    expect(await page.locator(".fold-pan[data-pan='0']").evaluate((e) => e.style.transform)).toMatch(/rotateY\(0deg\)/);
    await shot(page, info.project.name, name("finding"));
    let turned = 0;
    for (let x = 0.5; x <= 1; x += 0.04) {
      await fold(page, x); const s = await see(page);
      expect(s.solid, `see-through at ${x}`).toBe(true); expect(s.paper !== s.phone, `one side at ${x}`).toBe(true);
      // no side of the paper is ever seen from behind, with its words mirrored
      expect(await page.locator(".fold-pan").evaluateAll((l) => l.filter((e) => { if (getComputedStyle(e).visibility === "hidden") return false; const a = (t: string) => Number(/rotateY\((-?[\d.]+)deg\)/.exec(t)?.[1] ?? 0); return Math.abs(a((e as HTMLElement).style.transform) + a(e.parentElement!.style.transform)) >= 90; }).length), `mirrored at ${x}`).toBe(0);
      if (s.phone) turned ||= x; else expect(turned, "it turns once").toBe(0);
      if (Math.abs(x - 0.62) < 0.01) await shot(page, info.project.name, name("fold"));
    }
    expect(turned).toBeGreaterThan(0.6);
    await shot(page, info.project.name, name("phone"));
    const box = await page.locator(".fold-phone img").evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, r.height > 380, (e as HTMLImageElement).naturalWidth >= 640]; });
    expect(box).toEqual([true, true, true, true]);
    // drawn large enough to be sharp (a fold only grows what the browser has already drawn), and never stretched
    expect(await page.locator(".fold-phone img").evaluate((e) => ({ sharp: (e as HTMLElement).offsetHeight >= e.getBoundingClientRect().height, fit: getComputedStyle(e).objectFit }))).toEqual({ sharp: true, fit: "cover" });
  });

  test("the lens fades out over its last word: it never leaves the words, so it is never an empty ball", async ({ page }, info) => {
    await page.goto("/"); await page.waitForTimeout(500);
    let last = 1, gone = false;
    for (let x = 0.3; x <= 0.45; x += 0.01) {
      await fold(page, x);
      const l = await page.evaluate(() => {
        const e = document.querySelector<HTMLElement>(".loupe")!, c = getComputedStyle(e), b = e.getBoundingClientRect(), mid = b.left + b.width / 2;
        const r = document.createRange(); r.selectNodeContents(document.querySelector(".loupe .text-sheet")!);
        const under = [...r.getClientRects()].some((t) => t.right > mid - b.width * 0.3 && t.left < mid + b.width * 0.3 && t.bottom > b.top && t.top < b.bottom);
        return { alpha: c.visibility === "hidden" ? 0 : Number(c.opacity), under };
      });
      if (l.alpha > 0.05) expect(l.under, `words in the lens at ${x.toFixed(2)}`).toBe(true);
      expect(l.alpha, "it only gets fainter").toBeLessThanOrEqual(last + 0.001); last = l.alpha;
      if (!gone && l.alpha < 0.8) { gone = true; await shot(page, info.project.name, name("lens-fades")); }
    }
    expect(last).toBe(0);
  });

  test("the paper stays light while it turns, and the phone's screen is lit early", async ({ page }) => {
    await page.goto("/"); await page.waitForTimeout(500);
    let dark = 0, lit = 1, from = 0;
    for (let x = 0.5; x <= 0.86; x += 0.02) {
      await fold(page, x);
      const s = await page.evaluate(() => ({ shade: Math.max(...[...document.querySelectorAll(".fold-shade")].map((e) => Number(getComputedStyle(e).opacity))), glare: Number(getComputedStyle(document.querySelector(".fold-glare")!).opacity), phone: getComputedStyle(document.querySelector(".fold-phone")!).visibility === "visible" }));
      dark = Math.max(dark, s.shade); if (s.phone) { from ||= x; if (x <= from + 0.041) lit = s.glare; dark = Math.max(dark, s.glare); }
    }
    expect(dark).toBeLessThanOrEqual(0.16); expect(from).toBeGreaterThan(0); expect(lit, "two steps after it turns to us").toBeLessThan(0.04);
  });

  test("captions: the old one is gone before the new one appears", async ({ page }) => {
    await page.goto("/"); await page.waitForTimeout(500);
    for (const x of [0.1, 0.3, 0.55, 0.9, 0.55, 0.3]) {
      const most = await page.evaluate((x) => new Promise<number>((done) => {
        const s = document.querySelector<HTMLElement>(".fold")!; scrollTo(0, x * (s.offsetHeight - innerHeight));
        let most = 0; const t = performance.now();
        const look = () => { most = Math.max(most, [...document.querySelectorAll(".fold-caps > *")].filter((c) => Number(getComputedStyle(c).opacity) > 0.02).length); if (performance.now() - t < 700) requestAnimationFrame(look); else done(most); };
        look();
      }), x);
      expect(most, `at ${x}`).toBe(1);
    }
  });

  test("page text fades before it reaches the menu; only the current page is marked in More", async ({ page }, info) => {
    await page.goto("/about"); await page.waitForTimeout(400); await page.evaluate(() => scrollTo(0, 330)); await page.waitForTimeout(400);
    const fade = await page.locator(".top-fade").evaluate((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return { top: r.top, tall: r.height > 90, wide: r.width >= innerWidth - 20, mask: /gradient/.test(c.maskImage || c.webkitMaskImage), click: c.pointerEvents, base: c.backgroundColor === getComputedStyle(document.body).backgroundColor || c.backgroundColor === getComputedStyle(document.documentElement).backgroundColor }; });
    expect(fade).toEqual({ top: 0, tall: true, wide: true, mask: true, click: "none", base: true });
    await shot(page, info.project.name, name("header"));
    await page.goto("/"); await page.waitForTimeout(500);
    await page.getByRole("button", { name: "More", exact: true }).click();
    const box = page.getByRole("dialog", { name: "Site menu" }); await expect(box).toBeVisible(); await page.waitForTimeout(500);
    const marked = () => box.locator(".more-link").evaluateAll((l) => l.filter((e) => { const c = getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.textDecorationLine === "underline"; }).map((e) => e.textContent));
    expect(await marked()).toEqual(["Home"]);
    await shot(page, info.project.name, name("menu"));
    if (w === 390) for (const width of [320, 360, 390, 412]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await box.locator(".more-link").evaluateAll((l) => l.filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = e.getBoundingClientRect(), t = r.getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || t.right > b.right + 1 || t.height > 34; }).map((e) => e.textContent)), `${width} px`).toEqual([]);
    }
  });

  test("on phones the page also fades under the menu at the bottom, and a solid button is gone before the header fade", async ({ page }, info) => {
    await page.goto("/"); await page.waitForTimeout(500);
    const low = page.locator(".low-fade");
    if (w > 500) await expect(low).toBeHidden();
    else expect(await low.evaluate((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(), m = document.querySelector(".site-nav")!.getBoundingClientRect(); return { end: Math.round(r.bottom) === innerHeight, over: r.top < m.top - 12, mask: /gradient/.test(c.maskImage || c.webkitMaskImage), click: c.pointerEvents, under: Number(c.zIndex) < Number(getComputedStyle(document.querySelector(".site-nav")!).zIndex) }; })).toEqual({ end: true, over: true, mask: true, click: "none", under: true });
    if (w > 500) return;
    const button = page.locator("#p-hero").getByRole("link", { name: "Try my products" });
    const top = await button.evaluate((e) => e.getBoundingClientRect().top + scrollY); expect(await button.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    await fold(page, 1); await page.evaluate(() => scrollBy(0, 40));
    await expect.poll(() => button.evaluate((e) => `${getComputedStyle(e).opacity} ${getComputedStyle(e).pointerEvents}`), { message: `from ${top}` }).toBe("0 none");
    await shot(page, info.project.name, name("button-gone"));
    await fold(page, 0); await expect.poll(() => button.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("More: a clear tint on the current page, a light page behind it", async ({ page }) => {
    await page.goto("/"); await page.waitForTimeout(500);
    await page.getByRole("button", { name: "More", exact: true }).click(); await page.waitForTimeout(500);
    const here = page.locator('.more-link[aria-current="page"]'), other = page.locator(".more-link", { hasText: "Try my products" });
    // how far the tint is from the panel, drawn by the browser itself
    const far = await here.evaluate((e) => { const c = document.createElement("canvas"); c.width = c.height = 1; const x = c.getContext("2d")!, px = (...l: string[]) => { x.clearRect(0, 0, 1, 1); l.forEach((f) => { x.fillStyle = f; x.fillRect(0, 0, 1, 1); }); return [...x.getImageData(0, 0, 1, 1).data]; };
      const body = getComputedStyle(document.body).backgroundColor, panel = getComputedStyle(e.closest(".more-panel")!).backgroundColor, tint = getComputedStyle(e).backgroundColor, a = px(body, panel), b = px(body, panel, tint); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); });
    expect(far).toBeGreaterThanOrEqual(18);
    if (w > 500) await other.hover(); await page.waitForTimeout(450);
    const weight = (l: typeof here) => l.locator(".weigh").evaluate((e) => Number(getComputedStyle(e).fontWeight));
    if (w > 500) { expect(await weight(here)).toBeGreaterThanOrEqual(600); expect(await weight(other)).toBeLessThan(500); }
    const scrim = await page.locator(".more-scrim").evaluate((e) => { const c = getComputedStyle(e); return { colour: c.backgroundColor, blur: c.backdropFilter || (c as unknown as Record<string, string>).webkitBackdropFilter }; });
    expect(scrim.blur).toMatch(/blur\(/);
    if (colorScheme === "light") expect(Number(/\d+/.exec(scrim.colour)![0])).toBeGreaterThan(200); // a light tint, never a grey one
  });

  test("the product pictures are whole and large enough", async ({ page }, info) => {
    await page.goto("/"); const cards = page.locator(".stack-card"); await expect(cards).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const img = cards.nth(i).locator("img"); await img.scrollIntoViewIfNeeded(); await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
      const r = await img.evaluate((e: HTMLImageElement) => { const b = e.getBoundingClientRect(), c = e.closest(".stack-card")!.getBoundingClientRect(); return { src: e.currentSrc, left: b.left >= c.left, right: b.right <= c.right + 1, whole: b.bottom <= c.bottom + 1, ratio: Math.abs(b.width / b.height - e.naturalWidth / e.naturalHeight) < 0.02 }; });
      expect(r).toMatchObject({ left: true, right: true, ratio: true }); expect(r.src).toContain(w < 500 ? "-small" : "-wide");
      if (w < 500) expect(r.whole).toBe(true); // on wide screens the card crops the foot of the screen
      await page.waitForTimeout(250); await shot(page, info.project.name, name(`card-${i + 1}`));
    }
  });

  test("a proof mark says Proof and is easy to tap", async ({ page }, info) => {
    await page.goto("/about"); await page.waitForTimeout(400);
    const mark = page.locator("main .proof-mark").first(); await mark.scrollIntoViewIfNeeded();
    expect(await mark.evaluate((e) => { const a = getComputedStyle(e, "::after").content, b = getComputedStyle(e, "::before"); return [a, parseFloat(b.width) >= 44, parseFloat(b.height) >= 44]; })).toEqual(['"Proof"', true, true]);
    const b = (await mark.boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + 19); // well under the label itself
    await expect(page.locator("[data-proof-slip]:popover-open")).toBeVisible();
    await shot(page, info.project.name, name("proof"));
  });

  test("Oz never covers words; on phones he is in More, except on Home", async ({ page }, info) => {
    const covered = () => page.evaluate(() => {
      const l = document.querySelector<HTMLElement>(".oz-launch"); if (!l || getComputedStyle(l).opacity === "0" || !l.offsetWidth) return "";
      const b = l.getBoundingClientRect(), walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT), r = document.createRange();
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (!n.textContent!.trim() || n.parentElement!.closest(".sr-only")) continue; r.selectNodeContents(n); for (const t of r.getClientRects()) if (t.width > 1 && t.right > b.left && t.left < b.right && t.bottom > b.top && t.top < b.bottom) return n.textContent!; }
      return "";
    });
    for (const url of ["/projects", "/about"]) {
      await page.goto(url); await page.waitForTimeout(700);
      if (w < 500) { await expect(page.locator(".oz-launch")).toBeHidden(); continue; }
      const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (let i = 0; i <= 8; i++) { await page.evaluate((y) => scrollTo(0, y), (h * i) / 8); await page.waitForTimeout(420); await expect.poll(covered, { message: `${url} ${i}/8`, timeout: 2500 }).toBe(""); }
    }
    if (w > 500) { // one small digit is text too, even between the points he looks at
      await page.goto("/about"); await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady); for (let y = 0; y < 3000; y += 300) { await page.evaluate((to) => scrollTo(0, to), y); await page.waitForTimeout(600); if (await page.getByTestId("oz").getAttribute("data-stepped-aside") === null) break; } // he steps aside for the photo near the top
      await expect(page.getByTestId("oz")).not.toHaveAttribute("data-stepped-aside", /.*/);
      await page.evaluate(() => { const b = document.querySelector(".oz-root")!.getBoundingClientRect(), d = document.createElement("div"); d.textContent = "1"; d.style.cssText = `position:fixed;left:${b.left + 28}px;top:${b.top + 22}px;font:9px/9px sans-serif`; document.querySelector("main")!.append(d); });
      await expect(page.getByTestId("oz")).toHaveAttribute("data-stepped-aside", /.*/);
    }
    await page.goto("/"); await page.waitForTimeout(700); await expect.poll(covered, { timeout: 2500 }).toBe("");
    if (w < 500) { await page.goto("/about"); await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByTestId("oz-tab").click(); await expect(page.getByTestId("oz-panel")).toBeVisible(); }
    await shot(page, info.project.name, name("oz"));
  });
});
