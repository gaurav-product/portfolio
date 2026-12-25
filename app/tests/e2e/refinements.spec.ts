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
  await expect(page).toHaveURL(/\/projects$/);
  const cv = page.locator('header a[download="Gaurav-Kumar-Singh-CV.pdf"]').first();
  expect((await page.request.get((await cv.getAttribute("href"))!)).status()).toBe(200);
  expect(errs).toEqual([]);
});

test("J13 reduced motion: the four research-to-product steps are all on screen, nothing animates", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  const steps = page.locator("[data-testid=research-to-product] [data-step]");
  await expect(steps).toHaveCount(4);
  await steps.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  expect(await steps.evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))).toEqual(["1", "1", "1", "1"]);
  await ctx.close();
});

test("J13b research to product: a swipe row on phones; on wide screens the note copies land on their themes and are cleaned up", async ({ browser }) => {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await phone.newPage();
  await p.goto("/");
  const list = p.getByTestId("research-to-product");
  await expect(list.locator("[data-step]")).toHaveCount(4);
  expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth + 100)).toBe(true);
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await expect(list).toHaveAttribute("tabindex", "0");
  await phone.close();

  const wide = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const w = await wide.newPage();
  const errs: string[] = []; w.on("pageerror", (e) => errs.push(e.message));
  await w.goto("/?nointro");
  await w.waitForLoadState("networkidle");
  const top = await w.evaluate(() => document.querySelector("[data-testid=research-to-product]")!.closest("section")!.getBoundingClientRect().top + scrollY);
  await w.evaluate((y) => scrollTo(0, y + 1600), top);
  await expect.poll(() => w.evaluate(() => getComputedStyle(document.querySelector("[data-screen]")!).clipPath)).toMatch(/inset\(0(%|px)?\)|none/);
  // every slot ends fully visible; the travelling copies are hidden and never announced
  expect(await w.locator("[data-slot]").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))).toEqual(["1", "1", "1"]);
  expect(await w.locator("[data-notes] > [aria-hidden=true]").evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === "0"))).toBe(true);
  // leaving the page removes the copies
  await w.getByRole("link", { name: "Experience", exact: true }).first().click();
  await expect(w.locator("[data-notes] > [aria-hidden=true]")).toHaveCount(0);
  expect(errs).toEqual([]);
  await wide.close();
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
  const targets = ["Home", "Work", "Experience", "Case studies", "Now", "About", "Contact", "Recruiter Mode", "Project case studies", "Product Thinking tools", "Skills library", "Ask Gaurav"];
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
