import { test, expect } from "@playwright/test";

test("AI page: five skill cards open to rule, output, real result, full text and copy", async ({ page, context, browserName }) => {
  await page.goto("/ai-lab");
  const cards = page.getByTestId("skill-card");
  await expect(cards).toHaveCount(5);
  await expect(page.getByTestId("skill-cards")).toContainText("A Claude skill is a written instruction that makes Claude follow the same method every time.");
  await expect(page.getByTestId("skill-cards")).toContainText("Matt Pocock");
  const brief = cards.filter({ has: page.locator("summary span span", { hasText: /^Decision brief$/ }) });
  await brief.locator("summary").first().click();
  await expect(brief.getByTestId("skill-result")).toHaveText("No public example yet.");
  const release = cards.filter({ has: page.locator("summary span span", { hasText: /^Release check$/ }) });
  await release.locator("summary").first().click();
  await expect(release.getByRole("link", { name: "Release check on GitHub" })).toHaveAttribute("href", /docs\/qa\/2026-12-24-release-qa\.md$/);
  await release.locator("summary", { hasText: "Read the full skill" }).first().click();
  await expect(release.getByTestId("skill-text")).toContainText(/name: "?build-release-qa/);
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await release.getByTestId("skill-copy").click();
    await expect(release.getByTestId("skill-copy")).toHaveText(/Copied/);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/name: "?build-release-qa/);
  }
});

test("claim checker taste marks risky words and clears for careful wording", async ({ page }) => {
  await page.goto("/ai-lab");
  const taste = page.getByTestId("claim-taste");
  await expect(taste.getByTestId("claim-flags")).toContainText("Proof word");
  await taste.getByRole("button", { name: "Example 3" }).click();
  await expect(taste.getByTestId("claim-none")).toBeVisible();
  await taste.getByLabel("Paste a sentence to check").fill("We are the best, with 500 users.");
  await expect(taste.getByTestId("claim-flags")).toContainText("Superlative");
  await expect(taste.getByTestId("claim-flags")).toContainText("Number without a source");
});
