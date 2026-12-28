import { test, expect, type Page } from "@playwright/test";

/** Final look, step 4: AI, Skills, Proof, About, Experience, Contact and Recruiter. */
const PAGES = ["/ai-lab", "/skills", "/proof", "/about", "/experience", "/contact", "/recruiter", "/case-studies"];
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
/** Tests have no graphics card: say that the scene may draw slowly, so it isn't replaced by the pictures. */
const letItDraw = (page: Page) => page.addInitScript(() => sessionStorage.setItem("gos-ai-pictures", "0"));
/** Scroll the scene to a point between 0 and 1. */
const sceneAt = async (page: Page, p: number) => {
  await page.getByTestId("ai-field").evaluate((e: HTMLElement, at) => scrollTo(0, e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * at), p);
};

test("main titles start at the same height, at the same size, and on phones the picture comes after the title", async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const seen: { p: string; top: number; size: string }[] = [];
    for (const p of ["/projects", ...PAGES]) {
      await page.goto(p); await page.waitForTimeout(1200);
      seen.push({ p, top: (await page.locator("h1").boundingBox())!.y, size: await page.locator("h1").evaluate((e) => getComputedStyle(e).fontSize) });
      const pic = page.getByTestId("hero-scene");
      if (width === 390 && await pic.count()) expect((await pic.boundingBox())!.y, p).toBeGreaterThan(seen.at(-1)!.top);
      expect(await wide(page), `${p} ${width}`).toBeLessThanOrEqual(0);
    }
    const tops = seen.map((x) => x.top);
    expect(Math.max(...tops) - Math.min(...tops), JSON.stringify(seen)).toBeLessThanOrEqual(2);
    expect(new Set(seen.map((x) => x.size)).size, JSON.stringify(seen)).toBe(1);
  }
});

for (const light of ["light", "dark"] as const) {
  test(`title pictures: one for the ${light} page, without a box around it`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("gos:theme", t), light);
    await page.emulateMedia({ colorScheme: light });
    for (const p of ["/ai-lab", "/experience", "/contact"]) {
      await page.goto(p);
      const img = page.getByTestId("hero-scene").locator("img:visible");
      await expect(img).toHaveCount(1);
      await expect(img).toHaveAttribute("src", new RegExp(`-${light}\\.webp$`));
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
      // the corners of the picture are empty, so the page's own colour is behind it
      const corners = await img.evaluate((i: HTMLImageElement) => {
        const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
        const x = c.getContext("2d")!; x.drawImage(i, 0, 0);
        return [[2, 2], [c.width - 3, 2], [2, c.height - 3], [c.width - 3, c.height - 3]].map(([a, b]) => x.getImageData(a, b, 1, 1).data[3]);
      });
      expect(Math.max(...corners), p).toBe(0);
    }
  });
}

test("no small label above a title that says the same thing", async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p);
    const twice = await page.evaluate(() => [...document.querySelectorAll("main :is(h1, h2, h3)")].filter((h) => {
      const before = h.previousElementSibling, t = (e: Element) => (e.getAttribute("aria-label") ?? e.textContent!).trim().toLowerCase();
      return before?.matches("p") && t(before).length > 2 && (t(h).includes(t(before)) || t(before) === t(h));
    }).map((h) => h.textContent));
    expect(twice, p).toEqual([]);
    expect(await page.locator("h1").evaluate((h) => h.previousElementSibling?.textContent ?? ""), p).toBe("");
  }
});

test("AI: six colour cards in the site's own font", async ({ page }) => {
  await page.goto("/ai-lab");
  await expect(page.getByTestId("ai-ability")).toHaveCount(6);
  for (const card of await page.getByTestId("ai-ability").all()) {
    await expect(card).toHaveAttribute("data-color", /.+/);
    expect(await card.evaluate((c) => [...c.querySelectorAll("*")].some((e) => getComputedStyle(e).fontFamily.startsWith("Newsreader")))).toBe(false);
  }
});

test("AI: the scene has three texts, each line opens its proof, and nothing promises mastery", async ({ page }) => {
  await page.goto("/ai-lab");
  const scene = page.getByTestId("ai-field");
  await expect(scene.getByRole("heading", { level: 2 })).toHaveCount(3);
  await expect(scene).toContainText("I learn in public, and I build with each part before I say I know it.");
  await expect(scene).toContainText("It's a vast field. Nobody learns 100% of it.");
  await expect(scene).not.toContainText(/expert|master|\bpro\b/i);
  const links = await scene.getByRole("link", { includeHidden: true }).evaluateAll((a) => a.map((x) => x.getAttribute("href")!));
  expect(links).toHaveLength(5);
  for (const href of links) {
    const [path, id] = href.split("#");
    await page.goto(path || "/ai-lab");
    if (id) await expect(page.locator(`[id="${id}"]`), href).toHaveCount(1);
  }
});

test("AI: the 3D code loads only near the scene, draws only while scrolling, and leaves with the page", async ({ page }) => {
  test.setTimeout(90_000);
  await letItDraw(page);
  const code: string[] = [];
  page.on("request", (r) => { if (/\/field-[\w-]+\.js/.test(r.url())) code.push(r.url()); });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/ai-lab"); await page.waitForTimeout(800);
  expect(code).toHaveLength(0);
  const stills = () => page.evaluate(() => performance.getEntriesByType("resource").filter((r) => /scenes\/ai-field-/.test(r.name)).length);
  expect(await stills(), "no still picture is downloaded before it is needed").toBe(0);
  await sceneAt(page, 0.1);
  await expect(page.locator(".vast canvas")).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator(".vast[data-live]")).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator(".vast-step[data-on] h2")).toHaveText("What I can show today");
  await sceneAt(page, 0.42);
  await expect(page.locator(".vast-step[data-on] h2")).toHaveText("What I'm learning now");
  await sceneAt(page, 0.6); // the last text comes soon after the second one
  await expect(page.locator(".vast-step[data-on] h2")).toHaveAttribute("aria-label", "And this is AI.");
  await sceneAt(page, 1);
  expect(await stills()).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".vast canvas")!; return [c.getContext("webgl2")!.getContextAttributes()!.alpha, getComputedStyle(c).backgroundColor]; }), "the page's own colours show behind the scene").toEqual([true, "rgba(0, 0, 0, 0)"]);
  await page.waitForTimeout(3500);
  expect(await page.locator(".vast-last .wd").evaluateAll((w) => w.map((x) => getComputedStyle(x).opacity)), "the title has arrived").toEqual(["1", "1", "1"]);
  const frames = () => page.evaluate(() => new Promise<number>((done) => { // drawings in one second without a scroll
    let n = 0; const P = WebGL2RenderingContext.prototype, d = P.drawArrays; P.drawArrays = function (...a) { n++; return d.apply(this, a); };
    setTimeout(() => { P.drawArrays = d; done(n); }, 1000);
  }));
  expect(await frames()).toBe(0);
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" }).click();
  await expect(page.locator("h1")).toHaveAttribute("aria-label", /Research first/);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("AI: the keyboard can reach every link in the scene, and its step is then in sight", async ({ page }) => {
  await letItDraw(page);
  await page.goto("/ai-lab");
  await sceneAt(page, 0.05);
  await page.waitForTimeout(400);
  const course = page.getByTestId("ai-field").getByRole("link", { name: "The AI courses I finished" });
  await course.focus();
  await expect(page.locator('.vast-step[data-step="1"]')).toHaveAttribute("data-on", "");
  await expect(course).toBeInViewport();
});

for (const [name, use] of [["reduced motion", { reducedMotion: "reduce" as const }], ["no scripts", { javaScriptEnabled: false }]] as const) {
  test(`AI: with ${name} the three texts stand under each other, each with a still picture`, async ({ browser }) => {
    const ctx = await browser.newContext({ ...use, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto("/ai-lab");
    const steps = page.locator(".vast-step");
    await expect(steps).toHaveCount(3);
    const boxes = await Promise.all([0, 1, 2].map(async (i) => (await steps.nth(i).boundingBox())!));
    for (const i of [1, 2]) expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].height - 1);
    for (const i of [0, 1, 2]) {
      expect(await steps.nth(i).evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
      await steps.nth(i).locator("img:visible").scrollIntoViewIfNeeded();
      await expect(steps.nth(i).locator("img:visible")).toHaveCount(1);
    }
    await expect(page.locator(".vast canvas")).toHaveCount(0);
    await ctx.close();
  });
}

test("AI: without WebGL the pictures take over, and nothing fails", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, k: string, ...a: unknown[]) { return /webgl/.test(k) ? null : (g as Function).call(this, k, ...a); } as typeof g; });
  await page.goto("/ai-lab");
  await expect(page.locator(".vast[data-still]")).toHaveCount(1);
  await expect(page.locator(".vast canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Skills: one method opens into its three parts, and links to the full skills", async ({ page }) => {
  await page.goto("/skills");
  const card = page.getByTestId("open-method");
  await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(1600);
  for (const t of ["My rule", "What Claude produces", "A real result"]) await expect(card.getByText(t, { exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: "All five skills" })).toHaveAttribute("href", /\/ai-lab#skills$/);
  // side by side on a wide screen, under each other on a phone: never on top of each other
  const b = await card.locator(".part").evaluateAll((e) => e.map((p) => p.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom })));
  for (const i of [0, 1]) expect(b[i].r <= b[i + 1].l || b[i].b <= b[i + 1].t, `part ${i + 1} and ${i + 2}`).toBe(true);
});

test("Proof: one dot for each claim, in the group it belongs to", async ({ page }) => {
  await page.goto("/proof");
  for (const l of ["public", "request", "word", "unproven"]) {
    const n = Number(await page.locator(`[data-label-count="${l}"]`).textContent());
    await expect(page.locator(`[data-dots="${l}"] > i`)).toHaveCount(n);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  expect(await wide(page)).toBeLessThanOrEqual(0);
  const table = page.getByTestId("proof-table");
  expect(await table.evaluate((t) => t.parentElement!.scrollWidth - t.parentElement!.clientWidth), "the list needs no sideways scroll").toBeLessThanOrEqual(1);
});

test("About: photo beside the title, five stops, and the sentence about AI", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/about");
  await expect(page.locator("header").getByTestId("about-photo")).toBeVisible();
  await expect(page.getByTestId("story-stop")).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "From research to product" })).toBeVisible();
  await page.locator(".p2p").scrollIntoViewIfNeeded(); await page.waitForTimeout(2200);
  // one word, seen once: Hanken at the end; "research" stays in Newsreader
  expect(await page.locator(".p2p > *").evaluateAll((e) => e.filter((x) => getComputedStyle(x).opacity === "1").map((x) => getComputedStyle(x).fontFamily.split(",")[0].replace(/"/g, "")))).toEqual(["Hanken Grotesk"]);
  await expect(page.locator("main")).toContainText("What should AI do, and what should stay with people?");
});

test("Experience: one line from the first role to today, in the right order", async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/experience");
    const stops = page.getByTestId("career-stop");
    await expect(stops).toHaveCount(4);
    await expect(stops.first()).toContainText("Sep 2022");
    const boxes = await stops.evaluateAll((e) => e.map((x) => x.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom })));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++)
      expect(boxes[i].l < boxes[j].r && boxes[j].l < boxes[i].r && boxes[i].t < boxes[j].b && boxes[j].t < boxes[i].b, `${width}: ${i} and ${j}`).toBe(false);
    expect(await wide(page)).toBeLessThanOrEqual(0);
  }
});

test("Contact: the main button copies the address and says so", async ({ browser }) => {
  const ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  await page.goto("/contact");
  const address = (await page.getByTestId("email-address").textContent())!;
  const copy = page.getByTestId("copy-email");
  await copy.click();
  await expect(copy).toContainText("Copied. Talk soon.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  await ctx.close();
});

test("Recruiter: what I'm learning now stands apart from the proven skills", async ({ page }) => {
  await page.goto("/recruiter");
  await expect(page.getByTestId("learning-now")).toContainText("Agentic AI and generative AI");
});

test("each page's one moment starts by itself when it is on screen, and waits when it is further down", async ({ browser }) => {
  for (const [path, part, height] of [["/proof", ".dots i", 900], ["/skills", ".part:nth-child(3)", 900], ["/about", ".p2p > :last-child", 560]] as const) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height } });
    const page = await ctx.newPage();
    await page.goto(path, { waitUntil: "commit" });
    const now = () => page.locator(part).first().evaluate((e) => { const a = e.getAnimations()[0]; return e.closest("[data-wait]") ? "waits" : a ? a.playState : "none"; });
    await page.waitForLoadState("load"); await page.waitForTimeout(400);
    if (path === "/about") { expect(await now()).toBe("waits"); await page.locator(".story-title").scrollIntoViewIfNeeded(); }
    await expect.poll(now, { message: path }).toBe("finished"); // it ran to its end; it wasn't cancelled
    await ctx.close();
  }
});

test("nothing moves down while a page with a title picture loads", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { const w = window as unknown as { moved: number }; w.moved = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.moved += (e as unknown as { value: number }).value; }).observe({ type: "layout-shift", buffered: true }); });
  for (const p of ["/ai-lab", "/experience", "/case-studies", "/product-thinking", "/writing/the-teardown", "/contact", "/about"]) {
    await page.goto(p); await page.waitForTimeout(700);
    expect(await page.evaluate(() => (window as unknown as { moved: number }).moved), p).toBeLessThan(0.02);
  }
  await ctx.close();
});
