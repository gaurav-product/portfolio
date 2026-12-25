import { test, expect } from "@playwright/test";

/* Proof marks and the /proof page (owner, 25 Dec 2026): a quiet mark beside each claim opens a paper slip with the
   proof link, the date and its limit. It must work by keyboard and on a phone, and /proof shows every claim. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem("gos-intro-seen", "1"); sessionStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } });
});

test("keyboard: Enter opens the slip, Tab reaches its link, Esc closes it and focus returns", async ({ page }) => {
  await page.goto("/experience", { waitUntil: "networkidle" });
  const mark = page.locator('[data-proof="role-ask"]').first();
  await mark.focus();
  await page.keyboard.press("Enter");
  const slip = page.locator("[data-proof-slip]:popover-open");
  await expect(slip).toHaveCount(1);
  await expect(slip).toContainText("On request");
  await expect(slip).toContainText("What it does not show");
  await expect(slip).toContainText("Checked");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("aria-label", "Close");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Every claim and its proof");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-proof-slip]:popover-open")).toHaveCount(0);
  await expect(mark).toBeFocused();
});

test("a public proof slip links to the proof and to its row on /proof", async ({ page }) => {
  await page.goto("/ai-lab", { waitUntil: "networkidle" });
  await page.getByTestId("ai-more").locator("summary").click();
  await page.locator('[data-proof="gg-tests"]').first().click();
  const slip = page.locator("[data-proof-slip]:popover-open");
  await expect(slip.locator('a[href*="ghargyaan"]')).toHaveAttribute("target", "_blank");
  await slip.getByRole("link", { name: "Every claim and its proof" }).click();
  await expect(page).toHaveURL(/\/proof#p-gg-tests$/);
  await expect(page.locator("#p-gg-tests")).toBeVisible();
});

test("/proof shows the real count of each label and filters by label and topic", async ({ page }) => {
  await page.goto("/proof", { waitUntil: "networkidle" });
  const total = await page.locator('[data-testid="proof-table"] tbody tr').count();
  const sum = (await page.locator("[data-label-count]").allTextContents()).reduce((n, t) => n + Number(t), 0);
  expect(sum).toBe(total);
  for (const l of ["public", "request", "word", "unproven"]) expect(Number(await page.locator(`[data-label-count="${l}"]`).textContent())).toBeGreaterThan(0);

  const notProven = Number(await page.locator('[data-label-count="unproven"]').textContent());
  await page.getByRole("button", { name: /^Not proven/ }).click();
  await expect(page.locator('[data-testid="proof-table"] tbody tr')).toHaveCount(notProven);
  await expect(page).toHaveURL(/label=unproven/);
  await page.getByRole("button", { name: "Every label" }).click();
  await page.getByRole("button", { name: "Learning", exact: true }).click();
  const rows = page.locator('[data-testid="proof-table"] tbody tr');
  expect(await rows.count()).toBeGreaterThan(0);
  expect(await rows.count()).toBeLessThan(total);
});

test("no horizontal scroll on /proof at 390, 768 and 1280 px", async ({ page }) => {
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/proof", { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width} px`).toBe(true);
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 });
  test("a tap opens the slip at the bottom of the screen, inside the screen; a tap outside closes it", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Playwright cannot emulate a phone in Firefox; desktop Firefox checks click-outside in browsers.spec");
    await page.goto("/", { waitUntil: "networkidle" });
    const mark = page.locator('[data-proof="cc-tests"]').first();
    await mark.scrollIntoViewIfNeeded();
    await mark.tap();
    const slip = page.locator("[data-proof-slip]:popover-open");
    await expect(slip).toBeVisible();
    const box = (await slip.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
    await page.mouse.click(5, 5);
    await expect(page.locator("[data-proof-slip]:popover-open")).toHaveCount(0);
  });
});

test("Home: the first mark sits right after 3+ years, with one quiet line saying what the dots are", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const line = page.locator("#p-hero p").filter({ hasText: "3+ years" }).first();
  const before = await line.evaluate((p) => {
    const m = p.querySelector('[data-proof="years"]')!;
    const r = document.createRange(); r.setStart(p, 0); r.setEndBefore(m);
    return r.toString().trim();
  });
  expect(before).toMatch(/3\+ years$/);
  await expect(page.locator("[data-proof-hint]")).toHaveText("Tap a dot to see the proof.");
  await expect(page.locator("[data-proof-hint]")).toHaveCount(1);
});

test("the IIT Roorkee programme slip opens the certificate picture and says iHUB can confirm the ID", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  const mark = page.locator('[data-proof="cert:programme"]').first();
  await mark.scrollIntoViewIfNeeded();
  await mark.click();
  const slip = page.locator("[data-proof-slip]:popover-open");
  await expect(slip.getByRole("link", { name: /See the certificate/ })).toHaveAttribute("href", /\/certificates\/future-ready-product-management-applied-ai\.webp$/);
  await expect(slip.getByRole("link", { name: "iHUB DivyaSampark can confirm this ID" })).toHaveAttribute("href", "https://tih.iitr.ac.in/contact");
  const res = await page.request.get("/certificates/future-ready-product-management-applied-ai.webp");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/webp");
});

for (const slug of ["careconnect", "sehatbench", "aaroh"]) {
  test(`/projects/${slug}: each case-study section carries a mark that opens the repository`, async ({ page }) => {
    await page.goto(`/projects/${slug}`, { waitUntil: "networkidle" });
    const marks = page.locator(`[data-proof="case:${slug}"]`);
    expect(await marks.count()).toBeGreaterThan(2);
    await marks.first().click();
    await expect(page.locator("[data-proof-slip]:popover-open").locator(`a[href*="github.com/gaurav-product/${slug}"]`)).toHaveCount(1);
  });
}
