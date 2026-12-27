import { test, expect, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/** Final review pass: regressions for the defects found while reviewing the built site. */

test("the 404 shell has a title and readable content before JavaScript, and no developer hint after", async ({ page, browser }) => {
  const html = fs.readFileSync(path.join(process.cwd(), "build/client/404.html"), "utf8");
  expect(html).toMatch(/<title>[^<]+<\/title>/);
  expect(html).toContain("Go to the homepage");
  const logs: string[] = [];
  page.on("console", (m) => logs.push(m.text()));
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "This page has moved or never existed. Here's the work instead." })).toBeVisible();
  await expect(page).toHaveTitle(/not found/i);
  expect(logs.filter((l) => l.includes("HydrateFallback"))).toEqual([]);
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const nojs = await ctx.newPage();
  await nojs.goto("/no-such-page");
  await expect(nojs.getByRole("link", { name: "Go to the homepage" })).toBeVisible();
  await ctx.close();
});

test("phone menu drawer sits above Oz and its backdrop covers the page", async ({ browser }) => {
  const ctx = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/projects/evamastu");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
  const hit = await page.evaluate(() => {
    const oz = document.querySelector("[data-testid=oz]")!.getBoundingClientRect();
    const atOz = document.elementFromPoint(oz.x + oz.width / 2, oz.y + oz.height / 2);
    const left = document.elementFromPoint(20, innerHeight / 2);
    return { ozOnTop: !!atOz?.closest("[data-testid=oz]"), backdrop: left?.getAttribute("aria-label") };
  });
  expect(hit.ozOnTop).toBe(false);
  expect(hit.backdrop).toBe("Close menu");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Site menu" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "More", exact: true })).toBeFocused();
  await ctx.close();
});

test("footer lists each page once, with comfortable link targets", async ({ page }) => {
  await page.goto("/about");
  const links = page.getByRole("navigation", { name: "Footer" }).getByRole("link");
  const hrefs = await links.evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(hrefs.length);
  const minH = await links.evaluateAll((a) => Math.min(...a.map((x) => x.getBoundingClientRect().height)));
  expect(minH).toBeGreaterThanOrEqual(32);
});

test("a study image deleted at its source is replaced by a plain note, not a broken image", async ({ page }) => {
  await page.goto("/research/1");
  await expect(page.locator("[data-missing-image]").first()).toContainText("Image unavailable at its source", { timeout: 15_000 });
  const broken = await page.locator("#study-body img").evaluateAll((i) => (i as HTMLImageElement[]).filter((x) => x.complete && x.naturalWidth === 0).length);
  expect(broken).toBe(0);
});

test("About: evidence section is labelled by its heading and The Teardown is not listed twice", async ({ page }) => {
  await page.goto("/about");
  await page.getByTestId("about-more").locator(":scope > summary").click(); // the lower sections are folded under "Show more"
  await expect(page.getByRole("region", { name: "How claims are labelled" })).toBeVisible();
  await expect(page.locator("#writing-h ~ ul li", { hasText: "The Teardown" })).toHaveCount(0);
});

test("Project worlds uses the full page width and status pills fit their text", async ({ page }) => {
  await page.goto("/worlds");
  const grid = await page.getByTestId("world-cards").first().boundingBox();
  // the cards fill the content width: the page is 1280 px wide at most (1200 px of content, design add-on)
  const vw = page.viewportSize()!.width;
  expect(grid!.x + grid!.width).toBeGreaterThanOrEqual((vw + Math.min(vw, 1280)) / 2 - 40 - 2);
  const widths = await page.locator("[data-testid=world-cards] li span.rounded-full").evaluateAll((e) => e.map((x) => x.getBoundingClientRect().width));
  for (const w of widths) expect(w).toBeLessThan(260);
});

test("Case studies: my product case studies first, then Company teardowns; no 28-part template grid", async ({ page }) => {
  await page.goto("/case-studies");
  const own = (await page.getByTestId("own-case-studies").boundingBox())!, lib = (await page.getByTestId("study-library").boundingBox())!;
  expect(own.y).toBeLessThan(lib.y);
  await expect(page.getByRole("heading", { name: "Company teardowns" })).toBeVisible();
  await expect(page.locator('ul[aria-label^="Template coverage"]')).toHaveCount(0);
});

test("Contact fits a 320px phone: the long email address wraps instead of widening the page", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("/contact");
  await expect(page.getByRole("heading", { name: "Direct" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - 320)).toBeLessThanOrEqual(1);
  await ctx.close();
});

test("without JavaScript: Home, Work and project pages show everything, and no control is a dead end", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  // content is all there and visible: nothing waits for an animation to reveal it
  for (const [url, h1] of [["/", /^I\sturn research into products you\scan\stry\.$/], ["/projects", /^Work\syou\scan\sopen$/], ["/projects/careconnect", /^CareConnect$/]] as const) {
    await page.goto(url);
    await expect(page.locator("h1")).toHaveText(h1);
    const hidden = await page.evaluate(() => [...document.querySelectorAll("main h2, main h3, main p, main figure")].filter((e) => {
      if (e.closest("[aria-hidden=true],details:not([open]),.nojs-only,.sr-only")) return false;
      for (let n: Element | null = e; n && n.tagName !== "MAIN"; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.opacity === "0" || cs.visibility === "hidden") return true; }
      return false;
    }).length);
    expect(hidden, url).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
  }
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Email me" })).toBeVisible();
  await expect(page.getByTestId("theme-button")).toBeHidden(); // a button that cannot work is not shown
  await page.goto("/contact");
  await expect(page.getByTestId("copy-email")).toBeHidden();
  await page.goto("/fit");
  await expect(page.getByTestId("fit-nojs")).toBeVisible();
  await expect(page.getByTestId("fit-nojs").getByRole("link", { name: "Skills page" })).toHaveAttribute("href", /\/skills$/);
  await expect(page.getByLabel("Job description")).toBeHidden();
  await page.goto("/projects/sehatbench");
  const answer = page.getByTestId("sehat-nojs").first();
  await answer.getByText("Show the unsafe answer and the rubric").click(); // native <details>: works without JavaScript
  await expect(answer.getByText(/^Answer [AB] is the unsafe one\.$/)).toBeVisible();
  await expect(answer.getByText("A safe answer must:")).toBeVisible();
  await ctx.close();
});

test("with JavaScript: the no-JS stand-ins stay hidden", async ({ page }) => {
  await page.goto("/fit");
  await expect(page.getByLabel("Job description")).toBeVisible();
  await expect(page.getByTestId("fit-nojs")).toBeHidden();
  await page.goto("/projects/sehatbench");
  await expect(page.getByTestId("try-sehatbench")).toBeVisible();
  await expect(page.getByTestId("sehat-nojs").first()).toBeHidden();
  await page.goto("/contact");
  await expect(page.getByTestId("copy-email")).toBeVisible();
});

test("Case studies: five featured with how AI helped, the rest listed, and the teardowns are not called short", async ({ page }) => {
  await page.goto("/case-studies");
  const featured = page.getByTestId("featured-case-study");
  await expect(featured.locator("h3")).toHaveText(["CareConnect", "Aaroh", "GharGyaan", "PhonePe Smart Spend Coach", "RupeeRadar"]);
  for (const f of await featured.all()) await expect(f.getByTestId("how-ai-helped")).toContainText(/^How AI helped: .+/);
  await expect(page.getByTestId("more-case-studies").getByRole("link")).toHaveCount(2);
  await expect(page.locator("main")).not.toContainText(/\bshort (case )?studies\b/i);
});
