import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Automatic accessibility check (axe, WCAG 2 A and AA) on every main page at 390 and 1280 px.
// Added after two unreadable text colours reached the site: project "Note" boxes and Oz's first message.
const PAGES = [
  "/", "/projects", "/projects/careconnect", "/projects/evamastu", "/projects/ghargyaan", "/experience",
  "/case-studies", "/skills", "/about", "/recruiter", "/product-thinking", "/ai-lab", "/writing/the-teardown",
  "/contact", "/ventures", "/cv", "/proof", "/demos",
];

async function violations(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("canvas").analyze();
  return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem("gos-intro-seen", "1"); sessionStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } });
});

for (const width of [390, 1280]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });
    for (const url of PAGES) {
      test(`${url} has no accessibility errors`, async ({ page }) => {
        await page.goto(url, { waitUntil: "networkidle" });
        // open every fold, so the text behind "See more" is checked too
        await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
        // Home's hero opening runs under 2 s; mid-fade its screen bar is lighter, so check the settled page
        await page.waitForTimeout(url === "/" ? 2500 : 300);
        expect(await violations(page)).toEqual([]);
      });
    }

    // Oz greets on AI Lab as soon as it loads, so the page check above covers his first message.
  });
}

// GitHub Pages serves every page at its folder address (/cv/). The page built ahead of time and the browser
// must agree there too, or React logs error #418 (it did on the CV until 25 Dec 2026).
test("pages load at their trailing-slash address without React errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message.slice(0, 120)}`));
  for (const url of ["/cv/", "/about/", "/experience/", "/projects/careconnect/", "/ai-lab/", "/recruiter/"]) {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
  }
  expect(errors).toEqual([]);
});
