import { test, expect } from "@playwright/test";

test("AI page: five skill cards open to rule, output, real result, full text and copy", async ({ page, context, browserName }) => {
  await page.goto("/ai-lab");
  const cards = page.getByTestId("skill-card");
  await expect(cards).toHaveCount(5);
  await expect(page.getByTestId("skill-cards")).toContainText("A Claude skill is a written method. Claude follows it the same way every time.");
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

for (const [slug, ai] of [["careconnect", "10 of 11 saved changes"], ["sehatbench", "47 of 65 saved changes"], ["aaroh", "2 of 5 saved changes"]] as const) {
  test(`/projects/${slug}: What AI helped with and What I did, with proof and the record`, async ({ page }) => {
    await page.goto(`/projects/${slug}`);
    const line = page.getByTestId("ai-use");
    await expect(line).toContainText("What AI helped with");
    await expect(line).toContainText(ai);
    await expect(line).toContainText("What I did");
    await expect(page.locator("dt", { hasText: /^What I did$/ })).toHaveCount(1); // once, in "In short"
    await expect(line.getByRole("link", { name: "See the record" })).toHaveAttribute("href", /github\.com\/gaurav-product\//);
    await expect(line.locator("dt [data-proof]")).toHaveCount(1); // the AI line has its own proof; numbers in the words have theirs
  });
}

test("a project without records shows no AI line; Case studies carries the AI line", async ({ page }) => {
  await page.goto("/projects/evamastu");
  await expect(page.getByTestId("ai-use")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("Not recorded");
  await page.goto("/case-studies");
  await expect(page.getByTestId("ai-use")).toContainText("AI helped me research and write the studies.");
});

test("the main menu has AI after Work, and it opens How I work with AI", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const links = page.getByRole("navigation").first().getByRole("link");
  const names = (await links.allInnerTexts()).map((t) => t.trim());
  expect(names.indexOf("AI")).toBe(names.indexOf("Work") + 1);
  await page.getByRole("navigation").first().getByRole("link", { name: "AI", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How I work with AI");
});
