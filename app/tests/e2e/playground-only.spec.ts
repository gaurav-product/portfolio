import { test, expect } from "@playwright/test";

/** Proof prompt, section 8: the old 3D rooms are linked from nowhere, and the two unbuilt ideas only from the Playground.
 *  /proof is left out on purpose: it is the register of every claim on the site, Playground's included. */
const PAGES = ["/", "/projects", "/projects/careconnect", "/projects/90-day-case-studies", "/experience", "/about", "/ai-lab", "/demos",
  "/case-studies", "/atlas", "/research/1", "/writing/the-teardown", "/contact", "/cv", "/skills"];
const ONLY_IN_PLAYGROUND = /^\/(universe|explore|tour|worlds?|districts|ventures)([/?#]|$)|^\/writing\/the-teardown\/3d$/;

for (const path of PAGES) {
  test(`${path} links to no Playground-only page`, async ({ page }) => {
    await page.goto(path);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname + new URL((a as HTMLAnchorElement).href).search));
    expect(hrefs.filter((h) => ONLY_IN_PLAYGROUND.test(h))).toEqual([]);
    await expect(page.locator('footer a[href$="/playground"]')).toHaveCount(1);
  });
}

test("the solar system holds the two ideas, and says they aren't built", async ({ page }) => {
  await page.goto("/playground");
  const ideas = page.getByRole("region", { name: "Still dust." });
  await expect(ideas.getByRole("link", { name: "Interview Radar" })).toHaveAttribute("href", /\/ventures\/interview-radar$/);
  await expect(ideas.getByRole("link", { name: "Repass" })).toHaveAttribute("href", /\/ventures\/repass$/);
  await expect(ideas).toContainText("not built");
});
