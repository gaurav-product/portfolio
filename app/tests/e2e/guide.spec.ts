import { test, expect, type Page } from "@playwright/test";

/**
 * Oz, the Gaurav.OS guide. Browser speech engines are replaced with
 * deterministic fakes (headless Chromium has no voices and no microphone), so
 * these tests prove the wiring — start, interrupt, permission errors — not the
 * quality of any real voice.
 */
const FAKE_SPEECH = () => {
  const w = window as unknown as Record<string, unknown>;
  const log: string[] = ((w.__speech = []) as string[]);
  class Utt { text: string; lang = ""; rate = 1; pitch = 1; voice: unknown = null; onstart?: () => void; onend?: () => void; onerror?: (e: unknown) => void; onboundary?: () => void; constructor(t: string) { this.text = t; } }
  let current: Utt | null = null, timer: ReturnType<typeof setTimeout> | undefined;
  const synth = {
    speaking: false, pending: false, paused: false,
    getVoices: () => [{ name: "Fake Heera", lang: "en-IN", default: true, localService: true, voiceURI: "fake-en-IN" }, { name: "Fake Kalpana", lang: "hi-IN", default: false, localService: true, voiceURI: "fake-hi-IN" }],
    speak(u: Utt) { log.push(`speak:${u.lang}:${u.text.slice(0, 40)}`); current = u; synth.speaking = true; setTimeout(() => u.onstart?.(), 10); timer = setTimeout(() => { synth.speaking = false; if (current === u) u.onend?.(); }, 1500); },
    cancel() { log.push("cancel"); if (timer) clearTimeout(timer); const u = current; current = null; synth.speaking = false; u?.onend?.(); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, onvoiceschanged: null,
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  w.SpeechSynthesisUtterance = Utt;
  class Rec {
    lang = ""; interimResults = false; continuous = false; maxAlternatives = 1;
    onresult: ((e: unknown) => void) | null = null; onerror: ((e: unknown) => void) | null = null; onend: (() => void) | null = null;
    start() {
      log.push(`listen:${this.lang}`);
      setTimeout(() => {
        if (localStorage.getItem("__mic") === "denied") { this.onerror?.({ error: "not-allowed" }); this.onend?.(); return; }
        this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "What has Gaurav built?" } }] });
        this.onend?.();
      }, 200);
    }
    stop() { this.onend?.(); } abort() { log.push("abort"); }
  }
  w.SpeechRecognition = Rec; w.webkitSpeechRecognition = Rec;
};

async function openOz(page: Page) {
  await page.getByRole("button", { name: "Open Oz, the Gaurav.OS AI Guide" }).click();
  await expect(page.getByTestId("oz-panel")).toBeVisible();
}
const speech = (page: Page) => page.evaluate(() => (window as unknown as { __speech: string[] }).__speech);

test.beforeEach(async ({ page }) => { await page.addInitScript(FAKE_SPEECH); });

test("Oz is on every page (except the CV) and keeps the conversation across navigation", async ({ page }) => {
  for (const p of ["/?nointro", "/projects", "/about", "/contact"]) {
    await page.goto(p);
    await expect(page.getByTestId("oz")).toBeVisible();
  }
  await page.goto("/cv");
  await expect(page.getByTestId("oz")).toHaveCount(0);

  await page.goto("/?nointro");
  await openOz(page);
  await page.locator("#oz-input").fill("open RupeeRadar");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/rupee-radar/);
  await expect(page.getByTestId("oz-log")).toContainText("open RupeeRadar");
});

test("never speaks or listens on its own", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  await page.waitForTimeout(800);
  expect(await speech(page)).toEqual([]);
  await page.locator("#oz-input").fill("What has Gaurav built?");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("oz-log")).toContainText("RupeeRadar");
  expect((await speech(page)).filter((s) => s.startsWith("speak") || s.startsWith("listen"))).toEqual([]);
});

test("typed question gets a grounded answer; unsupported question gets the refusal line", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  const log = page.getByTestId("oz-log");
  await page.locator("#oz-input").fill("Tell me about his product experience");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(log).toContainText("Adhyatm Sadhna Kendra");
  await expect(log.getByTestId("oz-tag").first()).toHaveText("Checked answer");
  await page.locator("#oz-input").fill("What is Aaroh's revenue?");
  await page.keyboard.press("Enter");
  await expect(log).toContainText("I don't have verified information about that. No user, revenue or funding figures are recorded for Aaroh");
});

test("Hindi and Hinglish replies", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  const log = page.getByTestId("oz-log");
  await page.locator("#oz-input").fill("गौरव के प्रोजेक्ट्स दिखाओ");
  await page.keyboard.press("Enter");
  await expect(log.locator("text=/प्रोजेक्ट/").last()).toBeVisible();
  await page.locator("#oz-input").fill("Gaurav ki salary kya hai");
  await page.keyboard.press("Enter");
  await expect(log).toContainText("Salary aur phone number yahan share nahi kiye jaate");
});

test("voice on: speaks the answer with an Indian voice, and Stop interrupts", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  const toggle = page.getByRole("button", { name: "Speak replies aloud" });
  if ((await toggle.getAttribute("aria-pressed")) !== "true") await toggle.click();
  await page.locator("#oz-input").fill("What has Gaurav built?");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("oz-status")).toContainText(/speaking|talking/i);
  expect((await speech(page)).some((s) => s.startsWith("speak:en-IN"))).toBe(true);
  await page.getByRole("button", { name: "Stop speaking" }).click();
  expect(await speech(page)).toContain("cancel");
  await expect(page.getByRole("button", { name: "Send" })).toBeVisible();
});

test("microphone: one utterance per press, transcript is answered", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  await page.getByRole("button", { name: "Ask with your voice" }).click();
  await expect(page.getByTestId("oz-log")).toContainText("What has Gaurav built?");
  await expect(page.getByTestId("oz-log")).toContainText("RupeeRadar");
  expect((await speech(page)).filter((s) => s.startsWith("listen"))).toEqual(["listen:en-IN"]);
});

test("microphone permission denied shows a recoverable message and text still works", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("__mic", "denied"));
  await page.goto("/?nointro");
  await openOz(page);
  await page.getByRole("button", { name: "Ask with your voice" }).click();
  await expect(page.getByRole("alert")).toContainText(/microphone/i);
  await page.locator("#oz-input").fill("I'm a recruiter");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("oz-log")).toContainText(/recruiter/i);
});

test("keyboard: open with Enter, Escape minimises and returns focus; arrows move Oz", async ({ page }) => {
  await page.goto("/?nointro");
  const launch = page.getByRole("button", { name: "Open Oz, the Gaurav.OS AI Guide" });
  await launch.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("oz-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("oz-panel")).toHaveCount(0);
  await expect(page.locator(".oz-launch")).toBeFocused();
  const before = await page.getByTestId("oz").boundingBox();
  await page.keyboard.press("Shift+ArrowLeft");
  const after = await page.getByTestId("oz").boundingBox();
  expect(after!.x).toBeLessThan(before!.x);
});

test("drag repositions Oz and the position persists; dropped on words, he goes back to his corner", async ({ page }) => {
  await page.goto("/?nointro"); await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady);
  const btn = page.locator(".oz-launch");
  const b = (await btn.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x - 200, b.y + 40, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByTestId("oz-panel")).toHaveCount(0); // a drag is not a click
  const moved = (await btn.boundingBox())!;
  expect(moved.x).toBeLessThan(b.x - 100);
  await page.reload();
  // the saved position is applied once the app has loaded, so wait for it rather than reading once
  await expect.poll(async () => Math.abs((await page.locator(".oz-launch").boundingBox())!.x - moved.x)).toBeLessThan(4);
  const now = (await btn.boundingBox())!;
  await page.mouse.move(now.x + 30, now.y + 30); await page.mouse.down(); await page.mouse.move(300, 300, { steps: 8 }); await page.mouse.up(); // the title
  await expect.poll(async () => Math.abs((await btn.boundingBox())!.x - b.x)).toBeLessThan(4);
});

test("reduced motion: Oz does not animate", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:4173/?nointro");
  const anim = await page.locator(".oz-float").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("none");
  await ctx.close();
});

test("the panel is glass, but nearly solid and blurred, so page text never shows through the answers", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  const look = await page.getByTestId("oz-panel").evaluate((el) => { const s = getComputedStyle(el); return { bg: s.backgroundColor, blur: s.backdropFilter }; });
  expect(Number(look.bg.match(/[\d.]+(?=\)$)/)![0])).toBeGreaterThanOrEqual(0.9);
  expect(look.blur).toContain("blur(");
});

test("quick paths, then a project card with a real screenshot, the evidence and three next questions", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  await expect(page.getByTestId("oz-quick").getByRole("button")).toHaveText(["I'm a recruiter", "Give me 60 seconds", "Show me a demo", "Check my fit", "Take the 60-second tour"]);
  await page.locator("#oz-input").fill("Tell me about CareConnect");
  await page.keyboard.press("Enter");
  const shot = page.getByTestId("oz-card").getByRole("img");
  await expect(shot).toBeVisible();
  await expect.poll(() => shot.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
  const evidence = page.getByTestId("oz-evidence");
  const repo = evidence.getByRole("link", { name: /Repository/ });
  await expect(repo).toBeHidden();
  await evidence.getByText("Show me the evidence").click();
  await expect(repo).toBeVisible();
  await expect(evidence.getByText("Hide the evidence")).toBeVisible();
  await expect(page.getByTestId("oz-next").getByRole("button")).toHaveCount(3);
  await expect(page.getByTestId("oz-tag")).toHaveText("Checked answer");
});

test("'Check my fit' opens the tool, and 'Show me a demo' offers the demos that are live", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  await page.getByTestId("oz-quick").getByRole("button", { name: "Show me a demo" }).click();
  // a way to try something is a button straight away, not folded into the evidence
  await expect(page.getByTestId("oz-log").getByRole("link", { name: /Try my products/ })).toHaveAttribute("href", /\/demos$/);
  await expect(page.getByTestId("oz-log").getByRole("link", { name: /Open SehatBench/ })).toHaveAttribute("href", /\/projects\/sehatbench#try$/);
  await expect(page.getByTestId("oz-log")).toContainText("VetReady");
  await page.locator("#oz-input").fill("Check my fit");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/fit\/?$/);
});

test("the 60-second tour walks through three projects with Next and Stop", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  await page.getByRole("button", { name: "Take the 60-second tour" }).click();
  const log = page.getByTestId("oz-log"), tour = page.getByTestId("oz-tour");
  await expect(log).toContainText("project 1 of 3");
  await expect(page.getByTestId("oz-card").last()).toContainText("CareConnect");
  await tour.getByRole("button", { name: "Next: SehatBench" }).click();
  await expect(page.getByTestId("oz-card").last()).toContainText("SehatBench");
  await expect(page.getByTestId("oz-card").last().getByRole("link", { name: /Try it/ })).toBeVisible();
  await tour.getByRole("button", { name: "Stop the tour" }).click();
  await expect(log).toContainText("Tour stopped");
  await expect(tour).toHaveCount(0);
  await expect(page.getByTestId("oz-next").getByRole("button")).toHaveCount(3);
});

test("the Ask page says no language model is connected, because this build has no AI endpoint", async ({ page }) => {
  await page.goto("/ask");
  await expect(page.getByText("No language model is connected.", { exact: false })).toBeVisible();
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toContain("No live AI model");
  await expect(page.getByText("Checked answers only")).toHaveCount(0); // the AI switch exists only with the endpoint
});

for (const width of [390, 768, 1280]) {
  test(`Ask page at ${width}px: card, open evidence and next questions fit with no sideways scroll`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width < 500, isMobile: width < 500 });
    const page = await ctx.newPage();
    await page.addInitScript(FAKE_SPEECH);
    await page.goto("/ask");
    await page.locator("#oz-input").fill("What is SehatBench?");
    await page.keyboard.press("Enter");
    const evidence = page.getByTestId("oz-evidence");
    await evidence.getByText("Show me the evidence").click();
    await expect(page.getByTestId("oz-next")).toBeVisible();
    for (const id of ["oz-card", "oz-evidence", "oz-next"]) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.x, id).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, id).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await ctx.close();
  });
}

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("panel fits the screen with no horizontal overflow", async ({ page }) => {
    await page.goto("/?nointro");
    // on a phone, Oz steps aside while it would cover the homepage introduction (inert, not tappable) …
    await expect(page.getByTestId("oz")).toHaveAttribute("data-stepped-aside", "");
    // … and "Ask Oz" in More keeps it two taps away
    await page.getByRole("button", { name: "More", exact: true }).tap();
    await page.getByTestId("oz-tab").tap();
    const panel = page.getByTestId("oz-panel");
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Minimise Oz" }).tap();
    await expect(page.getByTestId("oz")).toBeVisible();
  });
});
