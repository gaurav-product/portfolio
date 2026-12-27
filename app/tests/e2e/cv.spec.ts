import { test, expect } from "@playwright/test";

/** Proof prompt, section 8: the CV keeps the same positioning, has a short "AI work" part with three proofs and links,
 *  lists only proven certificates and prints on one page (scripts/build-cv.mjs refuses anything longer). */
test("CV: an AI work part with three proofs, each with its repository link and proof mark", async ({ page }) => {
  await page.goto("/cv");
  const ai = page.getByTestId("cv-ai-work");
  await expect(ai.getByRole("heading", { name: "AI work" })).toBeVisible();
  await expect(ai.getByTestId("cv-ai-proof")).toHaveCount(3);
  for (const repo of ["sehatbench", "ghargyaan", "composio-app-research"])
    await expect(ai.getByRole("link", { name: `github.com/gaurav-product/${repo}` })).toHaveAttribute("href", `https://github.com/gaurav-product/${repo}`);
  expect(await ai.locator("[data-proof-mark], .proof-mark, button[aria-label*='proof' i]").count()).toBeGreaterThanOrEqual(3);
  // same positioning as the site; no phone number
  await expect(page.locator("#cv")).toContainText("I turn research into products you can try");
  await expect(page.locator("#cv")).not.toContainText(/\+91|81275/);
});

test("CV prints on one A4 page, every time", async ({ page }) => {
  // the off-screen skip link used to take an empty first page in some prints, so nothing outside the CV may print
  for (let i = 0; i < 5; i++) {
    await page.goto("/cv", { waitUntil: "networkidle" });
    const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "0", bottom: "0", left: "0", right: "0" }, preferCSSPageSize: true });
    expect((Buffer.from(pdf).toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
  }
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".skip-link")).toBeHidden();
});
