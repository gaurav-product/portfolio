import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Try my products lists the live demos, each with a picture, what to try, a time and a limit", async ({ page }) => {
  await page.goto("/demos");
  await expect(page.getByRole("heading", { level: 1, name: "Try my products" })).toBeVisible();
  const cards = page.getByTestId("demo");
  await expect(cards).toHaveCount(8);
  await expect(cards.locator("h2")).toHaveText(["SehatBench", "ProofFlow", "OAuth Setup Navigator", "Composio app research", "VetReady", "CareConnect", "GharGyaan", "Nexus"]);
  for (let i = 0; i < 8; i++) {
    const c = cards.nth(i);
    await expect(c.locator("[data-shot] img")).toHaveAttribute("alt", /.{40,}/);
    await expect(c.getByText("Try this")).toBeVisible();
    await expect(c.getByText(/^\d+ minutes$/)).toBeVisible();
    await expect(c.getByTestId("demo-limit")).not.toBeEmpty();
  }
  await expect(cards.nth(4).getByRole("link", { name: /Open VetReady/ })).toHaveAttribute("href", "https://vet-ready-handover.lovable.app");
  await expect(cards.nth(5).getByRole("link", { name: /Open CareConnect/ })).toHaveAttribute("href", "https://gaurav-product.github.io/portfolio/live/careconnect/");
  await expect(cards.nth(6).getByRole("link", { name: /Open GharGyaan/ })).toHaveAttribute("href", "https://gaurav-product.github.io/portfolio/live/ghargyaan/");
  await expect(cards.nth(7).getByRole("link", { name: /Open Nexus/ })).toHaveAttribute("href", "https://gaurav-product.github.io/portfolio/live/nexus/");
  await expect(page.getByRole("heading", { name: "Coming next" })).toHaveCount(0); // every demo is live
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test("Home's Try my products and the menu open /demos", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: "Try my products" }).click();
  await expect(page).toHaveURL(/\/demos\/?$/);
  await page.getByRole("button", { name: "More", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name: "Try my products" })).toHaveAttribute("href", /\/demos$/);
});
