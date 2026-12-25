import { test, expect } from "@playwright/test";

// Release 1, stage 1: the confirmed title, its own address, and Home's first view (owner's final prompt).
const TITLE = "Product Associate – Research & Analytics";
const NEW = "/experience/product-associate-adhyatm-sadhna-kendra";

test("the role has its own address, with the five duties in the owner's order", async ({ page }) => {
  await page.goto(NEW);
  await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
  await expect(page.locator('section[aria-labelledby="work"] li')).toHaveText([
    "Wrote the PRD for Evamastu, a digital wellness platform built by a team.",
    "Turned research into features, assessment parts and measurable outcomes.",
    "Designed learning and wellness modules, and gave input on the UI.",
    "Worked on programme structure and documentation.",
    "Worked on research methods and evidence.",
  ]);
});

for (const old of ["apm-adhyatm-sadhna-kendra", "associate-researcher-adhyatm-sadhna-kendra"]) {
  test(`the older address /experience/${old} moves to the new one`, async ({ page, request }) => {
    const html = await (await request.get(`/experience/${old}`)).text(); // works before any script runs
    expect(html).toContain('content="noindex"');
    expect(html).toMatch(/http-equiv="refresh" content="0; ?url=[^"]*\/experience\/product-associate-adhyatm-sadhna-kendra"/);
    await page.goto(`/experience/${old}`);
    await expect(page).toHaveURL(new RegExp(`${NEW}$`));
    await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
  });
}

test("at 1280 × 600 the name, the first line and both buttons show without scrolling", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 600 } });
  const page = await ctx.newPage();
  await page.goto("/");
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Gaurav Singh.I turn research into products you can try.");
  for (const el of [
    hero.getByRole("heading", { level: 1 }),
    hero.getByText("Product, research and analysis · 3+ years · New Delhi · Available now"),
    hero.getByRole("link", { name: "Try my products" }),
    hero.getByRole("link", { name: "Hiring? Make this page about your job" }),
  ]) await expect(el).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await ctx.close();
});
