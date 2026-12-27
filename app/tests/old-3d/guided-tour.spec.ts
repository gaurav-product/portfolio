import { test, expect, type Page } from "@playwright/test";
import { projects } from "../../src/content/projects";

const TOUR_PROJECTS = projects.filter((p) => p.slug !== "90-day-case-studies").length;

/** Final master pass: hero, guided tour, case-study feature, Skills, Learning, Product Thinking and Research. */
const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };

test.describe("guided tour", () => {
  test("starts in auto mode, shows progress, Next/Previous move between chapters", async ({ page }) => {
    const errs = noErrors(page);
    await page.goto("/tour");
    const tour = page.getByTestId("tour");
    await expect(tour).toHaveAttribute("data-state", /playing|held/);
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "intro");
    await expect(page.getByTestId("tour-progress")).toHaveCount(1);
    await expect(page.getByTestId("tour-chapter")).toHaveCount(8);
    await page.getByTestId("tour-next").click();
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "experience");
    await expect(page).toHaveURL(/stage=experience/);
    await page.getByTestId("tour-prev").click();
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "intro");
    expect(errs).toEqual([]);
  });

  test("auto mode advances on its own when nobody is interacting", async ({ page }) => {
    await page.goto("/tour");
    await page.mouse.move(2, 2); // outside the stage, so the tour is not holding for a reader
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "experience", { timeout: 15_000 });
  });

  test("pause/resume, and the tour pauses while the tab is hidden", async ({ page }) => {
    await page.goto("/tour");
    await page.mouse.move(2, 2);
    const tour = page.getByTestId("tour");
    await page.getByTestId("tour-pause").click();
    await expect(tour).toHaveAttribute("data-state", "paused");
    await expect(page.getByTestId("tour-pause")).toHaveAttribute("aria-pressed", "true");
    expect(await page.getByTestId("tour-progress").evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
    await page.getByTestId("tour-pause").click();
    await page.mouse.move(2, 2);
    await expect(tour).toHaveAttribute("data-state", "playing");
    await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
    await expect(tour).toHaveAttribute("data-state", "hidden");
    expect(await page.getByTestId("tour-progress").evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
  });

  test("manual mode never advances on its own; keyboard arrows move; Escape exits", async ({ page }) => {
    await page.goto("/tour");
    await page.getByTestId("mode-manual").click();
    await expect(page.getByTestId("tour")).toHaveAttribute("data-state", "manual");
    await expect(page.getByTestId("tour-pause")).toHaveCount(0);
    await page.waitForTimeout(8_500); // longer than the first chapter's dwell
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "intro");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "experience");
    await expect(page).toHaveURL(/mode=manual/);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/$/);
  });

  test("deep link to a chapter hydrates without errors and ends at a closing chapter that stops", async ({ page }) => {
    const errs = noErrors(page);
    await page.goto("/tour?stage=projects");
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "projects");
    // every project in the tour, each with a status and a case-study link
    await expect(page.getByTestId("tour-stage").getByRole("link", { name: /Case study/ })).toHaveCount(TOUR_PROJECTS);
    await page.goto("/tour?stage=close");
    await expect(page.getByTestId("tour")).toHaveAttribute("data-state", "done");
    await expect(page.getByTestId("tour-next")).toBeDisabled();
    await expect(page.getByTestId("tour-progress")).toHaveCount(1);
    expect(errs).toEqual([]);
  });

  test("Skip tour goes to the project list; the research chapter says these are not launched products", async ({ page }) => {
    await page.goto("/tour?stage=research");
    await expect(page.getByTestId("tour-stage")).toContainText("I didn't launch them");
    await page.getByTestId("tour-skip").click();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("the learning chapter keeps the programme clarification (not an IIT degree)", async ({ page }) => {
    await page.goto("/tour?stage=learning&mode=manual");
    await expect(page.getByTestId("tour-stage")).toContainText("not an IIT degree");
  });

  test("reduced motion starts the tour in manual mode", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/tour");
    await expect(page.getByTestId("tour")).toHaveAttribute("data-state", "manual");
    await ctx.close();
  });

  test("phone: controls fit on screen and stay usable", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto("/tour?stage=skills&mode=manual");
    for (const id of ["tour-prev", "tour-next", "tour-exit"]) {
      const b = (await page.getByTestId(id).boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(390); expect(b.y + b.height).toBeLessThanOrEqual(844);
      expect(b.height).toBeGreaterThanOrEqual(40);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.getByTestId("tour-next").tap();
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "research");
    await ctx.close();
  });
  test("user navigation moves focus to the new chapter heading (keyboard and buttons)", async ({ page }) => {
    await page.goto("/tour?mode=manual");
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "intro");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "experience");
    await expect(page.getByRole("heading", { level: 1, name: "Experience" }).or(page.locator("[data-stage-title]"))).toBeFocused();
    await page.getByTestId("tour-next").click();
    await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "thinking");
    await expect(page.locator("[data-stage-title]")).toBeFocused();
  });

  for (const [w, h] of [[320, 568], [360, 740], [390, 664], [412, 839]] as const) {
    test(`phone ${w}px: top bar and footer fit, Skip is available, Oz never covers a control`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      // both modes: Auto adds the Pause button to the footer row, which is where room is tightest
      for (const mode of ["manual", "auto"] as const) {
        await page.goto(`/tour?stage=research${mode === "manual" ? "&mode=manual" : ""}`);
        await expect(page.getByTestId("tour-stage")).toHaveAttribute("data-stage", "research");
        await expect(page.getByTestId("tour-pause")).toHaveCount(mode === "auto" ? 1 : 0);
        const oz = await page.getByTestId("oz").boundingBox();
        const ids = ["tour-exit", "mode-auto", "mode-manual", "tour-skip", "tour-prev", "tour-next", ...(mode === "auto" ? ["tour-pause"] : []), "tour-status"];
        for (const id of ids) {
          const el = page.getByTestId(id);
          await expect(el, `${mode}: ${id}`).toBeVisible();
          const b = (await el.boundingBox())!;
          if (id === "tour-status" && b.width <= 2) continue; // narrowest phones: kept for screen readers only (the chapter bar shows progress)
          expect(b.x, id).toBeGreaterThanOrEqual(0); expect(b.x + b.width, id).toBeLessThanOrEqual(w); expect(b.y + b.height, id).toBeLessThanOrEqual(h);
          if (id !== "tour-status") expect(b.height, id).toBeGreaterThanOrEqual(40);
          if (oz && /prev|next|pause|status/.test(id)) expect(b.x + b.width <= oz.x || b.y + b.height <= oz.y, `${mode}: ${id} clear of Oz`).toBe(true);
        }
        await expect(page.getByTestId("tour-exit")).toHaveAccessibleName(/Exit/);
        await expect(page.getByTestId("tour-prev")).toHaveAccessibleName(/Previous/);
        if (mode === "auto") await expect(page.getByTestId("tour-pause")).toHaveAccessibleName(/Pause|Resume/);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      }
      await ctx.close();
    });
  }
});
