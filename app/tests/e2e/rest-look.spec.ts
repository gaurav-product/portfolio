import { test, expect, type Page } from "@playwright/test";

/** Final look, step 7: case studies, Product Thinking, newsletter, ventures, atlas, Check my fit and the study page. */
const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;

test("a study: its title once, one day number, and no file notes at the top", async ({ page }) => {
  await page.goto("/research/12");
  await expect(page.locator("h1")).toHaveText("Netflix");
  await expect(page.getByText("Netflix — Product Management Case Study")).toHaveCount(0);
  await expect(page.getByTestId("study-text")).not.toContainText(/Day 11\b/);
  const top = (await page.locator("main").innerText()).slice(0, 1200);
  expect(top).not.toMatch(/ASSUMPTIONS file|Programmatic|\(derived\)|\d words/i);
  // what the cover said about the company is still there, folded at the end
  const notes = page.locator("details.study-notes");
  await expect(notes).toHaveCount(1);
  await expect(notes.locator("table").first()).toBeHidden();
  await notes.locator("summary").click();
  await expect(notes.locator("table").first()).toBeVisible();
});

for (const light of ["light", "dark"] as const) test(`diagrams can be read in the ${light} mode`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: light });
  await page.goto("/research/12");
  const quad = page.locator("figure.mermaid-block").filter({ hasText: "SWOT Positioning" });
  await quad.scrollIntoViewIfNeeded();
  await expect(quad.locator("svg").first()).toBeVisible({ timeout: 45_000 });
  const lum = (c: string) => { const [r, g, b] = c.match(/[\d.]+/g)!.map(Number); return 0.3 * r + 0.59 * g + 0.11 * b; };
  const seen = await quad.evaluate((f) => ({ bg: getComputedStyle(f).backgroundColor, title: getComputedStyle([...f.querySelectorAll("text")].find((t) => /SWOT/.test(t.textContent!))!).fill }));
  expect(Math.abs(lum(seen.bg) - lum(seen.title)), JSON.stringify(seen)).toBeGreaterThan(120);
});

test("Check my fit: a normal main button; with no text it says so and moves to the box", async ({ page }) => {
  await page.goto("/fit");
  const b = page.getByRole("button", { name: "Check requirements" });
  await expect(b).toBeEnabled();
  expect(await b.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  await expect(page.getByTestId("fit-hint")).toHaveText("Paste some text first.");
  await b.click();
  await expect(page.getByLabel("Job description")).toBeFocused();
  await page.getByLabel("Job description").fill("SQL and product analytics\nUser research");
  await expect(page.getByTestId("fit-hint")).toHaveCount(0);
  await b.click();
  await expect(page.getByText(/requirements read/)).toBeVisible();
});

test("Check my fit: on a phone the whole button is above the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fit");
  const b = await page.getByRole("button", { name: "Check requirements" }).boundingBox(), menu = await box(page, ".site-nav");
  expect(b!.y + b!.height).toBeLessThanOrEqual(menu.y - 8);
});

test("Case studies: a hand of real study covers that closes as you scroll", async ({ page }) => {
  await page.goto("/case-studies");
  const hand = page.getByTestId("study-hand");
  await expect(hand).toBeVisible();
  await expect(hand).toHaveAttribute("aria-hidden", "true");
  await expect(hand.locator("li")).toHaveCount(4);
  await expect(hand).toContainText("Netflix");
  const spread = () => hand.evaluate((h) => { const x = [...h.querySelectorAll("li")].map((l) => l.getBoundingClientRect()); return x.at(-1)!.right - x[0].left; });
  await page.waitForTimeout(1300);
  const open = await spread();
  await page.evaluate(() => scrollTo(0, 260));
  await expect.poll(spread).toBeLessThan(open - 40);
});

test("Case studies: the hand is open and still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/case-studies");
  const left = () => page.getByTestId("study-hand").locator("li").first().evaluate((l) => l.getBoundingClientRect().left);
  const a = await left();
  await page.evaluate(() => scrollTo(0, 260));
  await page.waitForTimeout(300);
  expect(await left()).toBeCloseTo(a, 0);
});

test("Product Thinking: change one number and the chart draws itself again", async ({ page }) => {
  await page.goto("/product-thinking");
  const chart = page.getByTestId("live-funnel");
  await expect(chart).toContainText("Made-up numbers");
  const before = await chart.locator("b").allTextContents();
  await chart.getByRole("slider").fill("60");
  await expect(chart).toContainText("6,000");
  expect(await chart.locator("b").allTextContents()).not.toEqual(before);
  await expect.poll(() => chart.locator("i").nth(1).evaluate((i) => Math.round((i.getBoundingClientRect().width / i.parentElement!.getBoundingClientRect().width) * 100))).toBe(60);
});

test("The newsletter: one Subscribe button, and the marker under the latest title", async ({ page }) => {
  await page.goto("/writing/the-teardown");
  await expect(page.locator("main").getByRole("link", { name: /Subscribe/ })).toHaveCount(1);
  await expect(page.getByTestId("teardown-latest").locator(".hl")).toHaveCount(1);
});

test("the atlas: calm dots, names in sentence case, and evidence links that filter the case studies", async ({ page }) => {
  await page.goto("/atlas?day=12");
  await expect(page.getByText("Day 12", { exact: true })).toBeVisible();
  await expect(page.locator('main a[href*="/case-studies?evidence="]')).toHaveCount(4);
  await expect(page.locator("main")).not.toContainText(/\b3D\b/);
});

test("each of these pages has one main button at most on its first screen, and nothing wider than the page", async ({ page }) => {
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const p of ["/case-studies", "/product-thinking", "/writing/the-teardown", "/recruiter", "/fit", "/ventures", "/ventures/interview-radar", "/atlas", "/search", "/nowhere", "/research/12"]) {
      await page.goto(p);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} ${width}`).toBeLessThanOrEqual(0);
      const main = await page.locator("main [data-magnetic]").evaluateAll((all) => all.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.top < innerHeight; }).length);
      expect(main, `${p} ${width}`).toBeLessThanOrEqual(1);
    }
  }
});

test("the hand of covers does not push the page about while it loads", async ({ page }) => {
  await page.goto("/case-studies");
  await page.waitForTimeout(1200);
  const h = await box(page, "[data-testid=study-hand]");
  expect(h.width).toBeGreaterThan(200);
});

test("the links to the other jobs fit a phone, even with a long job title", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const id of ["research-expert-lybl", "pm-intern-adhyatm-sadhna-kendra", "product-associate-adhyatm-sadhna-kendra"]) {
      await page.goto(`/experience/${id}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth) - width, `${id} ${width}`).toBeLessThanOrEqual(0);
      const cut = await page.locator("nav[aria-label='Other roles'] a").evaluateAll((all) => all.filter((a) => a.scrollWidth > a.clientWidth + 1).length);
      expect(cut, `${id} ${width}`).toBe(0);
    }
  }
});

test("the proof marks on the white CV sheet can be read in dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/cv");
  const colours = await page.locator(".cv .proof-mark").evaluateAll((all) => [...new Set(all.map((e) => getComputedStyle(e).color))]);
  expect(colours).toEqual(["rgb(72, 81, 75)"]);
});

test("the working tools show whole words and every column on a laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const tool of ["funnel", "rice", "moscow", "north-star", "experiment", "decisions"]) {
    await page.goto(`/product-thinking/${tool}`);
    const cut = await page.locator("main").evaluate((m) => [
      ...[...m.querySelectorAll<HTMLInputElement>("input")].filter((i) => i.value && i.scrollWidth > i.clientWidth + 1).map((i) => i.value),
      ...[...m.querySelectorAll("table")].filter((t) => t.scrollWidth > t.parentElement!.clientWidth + 1).map(() => "a table"),
    ]);
    expect(cut, tool).toEqual([]);
  }
});

test("a quick second tap still works while the page is changing", async ({ page }) => {
  for (const wait of [0, 60, 250, 450]) { // before, during and near the end of the movement
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForSelector("html[data-vt-ready]");
    const logo = (await page.getByRole("link", { name: "Gaurav.OS, home" }).boundingBox())!;
    await page.getByRole("link", { name: "Work", exact: true }).locator("visible=true").first().click();
    await expect(page).toHaveURL(/\/projects\/?$/);
    await page.waitForTimeout(wait);
    await page.mouse.click(logo.x + logo.width / 2, logo.y + logo.height / 2);
    await expect(page, `${wait} ms`).toHaveURL(/127\.0\.0\.1:\d+\/?$/);
    await expect(page.locator("h1").first()).toContainText("I turn research");
  }
});

test("the PRD builder names one line of each list correctly", async ({ page }) => {
  await page.goto("/product-thinking/prd");
  const add = (await page.getByRole("button", { name: /^Add / }).allInnerTexts()).map((t) => t.trim());
  expect(add).toEqual(expect.arrayContaining(["Add user story", "Add acceptance criterion", "Add dependency"]));
  expect(add.filter((t) => /(ie|criteria)$/.test(t))).toEqual([]);
});

test("on a tablet the RICE names and the footer links are not squeezed", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/product-thinking/rice");
  const cut = await page.getByLabel(/^Feature name, row/).evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => (e as HTMLInputElement).value));
  expect(cut).toEqual([]);
  const wrapped = await page.locator("footer ul a").evaluateAll((els) => els.filter((e) => {
    const words = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode()!; // the words only, not the icon beside them
    const r = document.createRange(); r.selectNodeContents(words);
    return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size > 1;
  }).map((e) => e.textContent));
  expect(wrapped).toEqual([]);
});

test("a study full of rupee amounts does not jump when the fonts arrive", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  // a slow line: any font file that still has to be fetched for the ₹ sign comes after the words around it
  const mukta: string[] = [];
  page.on("request", (r) => { if (/^http.*mukta/.test(r.url())) mukta.push(r.url()); });
  await page.route(/^http.*mukta/, async (r) => { await new Promise((ok) => setTimeout(ok, 400)); await r.continue(); });
  await page.addInitScript(() => {
    const w = window as unknown as { moved: number }; w.moved = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.moved += (e as unknown as { value: number }).value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/research/74");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => (window as unknown as { moved: number }).moved)).toBeLessThan(0.05);
  expect(mukta, "the whole Hindi font for one sign").toEqual([]);
});
