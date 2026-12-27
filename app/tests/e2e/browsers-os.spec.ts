import { test, expect } from "@playwright/test";

/** OS in every browser. Firefox can't turn speech into text, so there he asks the visitor to type, and the rest works. */
test("without speech recognition he says 'Please type', and still answers", async ({ page }) => {
  await page.addInitScript(() => { for (const k of ["SpeechRecognition", "webkitSpeechRecognition"]) Object.defineProperty(window, k, { value: undefined, configurable: true }); });
  await page.goto("/ask");
  await page.getByRole("button", { name: "Ask with your voice" }).click();
  await expect(page.getByRole("alert")).toContainText("Please type. This browser can't listen.");
  await page.locator("#oz-input").fill("What is CareConnect?"); await page.keyboard.press("Enter");
  await expect(page.getByTestId("oz-card")).toBeVisible();
});

test("the quick tour opens the page, draws the line and moves to the next page", async ({ page }) => {
  await page.goto("/ask");
  await page.getByTestId("oz-quick").getByRole("button", { name: "Quick tour" }).click();
  await expect(page).toHaveURL(/careconnect/);
  await expect(page.locator(".os-green").first()).toBeVisible();
  await page.getByTestId("oz-tour").getByRole("button", { name: "Next" }).click();
  await expect(page).toHaveURL(/ai-lab/);
  await expect(page.locator(".os-green").first()).toBeVisible();
  await page.getByTestId("oz-tour").getByRole("button", { name: "Stop" }).click();
  await expect(page.getByTestId("oz-bar")).toHaveCount(0);
});
