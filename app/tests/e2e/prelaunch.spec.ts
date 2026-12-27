import { test, expect, devices, type Page } from "@playwright/test";
import { newsletter } from "../../src/content/newsletter";
import { profile } from "../../src/content/profile";

/** Pre-launch pass: the operating loop, skills, newsletter, certifications. */
const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };

test.describe("pages", () => {
  test("operating loop: the ring is the control and changes with the stage", async ({ page }) => {
    await page.goto("/product-thinking");
    const ring = page.getByTestId("loop-ring");
    await expect(ring).toHaveAttribute("data-stage", "lp1");
    await ring.getByRole("tab", { name: "Measure" }).click();
    await expect(ring).toHaveAttribute("data-stage", "lp6");
    await expect(page.getByTestId("loop-panel")).toContainText("Stage 6 of 8");
    await ring.getByRole("tab", { name: "Measure" }).press("End");
    await expect(ring).toHaveAttribute("data-stage", "lp8");
    await expect(ring.getByRole("tab", { name: "Iterate" })).toBeFocused();
    // the old static picture of the loop is gone
    await expect(page.locator('img[src*="section-operating-loop"]')).toHaveCount(0);
  });

  test("skills: domains filter, and every card says how the skill was used", async ({ page }) => {
    const errs = noErrors(page);
    await page.goto("/skills");
    await page.getByTestId("all-skills").locator("summary").click();
    await page.getByTestId("skill-domains").getByRole("button", { name: /Healthcare product safety/ }).click();
    await expect(page).toHaveURL(/domain=health-safety/);
    const cards = page.getByTestId("skill-card");
    expect(await cards.count()).toBeGreaterThan(0);
    await cards.first().getByTestId("skill-how").click();
    await expect(cards.first().getByTestId("skill-how")).toHaveAttribute("aria-expanded", "true");
    await expect(cards.first().locator('a[href^="/projects/"], a[href^="/experience/"], a[href="/case-studies"]').first()).toBeVisible();
    // "Shown in": pick the first real project or role offered (options come from the evidence itself)
    const first = await page.getByTestId("skill-source").locator("option").nth(1).getAttribute("value");
    await page.getByTestId("skill-source").selectOption(first!);
    await expect(page).toHaveURL(new RegExp(`source=${encodeURIComponent(first!)}`));
    // wait for the filtered list to settle (rendered cards = the page's own "N of M capabilities" count) before
    // taking the per-card snapshot; otherwise a card can drop out between the snapshot and its check
    const summary = page.getByText(/^\d+ of \d+ capabilities$/);
    await expect.poll(async () => (await cards.count()) === Number((await summary.textContent())?.split(" ")[0])).toBe(true);
    for (const c of await cards.all()) await expect(c.getByTestId("skill-how")).toHaveAttribute("aria-expanded", "true"); // opened to show that evidence
    expect(errs).toEqual([]);
  });

  test("newsletter: a dated, self-reported snapshot with its source — never presented as live", async ({ page }) => {
    await page.goto("/about");
    await page.getByTestId("about-more").locator(":scope > summary").click(); // the lower sections are folded under "Show more"
    const n = page.getByTestId("newsletter").first();
    const s = newsletter.snapshot; // the one source: content/newsletter.ts
    await expect(n.getByTestId("newsletter-stats")).toContainText(String(s.subscribers));
    await expect(n.getByTestId("newsletter-stats")).toContainText(`+${s.newLast7Days}`);
    await expect(n.getByTestId("newsletter-stats")).toContainText(String(s.editions));
    await expect(n.getByTestId("newsletter-latest")).toContainText(s.latest.title);
    await expect(n.getByTestId("newsletter-latest")).toContainText(s.latest.date);
    await expect(n.getByTestId("newsletter-source")).toContainText(`on ${s.asOf}`);
    await expect(n.getByTestId("newsletter-source")).toContainText("Self-reported");
    await expect(n.getByTestId("newsletter-source")).toContainText("don't update on their own");
    await expect(n.getByRole("link", { name: /^Subscribe/ })).toHaveAttribute("href", newsletter.url!);
    await expect(n.getByRole("link", { name: new RegExp(`Read the ${s.editions} editions`) })).toHaveAttribute("href", /linkedin\.com\/newsletters\//);
  });

  test("social accounts: every one is a named link in the footer, on Contact and on About (from the one list)", async ({ page }) => {
    for (const path of ["/contact", "/about"]) {
      await page.goto(path);
      if (path === "/about") await page.getByTestId("about-more").locator(":scope > summary").click(); // the lower sections are folded under "Show more"
      const footer = page.getByRole("contentinfo");
      const main = page.getByRole("main");
      for (const s of profile.social) {
        await expect(footer.getByRole("link", { name: s.name, exact: true }), `footer ${path} ${s.name}`).toHaveAttribute("href", s.href);
        await expect(main.locator(`a[href="${s.href}"]`).first(), `main ${path} ${s.name}`).toBeVisible();
      }
      for (const row of await page.getByTestId("social-links").all()) await expect(row).not.toContainText(/\d/); // links only, no follower counts
    }
  });

  test("Work filter: one row, no group is cut off, and the page never scrolls sideways", async ({ page }) => {
    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/projects");
      const bar = page.locator("[data-filter-row]");
      expect(await bar.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
      const box = (await bar.boundingBox())!;
      expect(box.height, `filter bar height at ${width}px`).toBeLessThanOrEqual(72);
      if (width === 768) await expect(page.getByTestId("group-view").locator("option")).toHaveCount(8); // too narrow for eight buttons: one list
      else {
        const chips = page.getByRole("group", { name: "Show one group" }).getByRole("button");
        await expect(chips).toHaveCount(8);
        for (let i = 0; i < 8; i++) { const b = (await chips.nth(i).boundingBox())!; expect(b.x).toBeGreaterThanOrEqual(box.x); expect(b.x + b.width, await chips.nth(i).innerText()).toBeLessThanOrEqual(box.x + box.width); }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `page sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("certifications: summary from the supplied data; every certificate shown has a date", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByTestId("cert-summary")).toContainText("15 certificates");
    await expect(page.getByTestId("cert-summary")).not.toContainText("without a stated date");
    await expect(page.getByTestId("all-certs").getByText("Date not stated")).toHaveCount(0);
  });
});

