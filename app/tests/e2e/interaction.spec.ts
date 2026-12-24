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

test("the custom cursor is gone: the native cursor shows everywhere, on desktop and touch", async ({ page }) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  for (const path of ["/", "/projects", "/projects/careconnect"]) {
    await page.goto(path); await ready(page);
    await expect(page.locator(".gos-dot, .gos-ring, .gos-spot")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains("gos-cursor"))).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe("none");
    await expect(page.locator("[data-tilt]")).toHaveCount(0); // no tilt cards either
  }
  expect(errs).toEqual([]);
});

test("a featured card's project name morphs into the project page title (same view-transition name)", async ({ page }) => {
  await page.goto("/"); await ready(page);
  const card = page.getByTestId("featured-card").filter({ hasText: "CareConnect" });
  expect(await card.locator("h3").evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe("project-careconnect");
  await card.getByRole("link", { name: "CareConnect" }).first().click();
  await expect(page).toHaveURL(/\/projects\/careconnect$/);
  // the router updates the URL before the new page is in place, so wait for the project's own title
  await expect(page.getByRole("heading", { level: 1, name: "CareConnect" })).toBeVisible();
  expect(await page.getByRole("heading", { level: 1, name: "CareConnect" }).evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe("project-careconnect");
});

test.describe("Phase 2 — page transitions", () => {
  test("internal links animate; Back, Forward and direct URLs still work", async ({ page }) => {
    await page.addInitScript(countTransitions);
    await page.goto("/about"); await ready(page);
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Experience" }).click();
    await expect(page).toHaveURL(/\/experience$/);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect.poll(() => vtCount(page)).toBe(1); // the router updates the URL first, then starts the transition
    await page.goBack(); await expect(page).toHaveURL(/\/about$/);
    await page.goForward(); await expect(page).toHaveURL(/\/experience$/);
    await page.goto("/research/12"); await expect(page.locator("h1").first()).toBeVisible(); // direct URL
  });

  test("entering the Universe uses the circular reveal", async ({ page }) => {
    // CPU_THROTTLE=6 reproduces a slow CI runner (CDP CPU throttling)
    await maybeSlow(page);
    if (process.env.CPU_THROTTLE) { const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU_THROTTLE) }); }
    await page.addInitScript(countTransitions);
    await page.goto("/projects"); await ready(page);
    await page.locator("#main").getByRole("link", { name: "Explore in 3D", exact: true }).click();
    await expect(page).toHaveURL(/\/universe$/);
    // 1. the reveal flag was applied (recorded when set, so the check cannot be too late)
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vtFlags: string[] }).__vtFlags)).toContain("reveal");
    // 2. the browser's own transition started and finished
    await expect.poll(() => vtCount(page)).toBe(1);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vtDone: number }).__vtDone), { timeout: 10_000 }).toBeGreaterThanOrEqual(1);
    // 3. only then is the flag cleared
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
  });

  test("leaves new-tab clicks, same-page anchors and downloads alone", async ({ page, context }) => {
    await page.addInitScript(countTransitions);
    await page.goto("/"); await ready(page);
    await page.getByRole("link", { name: "See my work" }).click(); // #hash on the same page
    await expect(page).toHaveURL(/\/#work$/);
    expect(await vtCount(page)).toBe(0);
    await page.goto("/projects"); await ready(page);
    // The button sits in a scroll-driven reveal (.chapter-copy), so it moves while the page scrolls: bring it into
    // view and wait until it is still, so the click cannot land beside it on a busy CI runner.
    const read = page.getByRole("link", { name: "Read the case study: CareConnect" });
    await read.scrollIntoViewIfNeeded();
    await expect.poll(async () => {
      const a = await read.boundingBox(); await page.waitForTimeout(100); const b = await read.boundingBox();
      return !!a && !!b && a.x === b.x && a.y === b.y;
    }).toBe(true);
    await page.evaluate(() => document.addEventListener("click", (e) => {
      (window as unknown as { __click: unknown }).__click = { link: (e.target as Element).closest("a")?.getAttribute("aria-label") ?? null, modified: e.ctrlKey || e.metaKey };
    }, { capture: true, once: true }));
    const opened = context.waitForEvent("page");
    await read.click({ modifiers: ["ControlOrMeta"] });
    // the click reached the link with Ctrl/Cmd held …
    expect(await page.evaluate(() => (window as unknown as { __click: unknown }).__click)).toEqual({ link: "Read the case study: CareConnect", modified: true });
    // … and the browser opened it in a new tab
    const popup = await opened;
    await popup.close();
    await expect(page).toHaveURL(/\/projects$/);
    expect(await vtCount(page)).toBe(0);
  });

  test("rapid clicks never get stuck: the last navigation wins and no overlay remains", async ({ page }) => {
    await page.addInitScript(countTransitions);
    await page.goto("/about"); await ready(page);
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("link", { name: "Experience" }).click({ noWaitAfter: true });
    await nav.getByRole("link", { name: "Case studies" }).click({ noWaitAfter: true });
    await nav.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.getByRole("link", { name: "Gaurav.OS — home" }).click(); // still interactive afterwards
    await expect(page).toHaveURL(/\/$/);
  });

  test("browsers without View Transitions (e.g. Firefox) navigate normally", async ({ page }) => {
    await page.addInitScript(() => { delete (Document.prototype as unknown as Record<string, unknown>).startViewTransition; delete (document as unknown as Record<string, unknown>).startViewTransition; });
    const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
    await page.goto("/about", { waitUntil: "networkidle" });
    expect(await page.evaluate(() => "startViewTransition" in document)).toBe(false); // nothing is wrapped or polyfilled
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    expect(await page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
    await page.locator("#main").getByRole("link", { name: "Explore in 3D", exact: true }).click(); // no reveal either
    await expect(page).toHaveURL(/\/universe$/);
    expect(await page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
    expect(errs).toEqual([]);
  });

  /* ---- transition-lifecycle hardening (f38d093) ---- */
  test("lifecycle: rapid navigation — every transition finishes and the flag is always cleared", async ({ page }) => {
    await maybeSlow(page);
    await page.addInitScript(countTransitions);
    await page.goto("/about"); await ready(page);
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const name of ["Experience", "Case studies", "Work", "Contact"]) await nav.getByRole("link", { name }).click({ noWaitAfter: true });
    await expect(page).toHaveURL(/\/contact$/);
    const started = await vtCount(page);
    expect(started).toBeGreaterThanOrEqual(1);
    // interrupted transitions are skipped by the router; skipped ones still settle, so done catches up with started
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vtDone: number }).__vtDone), { timeout: 10_000 }).toBe(started);
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
    await page.getByRole("link", { name: "Gaurav.OS — home" }).click(); // the page is still fully interactive
    await expect(page).toHaveURL(/\/$/);
  });

  test("lifecycle: a skipped transition still navigates and clears the flag", async ({ page }) => {
    await maybeSlow(page);
    // the browser may skip a transition (e.g. tab hidden); simulate by skipping every transition at once
    await page.addInitScript(() => {
      const d = document as Document & { startViewTransition?: (cb: () => unknown) => { skipTransition(): void } };
      const orig = d.startViewTransition?.bind(d);
      if (orig) d.startViewTransition = (cb: () => unknown) => { const t = orig(cb); t.skipTransition(); return t; };
    });
    await page.goto("/projects"); await ready(page);
    await page.locator("#main").getByRole("link", { name: "Explore in 3D", exact: true }).click();
    await expect(page).toHaveURL(/\/universe$/);
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBeNull();
  });

  test("lifecycle: if a transition never reports finishing, the 5 s safety net clears the flag", async ({ page }) => {
    await maybeSlow(page);
    // a transition whose `finished` never settles: the DOM update still runs, so navigation completes
    await page.addInitScript(() => {
      const d = document as unknown as Record<string, unknown>;
      if (d.startViewTransition) d.startViewTransition = (cb: () => unknown) => { void Promise.resolve().then(cb);
        const never = new Promise(() => {});
        return { finished: never, ready: never, updateCallbackDone: Promise.resolve(), skipTransition() {}, types: new Set() };
      };
    });
    await page.goto("/projects"); await ready(page);
    await page.locator("#main").getByRole("link", { name: "Explore in 3D", exact: true }).click();
    await expect(page).toHaveURL(/\/universe$/);
    expect(await page.evaluate(() => document.documentElement.dataset.vt ?? null)).toBe("reveal"); // still set: no finish signal yet
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? null), { timeout: 7_000, intervals: [250] }).toBeNull();
  });

  test("reduced motion: no transition", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", baseURL: "http://127.0.0.1:4173" });
    const page = await ctx.newPage(); await page.addInitScript(countTransitions);
    await page.goto("/about", { waitUntil: "networkidle" });
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    expect(await vtCount(page)).toBe(0);
    await ctx.close();
  });
});
