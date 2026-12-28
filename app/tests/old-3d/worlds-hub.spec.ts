import { test, expect, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/** Final review pass: regressions for the defects found while reviewing the built site. */

test("Project worlds uses the full page width and status pills fit their text", async ({ page }) => {
  await page.goto("/worlds");
  const grid = await page.getByTestId("world-cards").first().boundingBox();
  // the cards fill the content width: the page is 1280 px wide at most (1200 px of content, design add-on)
  const vw = page.viewportSize()!.width;
  expect(grid!.x + grid!.width).toBeGreaterThanOrEqual((vw + Math.min(vw, 1280)) / 2 - 40 - 2);
  const widths = await page.locator("[data-testid=world-cards] li span.rounded-full").evaluateAll((e) => e.map((x) => x.getBoundingClientRect().width));
  for (const w of widths) expect(w).toBeLessThan(260);
});
