import { test, expect, type Page } from "@playwright/test";

/**
 * OS, the guide (his ids and test ids keep the old name, Oz). Browser speech engines are replaced with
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
  await page.getByRole("button", { name: "Open OS, the guide" }).click();
  await expect(page.getByTestId("oz-panel")).toBeVisible();
}
const speech = (page: Page) => page.evaluate(() => (window as unknown as { __speech: string[] }).__speech);

test.beforeEach(async ({ page }) => { await page.addInitScript(FAKE_SPEECH); });

test("OS is on every page (except the CV) and keeps the conversation across navigation", async ({ page }) => {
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
  await expect(page.getByTestId("oz-panel")).toHaveCount(0); // he closes, so the page he opened can be seen
  await openOz(page);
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
  await expect(log).toContainText("I don't have checked information on that. No user, revenue or funding figures are recorded for Aaroh");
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

test("keyboard: open with Enter, Escape closes and returns focus; arrows move OS", async ({ page }) => {
  await page.goto("/?nointro"); await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady);
  const launch = page.getByRole("button", { name: "Open OS, the guide" });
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

test("drag repositions OS and the position persists; dropped on words, he goes back to his corner", async ({ page }) => {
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

test("reduced motion: nothing moves, and he still changes colour and eyes", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:4173/?nointro");
  await openOz(page);
  const os = page.locator(".oz-launch .os");
  const now = () => os.evaluate((e) => ({ moving: [e, ...e.querySelectorAll("*")].some((x) => x.getAnimations().length > 0), tint: getComputedStyle(e).getPropertyValue("--os-tint"), eye: e.querySelector<HTMLElement>(".os-eyes i")!.offsetHeight }));
  await expect(os).toHaveAttribute("data-look", "idle", { timeout: 3000 });
  const calm = await now();
  await page.locator("#oz-input").fill("What is Aaroh's revenue?"); await page.keyboard.press("Enter");
  await expect(os).toHaveAttribute("data-look", "sorry");
  const sorry = await now();
  expect(calm.moving || sorry.moving).toBe(false);
  expect(sorry.tint).not.toBe(calm.tint); expect(sorry.eye).toBeLessThan(calm.eye);
  await ctx.close();
});

test("the panel is nearly solid glass and the page behind is soft, so page text never shows through the answers", async ({ page }) => {
  await page.goto("/?nointro");
  await openOz(page);
  const look = await page.getByTestId("oz-panel").evaluate((el) => { const s = getComputedStyle(el); return { bg: s.backgroundColor, blur: getComputedStyle(document.querySelector(".os-veil")!).backdropFilter }; });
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

test("the Ask page says no AI model is connected, because this build has no AI endpoint", async ({ page }) => {
  await page.goto("/ask");
  await expect(page.getByText("No AI model is connected", { exact: false })).toBeVisible();
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toContain("Every answer is checked");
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
    // on a phone, he steps aside while it would cover the homepage introduction (inert, not tappable) …
    await expect(page.getByTestId("oz")).toHaveAttribute("data-stepped-aside", "");
    // … and "Ask OS" in More keeps it two taps away
    await page.getByRole("button", { name: "More", exact: true }).tap();
    await page.getByTestId("oz-tab").tap();
    const panel = page.getByTestId("oz-panel");
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect(page.locator(".oz-launch")).toHaveCSS("opacity", "1"); // the ball stands on the panel's top edge
    const ball = () => page.locator(".oz-launch .os").boundingBox();
    await expect.poll(async () => { const b = (await ball())!; return Math.round((b.x + b.width / 2) / 5) * 5; }).toBe(195);
    expect((await ball())!.y).toBeGreaterThanOrEqual(0);
    await expect(page.locator("#oz-input")).not.toBeFocused(); // no keyboard jumps up uninvited
    await page.getByRole("button", { name: "Close OS" }).last().tap();
    await expect(panel).toHaveCount(0);
    await expect(page.getByRole("button", { name: "More", exact: true })).toBeFocused();
  });
});

test.describe("OS: body, states and panel", () => {
  const os = (page: Page) => page.locator(".oz-launch .os");

  test("each state has its own look, and says the same in words", async ({ page }) => {
    await page.goto("/?nointro");
    await openOz(page);
    await expect(os(page)).toHaveAttribute("data-look", "happy");
    await expect(os(page)).toHaveAttribute("data-look", "idle", { timeout: 2000 }); // a smile lasts one second
    const status = page.getByTestId("oz-status"), ask = async (q: string) => { await page.locator("#oz-input").fill(q); await page.keyboard.press("Enter"); };
    await ask("What is Aaroh's revenue?");
    await expect(os(page)).toHaveAttribute("data-look", "sorry"); // no answer: flat eyes, never a guess
    const sorry = await status.textContent(); expect(sorry).toBeTruthy();
    await page.getByRole("button", { name: "Speak replies aloud" }).click();
    await ask("What has Gaurav built?");
    await expect(os(page)).toHaveAttribute("data-look", "speak");
    await expect(status).not.toHaveText(sorry!);
    await page.getByRole("button", { name: "Stop speaking" }).click();
    await expect(os(page)).not.toHaveAttribute("data-look", "speak");
  });

  test("a press on the open ball listens, and the words are shown", async ({ page }) => {
    await page.goto("/?nointro");
    await openOz(page);
    await page.waitForTimeout(900); // he has reached the panel
    const top = async () => Math.round((await page.getByTestId("oz-panel").boundingBox())!.y), before = await top();
    await page.getByRole("button", { name: "Talk to OS" }).click();
    await expect(page.getByTestId("oz-hearing")).toContainText("Your browser turns speech into text");
    expect(await top()).toBe(before); // the panel keeps its height, so he stays on its edge
    await expect(page.getByTestId("oz-log")).toContainText("What has Gaurav built?");
  });

  test("the page behind is out of reach, and a press outside closes him", async ({ page }) => {
    await page.goto("/?nointro");
    await openOz(page);
    await expect(page.locator("#oz-input")).toBeFocused();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => { const a = document.activeElement!; return a === document.body || !!a.closest(".oz-panel, .oz-root"); }), `Tab ${i + 1}`).toBe(true);
    }
    const y = await page.evaluate(() => scrollY); await page.mouse.move(20, 400); await page.mouse.wheel(0, 600); await page.waitForTimeout(200);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    await page.mouse.click(8, 300);
    await expect(page.getByTestId("oz-panel")).toHaveCount(0);
    await expect(page.locator(".oz-launch")).toBeFocused();
    await expect(page.locator("main")).not.toHaveAttribute("inert");
  });

  test("Search opens over him, and the panel closes first", async ({ page }) => {
    await page.goto("/?nointro");
    await openOz(page);
    await page.keyboard.press("Control+k");
    await expect(page.getByTestId("oz-panel")).toHaveCount(0);
    await expect(page.getByRole("dialog", { name: /search/i })).toBeVisible();
  });

  test("earlier answers stay above, and the next question needs no closing", async ({ page }) => {
    await page.goto("/?nointro");
    await openOz(page);
    for (const q of ["What is CareConnect?", "What is SehatBench?"]) { await page.locator("#oz-input").fill(q); await page.keyboard.press("Enter"); await expect(page.getByTestId("oz-next")).toBeVisible(); await expect(page.getByTestId("oz-log")).toContainText(q); }
    await expect(page.locator(".os-answer")).toHaveCount(2);
    await expect(page.getByTestId("oz-log")).toContainText("What is CareConnect?");
  });

  test("without WebGL the still glass is there; with it, the light covers it", async ({ page }) => {
    await page.goto("/?nointro");
    await expect(page.locator(".os-glass").first()).toHaveCSS("opacity", "1"); // before he moves
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.reload();
    await openOz(page);
    await page.waitForTimeout(600);
    await expect(os(page)).not.toHaveAttribute("data-drawn");
    await expect(page.locator(".oz-launch .os-glass")).toHaveCSS("opacity", "1");
    await page.locator("#oz-input").fill("What is CareConnect?"); await page.keyboard.press("Enter");
    await expect(page.getByTestId("oz-card")).toBeVisible();
  });

  test("he moves, and the question box loads, when a slow device sends old and new positions together", async ({ page }) => {
    await page.addInitScript(() => {
      const Real = IntersectionObserver;
      window.IntersectionObserver = class extends Real {
        constructor(tell: IntersectionObserverCallback, how?: IntersectionObserverInit) {
          super((list, io) => tell([{ isIntersecting: false, target: list[0].target, boundingClientRect: list[0].boundingClientRect } as IntersectionObserverEntry, ...list], io), how);
        }
      };
    });
    await page.goto("/ai-lab");
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect(page.locator("main #oz-input")).toHaveCount(1);
    await page.goto("/about");
    await openOz(page);
    const light = () => page.evaluate(() => document.querySelector<HTMLElement>(".oz-launch .os, .oz-launch.os")!.style.getPropertyValue("--e2"));
    const first = await light();
    await expect.poll(light).not.toBe(first);
  });

  test("one quiet label on a first visit with a mouse, then never again", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, "no label on phones");
    await page.goto("/?nointro");
    const label = page.getByTestId("oz-label");
    await expect(label).toHaveText("I'm OS. Ask me anything.", { timeout: 12_000 });
    await page.mouse.wheel(0, 300);
    await expect(label).toHaveCount(0);
    await page.reload(); await page.waitForTimeout(6500);
    await expect(label).toHaveCount(0);
  });

  test("the panel stays above an on-screen keyboard", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await ctx.newPage();
    await page.goto("/about");
    await page.getByRole("button", { name: "More", exact: true }).tap(); await page.getByTestId("oz-tab").tap();
    await expect(page.getByTestId("oz-panel")).toBeVisible();
    // what a browser reports when a 320 px keyboard is open
    await page.evaluate(() => { Object.defineProperty(visualViewport, "height", { configurable: true, get: () => innerHeight - 320 }); visualViewport!.dispatchEvent(new Event("resize")); });
    await page.waitForTimeout(700);
    const input = (await page.locator("#oz-input").boundingBox())!, ball = (await page.locator(".oz-launch .os").boundingBox())!;
    expect(input.y + input.height).toBeLessThanOrEqual(844 - 320);
    expect(ball.y).toBeGreaterThanOrEqual(0);
    await ctx.close();
  });
});
