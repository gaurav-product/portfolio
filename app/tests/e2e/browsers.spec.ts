import { test, expect } from "@playwright/test";

/* Main pages in every browser (merge condition: "main pages checked in Firefox and WebKit"). Chromium runs it
   on every push; Firefox and WebKit run it in .github/workflows/cross-browser.yml. Each page must load with its
   heading, log no errors, fit the screen without sideways scroll, and open a proof slip where it has marks. */

const PAGES = ["/", "/projects", "/projects/careconnect", "/experience", "/ai-lab", "/case-studies", "/about", "/cv", "/proof", "/contact", "/playground", "/playground#careconnect"];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem("gos-intro-seen", "1"); sessionStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } });
});

for (const url of PAGES) {
  test(`${url} loads, logs no errors and has no sideways scroll`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(url, { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    const mark = page.locator("[data-proof]:visible").first();
    if (await mark.count()) {
      await mark.scrollIntoViewIfNeeded();
      await mark.click();
      const slip = page.locator("[data-proof-slip]:popover-open");
      await expect(slip).toBeVisible();
      const box = (await slip.boundingBox())!, vp = page.viewportSize()!;
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-proof-slip]:popover-open")).toHaveCount(0);
      // a click outside closes it too
      await mark.click();
      await expect(slip).toBeVisible();
      await page.locator("h1").first().click({ position: { x: 2, y: 2 } });
      await expect(page.locator("[data-proof-slip]:popover-open")).toHaveCount(0);
    }
    await page.screenshot({ path: `reports/browsers/${info.project.name}${url === "/" ? "/home" : url}.png` });
    expect(errors).toEqual([]);
  });
}

test("the main menu reaches Work and back Home", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const work = page.getByRole("link", { name: "Work", exact: true }).locator("visible=true");
  if (!(await work.count())) await page.getByRole("button", { name: /open menu|menu/i }).first().click();
  await work.first().click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await page.getByRole("link", { name: "Gaurav.OS, home" }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:4173\/?$/);
});
