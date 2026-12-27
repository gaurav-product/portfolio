import { test, expect } from "@playwright/test";

// Step 3 of the final look: names roll, cards stack, and a card's picture grows into its page.
test("Work: names roll through three changes and stop; a screen reader gets one sentence", async ({ page }) => {
  await page.goto("/projects");
  const now = page.getByTestId("roll").locator("[data-at=now]");
  await expect(now).toHaveText("CareConnect");
  await expect(now).toHaveText("ProofFlow", { timeout: 10_000 });
  await page.waitForTimeout(2500);
  await expect(now).toHaveText("ProofFlow");
  await expect(page.locator("#p-work .sr-only", { hasText: "CareConnect, SehatBench, GharGyaan and ProofFlow" })).toHaveCount(1);
});

test("Work: the whole card opens the work, and its name is heavier under the keyboard", async ({ page, isMobile }) => {
  await page.goto("/projects");
  const card = page.getByTestId("work-card").filter({ hasText: "Nexus" });
  if (!isMobile) {
    const name = card.locator(".weigh"), weight = () => name.evaluate((n) => Number(getComputedStyle(n).fontWeight));
    expect(await weight()).toBeLessThan(500);
    await card.getByRole("link", { name: "Nexus" }).focus();
    await expect.poll(weight).toBeGreaterThan(600);
  }
  await card.click({ position: { x: 60, y: 260 } }); // on the picture, not on the name
  await expect(page).toHaveURL(/\/projects\/nexus$/);
});

test("Work on a phone: the name nearest the middle is the bold one", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch screens only");
  await page.goto("/projects");
  for (const slug of ["CareConnect", "Nexus"]) {
    await page.getByRole("heading", { level: 2, name: slug }).evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.4));
    await expect(page.locator(".weigh[data-on]")).toHaveText(slug);
  }
});

test("a card's picture grows into the header of its page, and leaves nothing behind", async ({ page }) => {
  for (const [from, open] of [["/projects", "CareConnect"], ["/demos", "Read the case study: CareConnect"], ["/", "How I built it: Nexus"]] as const) {
    await page.goto(from);
    await expect(page.locator("html[data-vt-ready]")).toBeAttached();
    await page.evaluate(() => {
      const d = document as Document & { seen?: string[] }, start = document.startViewTransition.bind(document); d.seen = [];
      document.startViewTransition = ((cb: () => void) => { const t = start(cb); t.ready.then(() => { d.seen = document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement ?? ""); }, () => {}); return t; }) as typeof document.startViewTransition;
    });
    const link = page.getByRole("link", { name: open, exact: true });
    await link.evaluate((el) => el.closest("li")!.querySelector("[data-shot]")!.scrollIntoView({ block: "center", behavior: "instant" }));
    await link.click();
    await expect(page.locator(".project-shot img")).toBeVisible();
    await expect.poll(() => page.evaluate(() => (document as Document & { seen?: string[] }).seen), from).toContain("::view-transition-group(shot)");
    await expect(page.locator("html[data-grow]")).toHaveCount(0);
  }
});

test("Try my products: every demo's words and button can be reached and read; the stack never hides them", async ({ page }) => {
  await page.goto("/demos");
  const cards = page.getByTestId("demo");
  for (let i = 0; i < 8; i++) {
    const main = cards.nth(i).getByRole("link", { name: /^Open / });
    await main.focus();
    await page.waitForTimeout(80);
    expect(await main.evaluate((el) => { const b = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); }), `card ${i + 1}`).toBe(true);
  }
});

test("Try my products on a phone: a card stops only when its end is in view", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.goto("/demos");
  const card = page.getByTestId("demo").first();
  const h = await page.evaluate(() => innerHeight), stop = await card.evaluate((c) => ({ top: parseFloat(getComputedStyle(c).top), sticky: getComputedStyle(c).position === "sticky", height: (c as HTMLElement).offsetHeight }));
  if (stop.sticky) expect(stop.top + stop.height).toBeLessThanOrEqual(h - 80);
});

test("reduced motion: names are finished and nothing waits", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" }), page = await ctx.newPage();
  await page.goto("/projects");
  await expect(page.getByTestId("roll").locator("[data-at=now]")).toHaveText("ProofFlow");
  await expect(page.locator("[data-wait], [data-near]")).toHaveCount(0);
  await ctx.close();
});

test("project page: title before the picture, one main button, each label once", async ({ page }) => {
  for (const [slug, demo] of [["careconnect", true], ["evamastu", false], ["sehatbench", true]] as const) {
    await page.goto(`/projects/${slug}`);
    const header = page.locator("article > header");
    const h1 = (await header.locator("h1").boundingBox())!, shot = (await header.locator(".project-shot").boundingBox())!;
    if (page.viewportSize()!.width < 821) expect(h1.y).toBeLessThan(shot.y);
    await expect(header.getByRole("link", { name: /^Open the demo/ })).toHaveCount(demo ? 1 : 0);
    expect(await page.locator("dt", { hasText: /^What I did$/ }).count(), slug).toBeLessThanOrEqual(2);
  }
  await page.goto("/projects/evamastu");
  await expect(page.getByTestId("cover-evamastu")).toContainText("Drawn for this page, not an employer document.");
  await expect(page.locator("article > header")).toContainText("Professional · Team product · Adhyatm Sadhna Kendra");
  await expect(page.locator("article > header")).toContainText("This belongs to the employer, so the screens stay private.");
});

test("main titles start at the same height", async ({ page }) => {
  const tops: number[] = [];
  for (const p of ["/projects", "/demos", "/projects/careconnect"]) {
    await page.goto(p); await page.waitForTimeout(1300);
    tops.push((await page.locator("h1").boundingBox())!.y);
  }
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2);
});

test("Work: a card's words and its picture never cover each other, at any width", async ({ page }) => {
  for (const width of [320, 390, 640, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/projects");
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-testid=work-card]")].filter((c) => {
      const words = c.querySelector(".work-words")!, end = Math.max(...[...words.children].map((x) => x.getBoundingClientRect().bottom)), pic = c.querySelector(".work-shot > *, .work-said");
      return pic && pic.getBoundingClientRect().top < end;
    }).map((c) => c.querySelector("h2")!.textContent));
    expect(bad, `${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
