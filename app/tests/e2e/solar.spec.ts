/** The Playground: one solar system, eleven stops. Tests draw without a graphics processor, so they ask for the 3D with ?3d=on. */
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** The stops, in order: id, title, links. tests/unit/solar-system.test.ts checks them against the projects' own content. */
const STOPS = ([["start", "Every project is a world."], ["evamastu", "Evamastu", "/projects/evamastu"], ["aaroh", "Aaroh", "/projects/aaroh"], ["earth", "90 case studies", "/case-studies"],
  ["careconnect", "CareConnect", "/projects/careconnect"], ["ghargyaan", "GharGyaan", "/projects/ghargyaan"], ["nexus", "Nexus", "/projects/nexus"],
  ["phonepe", "PhonePe Smart Spend Coach", "/projects/phonepe-smart-spend-coach"], ["rupee-radar", "RupeeRadar", "/projects/rupee-radar"],
  ["ideas", "Still dust.", "/ventures/interview-radar", "/ventures/repass"], ["end", "Pick a world, or meet its maker.", "/projects", "/contact"]] as string[][]).map(([id, title, ...links]) => ({ id, title, links }));
const PLANET = ["evamastu", "aaroh", "careconnect", "ghargyaan", "nexus", "phonepe-smart-spend-coach", "rupee-radar"].map((p) => [p, `/playground#${p.startsWith("phonepe") ? "phonepe" : p}`]);
/** Every old 3D address, and the page it opens now. */
const MOVED: Record<string, string> = {
  "/universe": "/playground", "/worlds": "/playground", "/explore": "/playground", "/explore/city": "/playground", "/tour": "/#tour", "/writing/the-teardown/3d": "/writing/the-teardown",
  ...Object.fromEntries(PLANET.flatMap(([p, to]) => [[`/universe/${p}`, to], [`/worlds/${p}`, to]])), "/universe/90-day-case-studies": "/playground#earth", "/universe/the-teardown": "/writing/the-teardown",
  "/universe/interview-radar": "/ventures/interview-radar", "/universe/repass": "/ventures/repass", "/ventures/interview-radar/world": "/ventures/interview-radar", "/ventures/repass/world": "/ventures/repass",
  "/districts/product-leadership": "/product-thinking", "/districts/healthtech-innovation": "/projects?q=health", "/districts/ai-safety-lab": "/ai-lab",
  "/districts/research-analytics": "/case-studies", "/districts/professional-experience": "/experience", "/districts/knowledge-hq": "/about",
};

type Look = { planets: number; lights: number; rocks: number; moons: number[]; now: number; turn: number; drawing: boolean; sharp: number; memory: { geometries: number; textures: number } };
type Win = Window & { __space?: { look: () => Look; light: (i: number) => { x: number; y: number; front: boolean } } };
const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };
const look = (page: Page) => page.evaluate(() => (window as Win).__space!.look());
const open3d = async (page: Page, hash = "") => { await page.goto(`/playground?3d=on${hash}`); await expect(page.locator(".space[data-live]")).toBeVisible({ timeout: 30_000 }); };
const now = (page: Page) => page.evaluate(() => (window as Win).__space!.look().now);
/** Go to a stop at once, and wait for the camera. */
const go = async (page: Page, i: number) => {
  await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: "instant", block: "start" }), STOPS[i].id);
  await expect.poll(() => now(page), { timeout: 30_000 }).toBeCloseTo(i, 1);
};

test.describe("the words come first", () => {
  test("eleven stops, one main heading, real links, and the credit the licence asks for", async ({ page }) => {
    const errs = noErrors(page);
    await page.goto("/playground");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every project is a world.");
    const space = page.getByTestId("space");
    await expect(space.locator("section")).toHaveCount(11);
    expect(await space.locator("section :is(h1, h2)").allTextContents()).toEqual(STOPS.map((s) => s.title));
    for (const s of STOPS) for (const to of s.links) await expect(space.locator(`section a[href$="${to}"]`).first(), to).toBeAttached();
    await expect(page.getByTestId("space-credit")).toHaveText("Earth pictures: Solar System Scope, CC BY 4.0, based on NASA imagery, changed. The other planets are original artwork.");
    await expect(space.getByRole("img")).toHaveCount(1);
    expect(errs).toEqual([]);
  });
  test("without JavaScript the page is whole: every word and a still picture for each stop", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false }); const page = await ctx.newPage();
    await page.goto("/playground");
    for (const s of STOPS) await expect(page.locator(".space-text", { hasText: s.title }).first()).toBeVisible();
    await expect(page.locator(".space-still img")).toHaveCount(11);
    expect(await page.locator(".space-still img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await ctx.close();
  });
  test("no graphics processor, or data saver: the still pictures stay", async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = (() => null) as never; });
    await page.goto("/playground");
    await expect(page.locator(".space[data-flat]")).toBeAttached();
    await expect(page.locator(".space-still img").first()).toBeVisible();
    await page.locator("#careconnect").evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(page.getByRole("heading", { name: "CareConnect" })).toBeInViewport();
  });
  test("3D drawn by the processor instead of a graphics card: the still pictures stay, and the page never freezes", async ({ playwright }, info) => {
    const slow = await playwright.chromium.launch({ ...info.project.use.launchOptions, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
    const page = await slow.newPage({ baseURL: info.project.use.baseURL });
    await page.goto("/playground");
    await expect(page.locator(".space[data-flat]")).toBeAttached();
    await expect(page.locator(".space[data-live]")).toHaveCount(0);
    await slow.close();
  });
  test("Home and AI load nothing of it", async ({ page }) => {
    const got: string[] = []; page.on("request", (r) => got.push(r.url()));
    for (const p of ["/", "/ai-lab"]) { await page.goto(p, { waitUntil: "networkidle" }); await page.mouse.wheel(0, 4000); await page.waitForTimeout(500); }
    expect(got.filter((u) => /\/solar\/|\/space-|study-lights|use-space/.test(u))).toEqual([]);
  });
});

test.describe("the scene", () => {
  test("eight planets, 90 lights, 21 rocks, two and three moons; it starts after the words", async ({ page }) => {
    const errs = noErrors(page);
    await open3d(page);
    expect(await look(page)).toMatchObject({ planets: 8, lights: 90, rocks: 21, moons: [0, 0, 0, 2, 0, 3, 0, 0] });
    expect(errs).toEqual([]);
  });
  test("a stop has its own link, and arrows and Page keys move between stops", async ({ page }) => {
    await open3d(page, "#careconnect");
    await expect.poll(() => now(page), { timeout: 30_000 }).toBeCloseTo(4, 1);
    await expect(page.getByRole("heading", { name: "CareConnect" })).toBeInViewport();
    for (const [key, to] of [["ArrowRight", 5], ["PageDown", 6], ["ArrowLeft", 5], ["PageUp", 4]] as const) {
      await page.keyboard.press(key);
      await expect.poll(() => now(page), { timeout: 30_000 }).toBeCloseTo(to, 1);
    }
    await expect(page.locator("[data-dots] [aria-current]")).toHaveAttribute("aria-label", "CareConnect");
    // the small dots are links, in the normal order
    await page.locator("[data-dots]").getByRole("link", { name: "Nexus" }).click();
    await expect.poll(() => now(page), { timeout: 30_000 }).toBeCloseTo(6, 1);
    expect(new URL(page.url()).hash).toBe("#nexus");
  });
  test("a drag turns the planet; a light on the Earth shows its study and opens it", async ({ page }) => {
    await open3d(page); await go(page, 3);
    const c = (await page.locator(".space canvas").boundingBox())!;
    const x = c.x + c.width * 0.72, y = c.height * 0.5;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 90, y, { steps: 5 }); await page.mouse.up();
    await expect.poll(async () => (await look(page)).turn, { timeout: 15_000 }).toBeGreaterThan(0.3);
    await expect.poll(async () => { const t = (await look(page)).turn; await page.waitForTimeout(300); return Math.abs((await look(page)).turn - t); }).toBeLessThan(0.01);
    const tip = page.locator("[data-tip]");
    let day = 0;
    await expect.poll(async () => { // the Earth turns slowly, so ask again where a light is
      const at = await page.evaluate(() => { const s = (window as Win).__space!; for (let i = 0; i < 90; i++) { const p = s.light(i); if (p.front && p.x > innerWidth * 0.5) return { ...p, i }; } return null; });
      if (!at) return false;
      await page.mouse.move(at.x, at.y); await page.waitForTimeout(80);
      day = Number(/Day (\d+)/.exec((await tip.textContent()) ?? "")?.[1] ?? 0);
      return day > 0 && (await tip.getAttribute("data-on")) !== null;
    }, { timeout: 20_000 }).toBe(true);
    await page.mouse.down(); await page.mouse.up();
    await expect(page).toHaveURL(new RegExp(`/research/\\d+$`));
  });
  test("less motion: the camera jumps, and nothing turns by itself", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" }); const page = await ctx.newPage();
    await open3d(page); await go(page, 4);
    await expect.poll(async () => (await look(page)).drawing, { timeout: 10_000 }).toBe(false);
    await page.mouse.move(700, 300);
    await expect.poll(async () => (await look(page)).drawing).toBe(false);
    await ctx.close();
  });
  test("it stops drawing when the footer hides it, and gives its memory back on leaving", async ({ page }) => {
    test.setTimeout(180_000);
    await page.addInitScript(() => {
      const w = window as unknown as { __gl: { open: number } }; w.__gl = { open: 0 };
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: Parameters<typeof get>) {
        const c = get.apply(this, a) as WebGL2RenderingContext | null;
        if (c && a[0] === "webgl2" && !(this as unknown as { seen?: 1 }).seen) { (this as unknown as { seen: 1 }).seen = 1; w.__gl.open++; this.addEventListener("webglcontextlost", () => { w.__gl.open--; }); }
        return c;
      } as typeof get;
    });
    await open3d(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const first = await look(page);
    for (let i = 0; i < 20; i++) {
      await page.evaluate(() => { history.pushState({}, "", "/contact"); dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
      await expect(page.getByTestId("space")).toHaveCount(0);
      await page.evaluate(() => { history.pushState({}, "", "/playground?3d=on"); dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
      await expect(page.locator(".space[data-live]")).toBeVisible({ timeout: 30_000 });
    }
    await expect.poll(() => page.evaluate(() => (window as unknown as { __gl: { open: number } }).__gl.open)).toBe(1);
    expect((await look(page)).memory.geometries).toBeLessThanOrEqual(first.memory.geometries);
  });
});

test.describe("every size", () => {
  for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1280, 800], [1920, 1080], [844, 390]] as const)
    test(`${w} × ${h}: the words fit at every stop, clear of the menus, with no sideways scroll`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, reducedMotion: "reduce" }); const page = await ctx.newPage();
      await page.goto("/playground");
      for (const s of STOPS) {
        await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ block: "start", behavior: "instant" }), s.id);
        await page.waitForTimeout(60);
        const bad = await page.evaluate((id) => {
          const sec = document.getElementById(id)!.closest("section")!, out: string[] = [];
          const words = [...sec.querySelectorAll<HTMLElement>(".space-text > *")].filter((e) => getComputedStyle(e).display !== "none" && e.getClientRects().length).map((e) => e.getBoundingClientRect());
          const top = Math.min(...words.map((b) => b.top)), low = Math.max(...words.map((b) => b.bottom)), right = Math.max(...words.map((b) => b.right));
          for (const m of document.querySelectorAll<HTMLElement>(".site-top a, .site-top button, .site-nav, .oz-launch")) {
            const b = m.getBoundingClientRect(), st = getComputedStyle(m);
            if (!b.width || st.visibility === "hidden" || Number(st.opacity) < 0.1 || m.closest("[inert], [aria-hidden='true']")) continue;
            if (words.some((x) => x.left < b.right && x.right > b.left && x.top < b.bottom && x.bottom > b.top)) out.push(`words under ${m.className || m.tagName}`);
          }
          if (top < 0 || low > innerHeight || right > innerWidth) out.push(`words ${Math.round(top)}–${Math.round(low)} of ${innerHeight}`);
          if (document.documentElement.scrollWidth > innerWidth) out.push("sideways scroll");
          return out;
        }, s.id);
        expect(bad, s.id).toEqual([]);
      }
      await ctx.close();
    });
  test("reads well: no contrast or structure faults in light and dark", async ({ browser }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      const ctx = await browser.newContext({ colorScheme, reducedMotion: "reduce" }); const page = await ctx.newPage();
      await page.goto("/playground"); await page.waitForTimeout(500);
      const r = await new AxeBuilder({ page }).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0].target}`), colorScheme).toEqual([]);
      await ctx.close();
    }
  });
});

test.describe("old addresses", () => {
  test("every one opens the right page", async ({ page }) => {
    test.setTimeout(120_000);
    for (const [from, to] of Object.entries(MOVED)) {
      await page.goto(from);
      const [path, hash = ""] = to.split("#");
      await expect.poll(() => { const u = new URL(page.url()); return u.pathname.replace(/\/$/, "") + u.search + u.hash; }, { message: from }).toBe(path.replace(/\/$/, "") + (hash && `#${hash}`));
      if (hash && path === "/playground") await expect(page.locator(`#${hash}`)).toBeAttached();
    }
  });
  test("the old tour opens Home with OS and his tour", async ({ page }) => {
    await page.goto("/tour");
    await expect(page.getByTestId("oz-panel").getByRole("button", { name: /tour/i }).first()).toBeVisible();
  });
  test("a project page has one link to its planet", async ({ page }) => {
    await page.goto("/projects/careconnect");
    await expect(page.getByRole("link", { name: "See it in the solar system" })).toHaveAttribute("href", /\/playground#careconnect$/);
    await page.goto("/projects/sehatbench");
    await expect(page.getByRole("link", { name: "See it in the solar system" })).toHaveCount(0);
  });
});

/* Firefox logs an error for every 3D page it can't start. So the page asks first, and fetches no 3D it can't show. */
test("a browser without 3D keeps the still pictures, fetches no 3D and logs nothing", async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith("webgl") ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof real;
  });
  const errors = noErrors(page), scripts: string[] = [];
  page.on("request", (r) => { if (/\/(three|space)[.-][^/]*\.js/.test(r.url())) scripts.push(r.url()); });
  await page.goto("/playground?3d=on", { waitUntil: "networkidle" });
  await expect(page.locator(".space[data-flat]")).toHaveCount(1);
  expect(errors).toEqual([]);
  expect(scripts).toEqual([]);
});
