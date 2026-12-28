import { test, expect, type Page } from "@playwright/test";

/** Interaction: the native cursor (the custom cursor and tilt cards were removed in the 2027 rebuild) and page transitions. */
/** Wait until the app has started (hydrated) and the transition listener is mounted. Before that, links
 *  are plain links — a full page load with no transition, by design. */
/** SLOW_JS=<ms> delays every JS module, like a cold, busy CI runner (used to verify the ready() wait). */
const maybeSlow = async (p: Page) => { const ms = Number(process.env.SLOW_JS || 0); if (ms) await p.route("**/assets/*.js", async (r) => { await new Promise((res) => setTimeout(res, ms)); await r.continue(); }); };
const ready = (p: Page) => p.waitForFunction(() => "vtReady" in document.documentElement.dataset, null, { timeout: 15_000 });
const countTransitions = () => {
  const w = window as unknown as { __vt: number; __vtDone: number; __vtFlags: string[] }; w.__vt = 0; w.__vtDone = 0; w.__vtFlags = [];
  const d = document as Document & { startViewTransition?: (cb: () => unknown) => { finished: Promise<unknown> } };
  const orig = d.startViewTransition?.bind(d);
  if (orig) d.startViewTransition = (cb: () => unknown) => { w.__vt++; const t = orig(cb); t.finished.finally(() => { w.__vtDone++; }); return t; };
  // record every value the reveal flag takes, however briefly (the observer attaches once <html> exists)
  const watch = () => new MutationObserver(() => { const v = document.documentElement.dataset.vt; if (v) w.__vtFlags.push(v); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-vt"] });
  if (document.documentElement) watch(); else { const t = setInterval(() => { if (document.documentElement) { clearInterval(t); watch(); } }, 1); }
};
const vtCount = (p: Page) => p.evaluate(() => (window as unknown as { __vt: number }).__vt);
const rot = (p: Page, sel: ReturnType<Page["locator"]>) => sel.evaluate((el) => ({ rx: parseFloat(el.style.getPropertyValue("--rx") || "0"), ry: parseFloat(el.style.getPropertyValue("--ry") || "0"), tilting: el.classList.contains("is-tilting") }));

  test("entering the Universe uses the circular reveal", async ({ page }) => {
    // CPU_THROTTLE=6 reproduces a slow CI runner (CDP CPU throttling)
    await maybeSlow(page);
    if (process.env.CPU_THROTTLE) { const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU_THROTTLE) }); }
    await page.addInitScript(countTransitions);
    await page.goto("/playground"); await ready(page);
    await page.getByTestId("playground-list").getByRole("link", { name: /Solar system/ }).click();
    await expect(page).toHaveURL(/\/universe$/);
    // 1. the reveal flag was applied (recorded when set, so the check cannot be too late)
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vtFlags: string[] }).__vtFlags)).toContain("reveal");
    // 2. the browser's own transition started and finished
    await expect.poll(() => vtCount(page)).toBe(1);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vtDone: number }).__vtDone), { timeout: 10_000 }).toBeGreaterThanOrEqual(1);
    // 3. only then is the flag cleared
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
  });
