import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;
const openNav = async (page: Page, name: string) => {
  if (!["Work", "AI", "About"].includes(name)) { await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name, exact: true }).click(); }
  else await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name, exact: true }).click();
};

test("J9 explore → select district → open content → reset camera", async ({ page }) => {
  const errs = noErrors(page);
  await page.goto("/explore");
  const district = page.getByRole("navigation", { name: "Districts" }).getByRole("button", { name: /AI & Safety Lab/ });
  await district.click();
  await expect(page).toHaveURL(/d=ai-safety-lab/);
  const panel = page.getByTestId("district-panel");
  await expect(panel).toContainText("GharGyaan");
  if (!isMobile(page)) {
    await expect(page.getByTestId("scene").locator("canvas")).toBeVisible();
    await page.getByRole("button", { name: "Reset camera" }).click();
    await expect(page).not.toHaveURL(/d=/);
    await district.click();
  }
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await district.click();
  await panel.getByRole("link", { name: /GharGyaan/ }).click();
  await expect(page).toHaveURL(/\/projects\/ghargyaan$/);
  expect(errs.filter((e) => !/WebGL|GPU|context/i.test(e))).toEqual([]);
});
