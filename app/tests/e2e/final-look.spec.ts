import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** Final look, Stage A: light and dark, the menu, and Home's one big moment. */
const theme = (p: Page) => p.evaluate(() => document.documentElement.dataset.theme);
const fold = (p: Page, x: number) => p.evaluate((x) => { const s = document.querySelector<HTMLElement>(".fold")!; scrollTo(0, x * (s.offsetHeight - innerHeight)); }, x);

test.describe("light and dark", () => {
  test("the first visit follows the device; a press is remembered", async ({ browser }) => {
    const c = await browser.newContext({ colorScheme: "dark" }), p = await c.newPage();
    await p.goto("/"); expect(await theme(p)).toBe("dark");
    const b = p.getByTestId("theme-button");
    await expect(b).toHaveAttribute("aria-pressed", "true");
    await b.click(); await expect.poll(() => theme(p)).toBe("light");
    await expect(b).toHaveAttribute("aria-pressed", "false");
    await p.goto("/proof"); expect(await theme(p)).toBe("light");
    await c.close();
  });
  test("no white flash: dark is painted before the stylesheet arrives", async ({ browser }) => {
    const c = await browser.newContext({ colorScheme: "dark" }), p = await c.newPage();
    await p.route("**/*.css", () => { /* never answers */ });
    await p.goto("/", { waitUntil: "commit" });
    await expect.poll(() => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(15, 18, 17)");
    await c.close();
  });
  for (const path of ["/", "/projects", "/ai-lab", "/skills", "/proof", "/contact"]) test(`${path} is readable in the dark`, async ({ browser }) => {
    const c = await browser.newContext({ colorScheme: "dark", reducedMotion: "reduce" }), p = await c.newPage();
    await p.goto(path);
    const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
    await c.close();
  });
});

test.describe("menu", () => {
  for (const [w, h] of [[390, 844], [768, 1024], [1280, 800]]) test(`Work, AI, About, More at ${w} px, inside the screen and clear of the top row`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h }); await page.goto("/projects");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.locator(".nav-item")).toHaveText(["Work", "AI", "About", "More"]);
    await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
    const n = (await nav.boundingBox())!, cv = (await page.locator(".site-top a[download]").boundingBox())!;
    expect(n.x).toBeGreaterThanOrEqual(0); expect(n.x + n.width).toBeLessThanOrEqual(w);
    if (w <= 820) expect(n.y).toBeGreaterThan(h - 110); else expect(n.x + n.width).toBeLessThan(cv.x);
  });
  test("More opens with the keyboard, keeps the focus inside, and Escape gives it back", async ({ page }) => {
    await page.goto("/"); await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady);
    const more = page.getByRole("button", { name: "More", exact: true });
    await more.focus(); await page.keyboard.press("Enter");
    const box = page.getByRole("dialog", { name: "Site menu" });
    await expect(box.getByRole("link", { name: "Home" })).toBeFocused();
    await page.keyboard.press("Shift+Tab"); await expect(box.getByRole("switch", { name: "Sound" })).toBeFocused();
    for (const l of ["Try my products", "Experience", "Case studies", "Skills", "Proof", "Contact", "Recruiter Mode"]) await expect(box.getByRole("link", { name: l })).toBeVisible();
    await page.keyboard.press("Escape"); await expect(box).toHaveCount(0); await expect(more).toBeFocused();
  });
  test("the filters on Work never go under the menu", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 }); await page.goto("/projects");
    await page.evaluate(() => scrollTo(0, 1500)); await page.waitForTimeout(300);
    const nav = (await page.getByRole("navigation", { name: "Primary" }).boundingBox())!, f = (await page.locator("[data-filter-row]").boundingBox())!;
    expect(f.y).toBeGreaterThanOrEqual(nav.y + nav.height);
  });
});

test.describe("Home's fold", () => {
  test("the lens finds the line, the note folds, the phone is left; and back again", async ({ page }) => {
    await page.goto("/"); await page.waitForTimeout(400);
    const m = () => page.locator(".fold-sheet").evaluate((e) => Number(getComputedStyle(e).getPropertyValue("--m")));
    const phone = () => page.locator(".fold-phone").evaluate((e) => Number(getComputedStyle(e).visibility === "visible"));
    expect(await m()).toBe(0); expect(await phone()).toBe(0);
    await fold(page, 0.42); await expect.poll(m).toBe(1); await expect(page.locator(".fold-caps [data-on]")).toContainText("One finding changes the plan");
    await fold(page, 0.95); await expect.poll(phone).toBe(1); await expect(page.locator(".fold-caps [data-on]")).toContainText("product you can open");
    await fold(page, 0); await expect.poll(phone).toBe(0); await expect.poll(m).toBe(0);
  });
  for (const [name, opts] of [["reduced motion", { reducedMotion: "reduce" }], ["no scripts", { javaScriptEnabled: false }]] as const)
    for (const width of [390, 1280]) test(`${name}, ${width} px: everything is there, nothing overlaps, no empty scroll`, async ({ browser }) => {
      const c = await browser.newContext({ ...opts, viewport: { width, height: 800 } }), p = await c.newPage();
      await p.goto("/");
      const note = (await p.locator(".fold-sheet").boundingBox())!, phone = (await p.locator(".fold-beside").boundingBox())!, stage = (await p.locator(".fold").boundingBox())!;
      const apart = note.x + note.width <= phone.x + 1 || note.y + note.height <= phone.y + 1;
      expect(apart).toBe(true); expect(stage.height).toBeLessThan(1700);
      for (const t of ["I start with research.", "What's left is a product you can open."]) await expect(p.getByText(t)).toBeVisible();
      for (const h of ["I turn research into products you can try.", "Three you can open now", "Hiring for AI or product?"]) {
        const el = p.getByRole("heading", { name: h }); await expect(el).toBeVisible();
        expect(await el.evaluate((e) => [e, ...e.querySelectorAll("*")].every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
      }
      expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 0)).toBeLessThanOrEqual(0);
      await c.close();
    });
  test("the research note fits on its sheet at every width", async ({ page }) => {
    for (const width of [320, 360, 390, 412, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 844 }); await page.goto("/");
      expect(await page.locator(".fold-note").first().evaluate((n) => n.scrollHeight - n.clientHeight), `${width} px`).toBeLessThanOrEqual(0);
    }
  });
  test("the keyboard never lands on a link that a later card covers", async ({ page }) => {
    await page.goto("/"); await page.waitForTimeout(500);
    for (const at of [1, 0.6]) for (const l of await page.locator(".stack-card a").filter({ visible: true }).all()) {
      await page.evaluate((x) => { const u = document.querySelector("[data-testid=home-try]")!.getBoundingClientRect(); scrollTo(0, scrollY + u.top + u.height * x - innerHeight / 2); }, at);
      await l.focus(); await page.waitForTimeout(150);
      expect(await l.evaluate((a) => { const b = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); })).toBe(true);
    }
  });
  test("one main button in the first screen, five pieces of glass at most", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto("/"); await page.waitForTimeout(500);
    await expect(page.locator("#p-hero").getByRole("link", { name: "Try my products" })).toHaveAttribute("href", /\/demos$/);
    expect(await page.evaluate(() => [...document.querySelectorAll(".glass")].filter((e) => getComputedStyle(e).visibility !== "hidden").length)).toBeLessThanOrEqual(5);
  });
});

// Ten text styles (step 1): what a stylesheet can't show.
test("on a short phone the lens reads the whole note above the menu", async ({ browser }) => {
  for (const viewport of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) {
    const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true });
    await page.goto("/");
    await page.evaluate(() => { const f = document.querySelector<HTMLElement>(".fold")!; scrollTo(0, (f.offsetHeight - innerHeight) * 0.25); });
    const note = page.locator(".fold-pan[data-pan='1'] .fold-note > :last-child"), menu = page.getByRole("navigation", { name: "Primary" });
    await expect.poll(async () => { const a = (await note.boundingBox())!, b = (await menu.boundingBox())!; return a.y + a.height <= b.y; }).toBe(true);
    await page.close();
  }
});
test("text at 200%, the visitor's own browser setting: nothing on Home or in More is cut or overlaps", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable"); await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  for (const [width, height] of [[1280, 800], [768, 1024], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("32px");
    const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("header a, header button, nav a, nav button, main h1, main h2, main h3, main p, main a, footer a, .more-link")]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && !e.closest("[aria-hidden=true], .sr-only, .oz-root") && (r.left < -1 || r.right > innerWidth + 1 || (e.matches(".more-link") && e.scrollWidth > e.clientWidth + 1)); }).map((e) => e.textContent!.slice(0, 40)));
    await expect.poll(cut, `${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    await page.locator("[data-menu-open]").click();
    await expect.poll(cut, `More at ${width}px`).toEqual([]);
  }
});
test("Home, light and dark, borrows no letter or sign from another font", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "main *, header *, nav *, footer *" });
  const used = new Set<string>();
  for (const nodeId of nodeIds) for (const f of (await cdp.send("CSS.getPlatformFontsForNode", { nodeId })).fonts) used.add(f.familyName);
  expect([...used].filter((f) => !/^(Hanken Grotesk|Newsreader)/.test(f))).toEqual([]);
});
test("a name in More is ink and moves nothing under the pointer; bold is only for the current page", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-menu-open]").click();
  const ink = await page.evaluate(() => getComputedStyle(document.body).color);
  const link = page.locator(".more-link", { hasText: "Case studies" }), name = link.locator(".weigh"), width = () => name.evaluate((e: HTMLElement) => e.offsetWidth), before = await width();
  expect(await name.evaluate((e) => getComputedStyle(e).fontWeight)).toBe("560");
  await link.hover();
  await expect.poll(() => name.evaluate((e) => getComputedStyle(e).color)).toBe(ink);
  expect(await name.evaluate((e) => getComputedStyle(e).fontWeight)).toBe("560");
  await expect(page.locator('.more-link[aria-current="page"] .weigh')).toHaveCSS("font-weight", "680");
  expect(await width()).toBe(before);
});
