import { test, expect } from "@playwright/test";
import fs from "node:fs";

const FILM_RE = /\/media\/gaurav-os-intro-45s\.mp4$/;

test("J12 hero: who, what, and the two actions — Try my products and the job link; the CV stays in the header", async ({ page }) => {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/");
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole("heading", { level: 1 })).toHaveAccessibleName("I turn research into products you can try.");
  await expect(hero).toContainText("I'm Gaurav.");
  await expect(page.locator("main").getByRole("link", { name: "Match my work to your role" })).toHaveAttribute("href", /\/fit$/);
  await hero.getByRole("link", { name: "Try my products" }).click();
  await expect(page).toHaveURL(/\/demos$/);
  const cv = page.locator('header a[download="Gaurav-Kumar-Singh-CV.pdf"]').first();
  expect((await page.request.get((await cv.getAttribute("href"))!)).status()).toBe(200);
  expect(errs).toEqual([]);
});

test("J13 reduced motion: nothing on Home moves or waits, and every section is fully visible", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/?nointro");
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && !(a.effect as KeyframeEffect).target?.closest("[data-testid=oz]")).length)).toBe(0);
  await expect(page.locator("[data-wait]")).toHaveCount(0);
  expect(await page.locator("main section").evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === "1"))).toBe(true);
  await ctx.close();
});

test("J13b the research note: the one green mark on Home, and three demos to open", async ({ page }) => {
  await page.goto("/?nointro");
  // the same note is drawn on the three parts of the sheet; it is one mark to look at
  for (const t of await page.locator("main .hl").allTextContents()) expect(t).toBe("Knowing the day's care had happened");
  await expect(page.locator("main .fold-sheet .hl")).toHaveCount(await page.locator("main .hl").count());
  for (const [name, href] of [["ProofFlow", /\/proofflow\/$/], ["Nexus", /\/live\/nexus\//], ["VetReady", /^https:\/\/vet-ready-handover\.lovable\.app/]] as const)
    await expect(page.getByRole("link", { name: `Open the demo: ${name}` })).toHaveAttribute("href", href);
});

test("J14 recruiter mode loads no film, 3D or diagram code", async ({ page }) => {
  const heavy: string[] = [];
  page.on("request", (r) => { if (/\.mp4|Scene-|mermaid|corpus-/.test(r.url())) heavy.push(r.url()); });
  await page.goto("/recruiter");
  await expect(page.getByText("Recruiter Mode · 30-second overview")).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(heavy).toEqual([]);
});

test("J15 research reading page — full text, contents, assumptions, next study", async ({ page }) => {
  await page.goto("/research/90");
  const text = page.getByTestId("study-text");
  // the study's own title renders one level down (the page owns the single h1); the text is unchanged
  await expect(text.locator('[data-l="1"]').first()).toContainText("Health in ChatGPT");
  await expect(page.locator("h1")).toHaveCount(1);
  const words = await text.evaluate((el) => el.textContent!.split(/\s+/).length);
  expect(words).toBeGreaterThan(5000);
  await expect(page.getByText(/at commit 60c3c9b/)).toBeVisible();
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    const first = page.getByRole("navigation", { name: "Contents" }).getByRole("link").first();
    const id = (await first.getAttribute("href"))!.slice(1);
    await first.click();
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  }
  await page.getByRole("tab", { name: "Assumptions" }).click();
  await expect(text).toContainText(/assumption/i);
  await page.getByRole("tab", { name: "Case study" }).click();
  expect(await text.textContent()).not.toMatch(/8127|\+91 ?8/); // owner's phone is redacted
});

test("J16 Oz docked on the Ask page", async ({ page }) => {
  // one character everywhere: the Ask page shows a large Oz beside the conversation and the floating launcher steps away
  await page.goto("/ask");
  const ask = page.getByTestId("oz-ask");
  const oz = ask.locator("svg.oz");
  await expect(oz).toHaveAttribute("aria-hidden", "true");
  expect((await oz.boundingBox())!.width).toBeGreaterThan(100);
  await expect(page.locator(".oz-launch")).toHaveCount(0);
  await expect(page.getByTestId("robo-guide")).toHaveCount(0);
  // every expression comes from a state: typing makes him curious, an empty box lets him relax
  await expect(oz).toHaveAttribute("data-state", /greeting|idle/);
  await page.locator("#oz-input").fill("Can he join");
  await expect(oz).toHaveAttribute("data-expr", "curious");
  await page.locator("#oz-input").fill("");
  await expect(oz).toHaveAttribute("data-state", "idle");
  // leaving the page brings the launcher back
  await page.goto("/about");
  await expect(page.locator(".oz-launch")).toHaveCount(1);
});

test("J17 the menu: every place in it works, at every size", async ({ page }) => {
  const targets = ["Home", "Try my products", "Experience", "Case studies", "Product Thinking", "Skills", "Proof", "Contact", "Recruiter Mode"];
  for (const name of targets) {
    await page.goto("/about");
    await page.getByRole("button", { name: "More", exact: true }).click();
    const drawer = page.getByRole("dialog", { name: "Site menu" });
    await drawer.getByRole("link", { name, exact: true }).click();
    await expect(drawer).toHaveCount(0);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Site menu" })).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator(".site-top").getByRole("link", { name: "Download CV" }).click()]);
  expect(fs.readFileSync((await dl.path())!).subarray(0, 4).toString()).toBe("%PDF");
});

// Oz never covers text or a button; on phones he is in More, except on Home.
const ozCovers = () => {
  const oz = document.querySelector<HTMLElement>("[data-testid=oz]");
  if (!oz || oz.hasAttribute("data-stepped-aside")) return false;
  const b = oz.getBoundingClientRect(), hits = (r: DOMRect) => r.width > 1 && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
  // a screen that runs out of its card: only the part inside the card is on the page
  const seen = (e: Element) => { const r = e.getBoundingClientRect(), f = e.closest("[data-shot], .project-shot")?.getBoundingClientRect(); return f ? new DOMRect(r.x, r.y, r.width, Math.max(0, Math.min(r.bottom, f.bottom) - r.y)) : r; };
  for (const e of document.querySelectorAll("main a, main button, main img, main input, footer a")) if (hits(seen(e)) && getComputedStyle(e).visibility !== "hidden") return `${e.tagName}: ${e.textContent}`;
  // the real lines of text, not their boxes: the empty end of a line is free
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), line = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent!.trim() || !n.parentElement!.closest("main, footer") || n.parentElement!.closest(".sr-only, details:not([open])")) continue;
    line.selectNodeContents(n); if ([...line.getClientRects()].some(hits)) return n.textContent!;
  }
  return false;
};

test("Oz never covers text or a button while you scroll a long page", async ({ page }, info) => {
  if (info.project.name !== "mobile") await page.setViewportSize({ width: 1280, height: 800 });
  for (const url of ["/projects/careconnect", "/experience", "/case-studies"]) {
    await page.goto(url);
    await page.waitForTimeout(500);
    const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= h; y += Math.max(300, Math.round(h / 12))) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(260);
      expect(await page.evaluate(ozCovers), `${url} at ${y}px`).toBe(false);
    }
  }
});

test("on phones Oz is in More on every page except Home", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone behaviour");
  await page.goto("/about"); await page.waitForTimeout(500);
  await expect(page.locator(".oz-launch")).toBeHidden();
  await page.getByRole("button", { name: "More", exact: true }).tap(); await page.getByTestId("oz-tab").tap();
  await expect(page.locator("#oz-panel")).toBeVisible();
});
