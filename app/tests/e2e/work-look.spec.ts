import { test, expect } from "@playwright/test";

// Step 3 of the final look: Work, Try my products and project pages.
test("Work: no line above the filters changes by itself, and names are ink, medium weight, bold when pointed at", async ({ page, isMobile }) => {
  await page.goto("/projects");
  await expect(page.locator("#p-work")).not.toContainText("Now showing");
  const names = await page.locator(".weigh[data-name=Nexus]").first().evaluate((n) => ({ ink: getComputedStyle(n).color === getComputedStyle(document.body).color, weight: getComputedStyle(n).fontWeight }));
  if (!isMobile) expect(names).toEqual({ ink: true, weight: "560" });
  else expect(names.ink).toBe(true);
});

test("Work on phones: one Filter button opens the three controls; from 640 px they are in sight", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const button = page.getByRole("button", { name: /^Filter/ }), controls = [page.getByTestId("role-view"), page.getByPlaceholder("Search work"), page.getByTestId("group-view")];
  await expect(page.getByTestId("work-card").first()).toBeVisible();
  for (const c of controls) await expect(c).toBeHidden();
  await expect(async () => { await button.click(); await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 500 }); }).toPass();
  for (const c of controls) await expect(c).toBeVisible();
  await controls[2].selectOption("challenges");
  await expect(page.getByTestId("work-card")).toHaveCount(2);
  await expect(button).toHaveText(/Filter \(1 on\)/);
  for (const width of [640, 768, 1100]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(button).toBeHidden();
    const b = await Promise.all(controls.map(async (c) => (await c.boundingBox())!));
    expect(Math.max(...b.map((x) => x.y + x.height / 2)) - Math.min(...b.map((x) => x.y + x.height / 2)), `${width}px: one row`).toBeLessThanOrEqual(2);
    expect(b[1].x).toBeGreaterThan(b[0].x + b[0].width); expect(b[2].x).toBeGreaterThan(b[1].x + b[1].width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("Work: the PhonePe card draws its funnel, labelled as case data; Aaroh is a low card", async ({ page }) => {
  await page.goto("/projects");
  const funnel = page.getByTestId("funnel");
  await expect(funnel).toContainText("Case data");
  await expect(funnel.locator("b")).toHaveText(["40,000", "16,000", "11,200", "9,520", "2,856"]);
  const card = page.getByTestId("work-card").filter({ hasText: "Never diagnose." });
  expect((await card.boundingBox())!.height).toBeLessThan(420);
  expect(await card.evaluate((c) => c.getBoundingClientRect().bottom - c.querySelector(".work-words p:last-child")!.getBoundingClientRect().bottom), "room under the words").toBeGreaterThanOrEqual(20);
  for (const c of await page.getByTestId("work-card").all()) await expect(c.locator(".work-shot > *")).toHaveCount(1);
});

test("opening a project: the old words are gone before the new ones come in", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator("html[data-vt-ready]")).toBeAttached();
  await page.evaluate(() => {
    const d = document as Document & { times?: Record<string, number[]> }, start = document.startViewTransition.bind(document);
    document.startViewTransition = ((cb: () => void) => { const t = start(cb); t.ready.then(() => { d.times = Object.fromEntries(document.getAnimations().map((a) => { const e = a.effect as KeyframeEffect, c = e.getComputedTiming(); return [e.pseudoElement ?? "", [c.delay!, Number(c.delay) + Number(c.duration)]]; })); }, () => {}); return t; }) as typeof document.startViewTransition;
  });
  await page.getByRole("link", { name: "CareConnect", exact: true }).click();
  await expect(page).toHaveURL(/careconnect$/);
  await expect.poll(() => page.evaluate(() => { const t = (document as Document & { times?: Record<string, number[]> }).times; return t ? t["::view-transition-new(page-body)"][0] - t["::view-transition-old(page-body)"][1] : -1; })).toBeGreaterThanOrEqual(0);
});

test("Work: the whole card opens the work, and its name is heavier under the keyboard", async ({ page, isMobile }) => {
  await page.goto("/projects");
  const card = page.getByTestId("work-card").filter({ hasText: "Nexus" });
  if (!isMobile) {
    const name = card.locator(".weigh"), weight = () => name.evaluate((n) => Number(getComputedStyle(n).fontWeight));
    expect(await weight()).toBe(560);
    await card.getByRole("link", { name: "Nexus" }).focus();
    await expect.poll(weight).toBe(680);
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

test("cards stack only when every whole card fits on the screen; otherwise they are a normal list", async ({ page }) => {
  for (const [width, height, stacks, paths] of [[1280, 800, true, ["/demos", "/"]], [390, 844, false, ["/demos", "/"]], [360, 740, false, ["/demos", "/"]], [1280, 560, false, ["/demos"]]] as const)
    for (const path of paths) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const card = page.locator(".stack-card").first(), at = `${path} ${width}x${height}`;
      await expect.poll(() => card.evaluate((c) => getComputedStyle(c).position), at).toBe(stacks ? "sticky" : "relative");
      if (stacks) expect(Math.max(...await page.locator(".stack-card").evaluateAll((l) => l.map((c) => (c as HTMLElement).offsetHeight))) + 96, at).toBeLessThanOrEqual(height);
    }
});

test("reduced motion: nothing waits", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" }), page = await ctx.newPage();
  await page.goto("/projects");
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
    await expect(page.locator("dt", { hasText: /^What I did$/ }), slug).toHaveCount(1);
  }
  await page.goto("/projects/careconnect"); // what a family sees first, not the sign-in page
  await expect(page.locator("section[aria-labelledby=shots-h] figcaption").first()).toContainText("family dashboard");
  await expect(page.locator("section[aria-labelledby=shots-h] > ul")).not.toContainText("sign in");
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
      const words = c.querySelector(".work-words")!, end = Math.max(...[...words.children].map((x) => x.getBoundingClientRect().bottom)), pic = c.querySelector(".work-shot > *");
      const box = pic?.getBoundingClientRect(), right = words.getBoundingClientRect().right;
      return box && box.top < end && box.left < right; // a low card has its picture beside the words
    }).map((c) => c.querySelector("h2")!.textContent));
    expect(bad, `${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
