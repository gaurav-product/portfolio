import { test, expect, type Page } from "@playwright/test";

/* Soft click sounds: off by default, one sound for one action, and never in the way. A stand-in for the browser's
   audio writes down the first note of each sound, so every browser is checked the same way. */
const NOTE: Record<number, string> = { 1150: "tap", 520: "open", 760: "close", 392: "theme", 659: "done" };
type W = Window & { __notes: number[]; __made: number };

async function fake(page: Page, broken = false) {
  await page.addInitScript((broken) => {
    const w = window as unknown as W & { AudioContext: unknown }; w.__notes = []; w.__made = 0;
    sessionStorage.setItem("oz-nudged", "1");
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    w.AudioContext = class {
      state = "running"; currentTime = 0; destination = {}; fresh = false;
      constructor() { w.__made++; if (broken) throw new Error("blocked"); }
      resume() { return Promise.resolve(); }
      createBiquadFilter() { this.fresh = true; return { type: "", frequency: param(), connect() {} }; }
      createGain() { return { gain: param(), connect: (x: unknown) => x }; }
      createOscillator() { const f = param(), first = this.fresh; this.fresh = false; f.setValueAtTime = ((v: number) => { if (first) w.__notes.push(v); }) as never; return { type: "", frequency: f, connect: (x: unknown) => x, start() {}, stop() {} }; }
    };
  }, broken);
}
/** What was heard since the last look. */
const heard = async (page: Page) => { await page.waitForTimeout(350); return (await page.evaluate(() => (window as unknown as W).__notes.splice(0))).map((n) => NOTE[n] ?? String(n)); };
const more = (page: Page) => page.getByRole("button", { name: "More", exact: true });
const turnOn = async (page: Page) => { await more(page).click(); await page.getByRole("switch", { name: "Sound" }).click(); };

for (const [w, h] of [[1280, 800], [390, 844]]) test.describe(`sound, ${w} px`, () => {
  test.beforeEach(async ({ page }, info) => { test.skip(info.project.name === "webkit-phone" && w > 390, "a phone screen"); await page.setViewportSize({ width: w, height: h }); });

  test("off by default: nothing is loaded and nothing plays; on: one sound for one action", async ({ page }) => {
    const files: string[] = []; page.on("request", (r) => { if (/soundbox/.test(r.url())) files.push(r.url()); });
    await fake(page); await page.goto("/"); await page.waitForTimeout(500);
    await page.getByTestId("theme-button").click(); await more(page).click();
    const sw = page.getByRole("switch", { name: "Sound" });
    await expect(sw).toHaveAttribute("aria-checked", "false");
    expect(await heard(page)).toEqual([]); expect(files).toEqual([]); expect(await page.evaluate(() => (window as unknown as W).__made)).toBe(0);

    await sw.click(); await expect(sw).toHaveAttribute("aria-checked", "true");
    expect(await heard(page)).toEqual(["open"]); expect(files.length).toBeGreaterThan(0);
    await page.keyboard.press("Escape"); expect(await heard(page)).toEqual(["close"]);
    await more(page).click(); expect(await heard(page)).toEqual(["open"]);
    await page.locator(".more-link", { hasText: "Close menu" }).click(); expect(await heard(page)).toEqual(["close"]);
    await page.getByTestId("theme-button").click(); await page.waitForTimeout(500); expect(await heard(page)).toEqual(["theme"]);
    // scrolling, hovering and the big moment are silent
    await page.evaluate(async () => { for (let y = 0; y < 3000; y += 150) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 16)); } }); await page.mouse.move(w / 2, 40);
    expect(await heard(page)).toEqual([]);
    // a menu link taps, and nothing else
    await more(page).click(); await heard(page);
    await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact/); expect(await heard(page)).toEqual(["tap"]);
    // Oz opens and closes like the menu
    await more(page).click(); await heard(page); await page.getByTestId("oz-tab").click(); await expect(page.getByTestId("oz-panel")).toBeVisible();
    expect(await heard(page)).toEqual(["open"]);
    await page.getByTestId("oz-panel").getByRole("button", { name: "Minimise Oz" }).click(); expect(await heard(page)).toEqual(["close"]);
    // a main button; the CV
    await page.goto("/"); await page.waitForTimeout(600); expect(await heard(page)).toEqual([]);
    await page.locator("#p-hero").getByRole("link", { name: "Try my products" }).click(); await expect(page).toHaveURL(/\/demos/); expect(await heard(page)).toEqual(["tap"]);
    await page.locator(".site-top a[download]").click(); expect(await heard(page)).toEqual(["done"]);
  });

  test("the choice is remembered, and off is silent", async ({ page }) => {
    await fake(page); await page.goto("/"); await page.waitForTimeout(400); await turnOn(page);
    await page.goto("/proof"); await page.waitForTimeout(500); expect(await heard(page)).toEqual([]);
    await more(page).click(); const sw = page.getByRole("switch", { name: "Sound" });
    await expect(sw).toHaveAttribute("aria-checked", "true"); expect(await heard(page)).toEqual(["open"]);
    await sw.click(); await expect(sw).toHaveAttribute("aria-checked", "false");
    await page.keyboard.press("Escape"); await page.getByTestId("theme-button").click(); expect(await heard(page)).toEqual([]);
  });

  test("the keyboard turns it on; blocked sound changes nothing else", async ({ page }) => {
    const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await fake(page, true); await page.goto("/"); await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady);
    await more(page).focus(); await page.keyboard.press("Enter"); await expect(page.getByRole("dialog").getByRole("link", { name: "Home" })).toBeFocused();
    const sw = page.getByRole("switch", { name: "Sound" }); await sw.focus(); await page.keyboard.press("Space");
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape"); await page.getByTestId("theme-button").click();
    await more(page).click(); await page.getByRole("dialog").getByRole("link", { name: "Contact" }).click(); await expect(page).toHaveURL(/\/contact/);
    expect(errors).toEqual([]);
  });
});

test("copying the email says done, and Oz's voice is never covered", async ({ page }) => {
  await fake(page);
  await page.addInitScript(() => { localStorage.setItem("gos-sound", "on"); Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.resolve() }, configurable: true }); });
  await page.goto("/contact"); await page.waitForTimeout(500);
  await page.getByRole("button", { name: /copy/i }).first().click(); expect(await heard(page)).toEqual(["done"]);
  await page.evaluate(() => Object.defineProperty(window, "speechSynthesis", { value: { speaking: true, pending: false, cancel() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} }, configurable: true }));
  await page.getByTestId("theme-button").click(); expect(await heard(page)).toEqual([]);
});
