import { test, expect, type Page } from "@playwright/test";
import { profile } from "../../src/content/profile";
import { projects } from "../../src/content/projects";

const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };

test("J18 home first screen: the title, Try my products, the job link further down, honest metadata", async ({ page }) => {
  const errs = noErrors(page);
  await page.goto("/");
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole("heading", { level: 1 })).toHaveAccessibleName("I turn research into products you can try.");
  await expect(hero.getByRole("link", { name: "Try my products" })).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Match my work to your role" })).toBeVisible();
  await expect(page).toHaveTitle("Gaurav Singh: I turn research into products you can try");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  // sameAs: every public account, from the one list in content/profile.ts (LinkedIn and GitHub first)
  expect(ld["@graph"][0]).toMatchObject({ "@type": "Person", name: "Gaurav Singh", sameAs: profile.social.map((s) => s.href) });
  expect(ld["@graph"][0].sameAs.slice(0, 2)).toEqual(["https://www.linkedin.com/in/gaurav-singh-product", "https://github.com/gaurav-product"]);
  expect(JSON.stringify(ld)).not.toMatch(/8127|\+91/); // no phone number
  expect(await page.locator("body").innerText()).not.toContain("Gaurav Kumar Singh"); // legal name is for the formal CV only
  expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toMatch(/^Gaurav Singh/);
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toMatch(/^I'm Gaurav\. I study the problem, test the idea, and build what holds up\./);
  // Home: the fold, three products, AI in check, the brief he rejected, one sentence, one ending
  expect(await page.locator("main section h2").evaluateAll((hs) => hs.map((h) => h.id))).toEqual(["try-h", "ai-h", "brief-h", "contact-h"]);
  await expect(page.getByTestId("home-demo").locator("h3")).toHaveText(["ProofFlow", "Nexus", "VetReady"]);
  await expect(page.locator("#p-hero")).toContainText("CareConnect, my first decision");
  // the 3D city, worlds and tour live in Playground only
  await expect(page.locator('main a[href$="/universe"], main a[href$="/explore"], main a[href$="/tour"], main a[href$="/worlds"]')).toHaveCount(0);
  await page.getByRole("link", { name: "Recruiter Mode" }).first().click();
  await expect(page).toHaveURL(/\/recruiter$/);
  expect(errs).toEqual([]);
});

test("J23 About → How I Think: illustration and interactive loop", async ({ page }) => {
  await page.goto("/about#how-i-think"); // folded under "Show more"; the address opens it
  const sec = page.locator("#how-i-think");
  await expect(sec.locator('[data-cinematic="how-i-think"] img')).toHaveAttribute("alt", /\(Illustration\)$/);
  await expect(sec.getByText("Illustration", { exact: true })).toBeVisible();
  const panel = sec.getByTestId("loop-panel");
  await expect(panel).toContainText("Stage 1 of 8");
  await sec.getByRole("button", { name: "Next" }).click();
  await expect(panel).toContainText("Stage 2 of 8");
  await sec.getByRole("tab", { name: "ITERATE" }).click();
  await expect(panel).toContainText("Stage 8 of 8");
  await sec.getByRole("tab", { name: "ITERATE" }).press("ArrowRight");
  await expect(panel).toContainText("Stage 1 of 8");
});

test("J24 Work — one grid of labelled cards; every piece has a status, and a link or a note saying why not; filters, search and role view stay in the URL", async ({ page }) => {
  const errs = noErrors(page);
  await page.goto("/projects");
  await expect(page.getByRole("heading", { level: 1, name: "Work you can open" })).toBeVisible();
  const cards = page.getByTestId("work-card");
  await expect(cards).toHaveCount(15);
  // each card says what kind of work it is
  for (const [group, label] of [["professional", /^Professional · Team product/], ["building", /^My product · /], ["challenges", /challenge|Participant/], ["take-home", /^Take-home assignment · /], ["academic", /^Academic/], ["tools", /^Tool for myself/], ["writing", /^Research and writing/]] as const) {
    const c = page.locator(`[data-testid=work-card][data-group=${group}]`);
    for (let i = 0; i < await c.count(); i++) await expect(c.nth(i).locator("p").first()).toContainText(label);
  }
  const opener = page.getByRole("button", { name: /^Filter/ }); // phones: one button opens the controls
  if (await opener.isVisible()) await expect(async () => { await opener.click(); await expect(opener).toHaveAttribute("aria-expanded", "true", { timeout: 500 }); }).toPass();
  const wide = await page.evaluate(() => innerWidth >= 1200);
  const show = async (label: string, id: string) => wide
    ? page.getByRole("group", { name: "Show one group" }).getByRole("button", { name: label, exact: true }).click()
    : page.getByTestId("group-view").selectOption(id);
  // every project page is reachable from Work
  for (const p of projects) await expect(page.locator(p.slug === "90-day-case-studies" ? `#p-work a[href$="/case-studies"]` : `#p-work a[href$="/projects/${p.slug}"]`).first()).toBeAttached();
  // group filter, kept in the URL and restored by All
  await show("Challenges", "challenges");
  await expect(page).toHaveURL(/group=challenges/);
  await expect(cards).toHaveCount(2);
  await expect(cards.filter({ hasText: "RupeeRadar" })).toContainText("AI engineering challenge · Jun 2026 · Prototype · not deployed");
  await expect(cards.filter({ hasText: "ProofFlow" })).toContainText("Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant");
  await show("All", "");
  await expect(cards).toHaveCount(15);
  // search
  await page.getByPlaceholder("Search work").fill("sehat");
  await expect(page).toHaveURL(/q=sehat/);
  await expect(cards).toHaveCount(1);
  await page.getByPlaceholder("Search work").fill("zzz");
  await expect(page.locator("#p-work")).toContainText("Nothing matches that yet. Clear the filters to see everything.");
  await page.getByRole("button", { name: "Clear the filters" }).click();
  await expect(cards).toHaveCount(15);
  // role view reorders and links to the matching Recruiter Mode view
  await page.getByTestId("role-view").selectOption("analyst");
  await expect(page).toHaveURL(/role=analyst/);
  await expect(page.getByTestId("role-strip")).toContainText("Product Analyst");
  await expect(page.getByTestId("role-strip").getByRole("link", { name: "Skills for this role" })).toHaveAttribute("href", /\/recruiter\?role=analyst$/);
  expect(errs).toEqual([]);
});

