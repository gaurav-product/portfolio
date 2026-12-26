import { test, expect } from "@playwright/test";
import fs from "node:fs";

const FILM_RE = /\/media\/gaurav-os-intro-45s\.mp4$/;

test("J12 hero: who, what, and the two actions — Try my products and the job link; the CV stays in the header", async ({ page }) => {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/");
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole("heading", { level: 1 })).toContainText("Gaurav Singh.");
  await expect(hero.getByRole("heading", { level: 1 })).toContainText("I turn research into products you can try.");
  await expect(hero.getByRole("link", { name: "Hiring? Make this page about your job" })).toHaveAttribute("href", /\/fit$/);
  await hero.getByRole("link", { name: "Try my products" }).click();
  await expect(page).toHaveURL(/\/demos$/);
  const cv = page.locator('header a[download="Gaurav-Kumar-Singh-CV.pdf"]').first();
  expect((await page.request.get((await cv.getAttribute("href"))!)).status()).toBe(200);
  expect(errs).toEqual([]);
});

test("J13 reduced motion: Home's headline is not split, and every section is fully visible", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/?nointro");
  await page.waitForTimeout(600);
  expect(await page.locator("[data-split] *").count()).toBe(0);
  expect(await page.locator("main section").evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === "1"))).toBe(true);
  await ctx.close();
});

test("J13b the decision's research note: the one green mark on paper, with the decision log linked", async ({ page }) => {
  await page.goto("/?nointro");
  const d = page.getByTestId("home-decision");
  await expect(d.locator(".hl")).toHaveText("Proving the day's care happened");
  await expect(page.locator("main .hl")).toHaveCount(1);
  await expect(d.getByRole("link", { name: /Try the CareConnect demo/ })).toHaveAttribute("href", /\/live\/careconnect\//);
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

test("J17 mobile menu — every drawer destination works", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1440) >= 1440, "Drawer is used below 1440px");
  const targets = ["Home", "Work", "Experience", "Case studies", "About", "Contact", "Recruiter Mode", "Product Thinking tools", "Skills library", "Ask Gaurav"];
  for (const name of targets) {
    await page.goto("/about");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Site menu" });
    await drawer.getByRole("link", { name, exact: true }).click();
    await expect(drawer).toHaveCount(0);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Site menu" })).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), (async () => { await page.getByRole("button", { name: "Open menu" }).click(); await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name: "Download CV" }).click(); })()]);
  expect(fs.readFileSync((await dl.path())!).subarray(0, 4).toString()).toBe("%PDF");
});

// Stage 3.3: Oz never covers text or a button; on phones he hides while the visitor scrolls down.
const ozCovers = () => {
  const oz = document.querySelector<HTMLElement>("[data-testid=oz]");
  if (!oz || oz.hasAttribute("data-stepped-aside")) return false;
  const b = oz.getBoundingClientRect();
  for (const fx of [0.2, 0.5, 0.8]) for (const fy of [0.2, 0.5, 0.8]) {
    for (const el of document.elementsFromPoint(b.left + b.width * fx, b.top + b.height * fy)) {
      if (oz.contains(el)) continue;
      const r = el.closest("p, h1, h2, h3, h4, li, a, button, label, img, input, td, th, dd, dt, figcaption, blockquote");
      if (r && (r.tagName === "IMG" || (r.textContent ?? "").trim())) return `${r.tagName}: ${(r.textContent ?? "").trim().slice(0, 40)}`;
    }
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

test("on phones Oz hides while you scroll down and comes back when you scroll up", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone behaviour");
  await page.goto("/about");
  await page.waitForTimeout(500);
  const oz = page.getByTestId("oz");
  await page.mouse.wheel(0, 600); await page.waitForTimeout(150); await page.mouse.wheel(0, 600);
  await expect(oz).toHaveAttribute("data-aside-reason", "scroll");
  await page.mouse.wheel(0, -300);
  await expect(oz).not.toHaveAttribute("data-aside-reason", "scroll");
});
