import { test, expect, type Page } from "@playwright/test";

/** Step 5, part 2: answers as things, the proof on the page, a question about a sentence, two products side by side, a matched job. */
async function open(page: Page, path: string) {
  await page.goto(path);
  if ((page.viewportSize()?.width ?? 0) > 820) await page.getByRole("button", { name: "Open OS, the guide" }).click();
  else { await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady); await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByTestId("oz-tab").click(); }
  await expect(page.getByTestId("oz-panel")).toBeVisible();
}
const ask = async (page: Page, q: string) => { await page.locator("#oz-input").fill(q); await page.keyboard.press("Enter"); };
/** any of the page's own words, or a control, under this box */
const wordsUnder = (page: Page, sel: string) => page.evaluate((s) => {
  const own = document.querySelector(s)!, b = own.getBoundingClientRect(), r = document.createRange(), walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT), bad: string[] = [];
  while (walk.nextNode()) {
    const t = walk.currentNode, el = t.parentElement!;
    if (!t.textContent!.trim() || el.closest(".sr-only,[popover]") || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    r.selectNodeContents(t);
    for (const c of r.getClientRects()) if (c.width > 1 && c.right > b.left && c.left < b.right && c.bottom > b.top && c.top < b.bottom) bad.push(t.textContent!.trim().slice(0, 40));
  }
  return bad;
}, sel);

test("a yes/no question is answered first, then its proof card", async ({ page }) => {
  await open(page, "/about");
  await ask(page, "Has he tested AI in a real product?");
  await expect(page.locator(".os-answer")).toContainText("Not with real users yet. He has tested real AI answers in SehatBench.");
  const card = page.getByTestId("oz-proof");
  await expect(card).toContainText("Public proof");
  await expect(card).toContainText("What it doesn't show: 20 Hinglish questions");
  await expect(card.getByRole("link", { name: /Open the proof/ })).toHaveAttribute("href", /github\.com\/gaurav-product\/sehatbench/);
});

for (const short of [false, true]) test(`the CareConnect card shows both buttons without scrolling, on a small laptop and on a ${short ? "short " : ""}phone`, async ({ page }) => {
  const wide = (page.viewportSize()?.width ?? 0) > 820;
  if (wide || short) await page.setViewportSize(wide ? { width: 1280, height: 720 } : { width: 390, height: 664 });
  await open(page, "/about");
  await ask(page, "What is CareConnect?");
  await expect(page.getByTestId("oz-next")).toBeVisible();
  await page.waitForTimeout(700);
  const log = (await page.getByTestId("oz-log").boundingBox())!;
  for (const name of [/^Try it/, /^Open project/]) {
    const b = (await page.getByTestId("oz-card").getByRole("link", { name }).boundingBox())!;
    expect(b.y, String(name)).toBeGreaterThanOrEqual(log.y);
    expect(b.y + b.height, String(name)).toBeLessThanOrEqual(log.y + log.height - 16);
  }
});

test("OS opens a proof page from Home without an error in the browser", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "/?nointro");
  await ask(page, "Has he tested AI in a real product?");
  await page.getByRole("button", { name: "Show me on the page" }).click();
  await expect(page).toHaveURL(/\/ai-lab\/?$/);
  await expect(page.locator(".os-green").first()).toBeVisible({ timeout: 8000 });
  expect(errors).toEqual([]);
});

test("shows the proof on the page: opens it, draws the line under the sentence and stands beside it, never on words", async ({ page }) => {
  await open(page, "/about");
  await ask(page, "Has he tested AI in a real product?");
  await page.getByRole("button", { name: "Show me on the page" }).click();
  await expect(page).toHaveURL(/\/ai-lab\/?$/);
  const bar = page.getByTestId("oz-bar"), line = page.locator(".os-green");
  await expect(page.getByTestId("oz-panel")).toHaveCount(0);
  await expect(bar).toContainText("Public proof");
  await expect(bar).toContainText("What it doesn't show");
  await expect(bar.getByRole("link", { name: /Open the proof/ })).toBeVisible();
  await expect(line.first()).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(1500);
  // the line is right under the sentence that says the claim, and it is on the screen
  const l = await line.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }));
  const said = await page.evaluate(() => {
    const p = [...document.querySelectorAll("main p")].find((e) => /All 10 flags were false alarms/.test(e.textContent!) && e.checkVisibility())!, r = p.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  }), end = l.at(-1)!;
  expect(l[0].top).toBeGreaterThan(said.top); expect(end.bottom).toBeLessThan(said.bottom + 8);
  expect(l[0].top).toBeGreaterThan(0);
  expect(end.bottom).toBeLessThan((await bar.boundingBox())!.y);
  expect(await wordsUnder(page, ".oz-launch")).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // after a scroll he follows, and still covers nothing
  await page.evaluate(() => scrollBy(0, 160)); await page.waitForTimeout(1100);
  expect(await wordsUnder(page, ".oz-launch")).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(bar).toHaveCount(0); await expect(line).toHaveCount(0);
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-proof"))).toBe("sb-real-answers");
});

test("a claim no page shows is marked in the list on Proof, and leaving the page ends it", async ({ page }) => {
  await open(page, "/about");
  await ask(page, "What is OAuth Setup Navigator?");
  await page.getByText("Show me the evidence").click();
  await page.getByRole("button", { name: "Show me on the page" }).click();
  await expect(page).toHaveURL(/\/proof\/?#p-oauth-score$/);
  await expect(page.locator(".os-green").first()).toBeVisible({ timeout: 8000 });
  await page.getByRole("banner").getByRole("link").first().click();
  await expect(page.getByTestId("oz-bar")).toHaveCount(0);
});

const select = (page: Page, words: string) => page.evaluate((w) => {
  const walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode as Text, i = t.data.indexOf(w);
    if (i < 0 || !t.parentElement!.checkVisibility()) continue;
    t.parentElement!.scrollIntoView({ block: "center" });
    getSelection()!.setBaseAndExtent(t, i, t, i + w.length); return;
  }
  throw new Error(`not on the page: ${w}`);
}, words);

test("select a sentence: its own proof when it has one, else the brain answers", async ({ page }) => {
  await page.goto("/projects/sehatbench");
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("oz-line")).toHaveCount(0);
  await select(page, "160 public scenarios");
  const button = page.getByTestId("oz-line");
  await expect(button).toHaveText("Ask OS about this");
  const b = (await button.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(page.viewportSize()!.width); expect(b.height).toBeGreaterThanOrEqual(44);
  await button.click();
  await expect(page.getByTestId("oz-log")).toContainText("Here is what stands behind that line.");
  await expect(page.getByTestId("oz-proof").first()).toContainText("160 public scenarios");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("oz-panel")).toHaveCount(0);

  await page.goto("/about"); await page.waitForLoadState("networkidle");
  await select(page, "New Delhi");
  await button.click();
  await expect(page.locator(".os-answer")).toBeVisible();
  await expect(page.getByTestId("oz-proof")).toHaveCount(0);
});

test("half a word selected: the whole word is taken", async ({ page }) => {
  await page.goto("/ai-lab"); await page.waitForLoadState("networkidle");
  await select(page, "1 emergency rul");
  await page.getByTestId("oz-line").click();
  await expect(page.getByTestId("oz-log")).toContainText("21 emergency rules");
  await expect(page.getByTestId("oz-proof").first()).toContainText("21 red-flag emergency rules");
});

test("compares two products in two columns", async ({ page }) => {
  await open(page, "/about");
  await page.getByRole("button", { name: "Compare two products" }).click();
  const pick = page.getByTestId("oz-pick");
  await pick.getByLabel("Second product").selectOption("Nexus");
  await pick.getByRole("button", { name: "Compare" }).click();
  const table = page.getByTestId("oz-compare").getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveText(["CareConnect", "Nexus"]);
  await expect(table.getByRole("row")).toHaveCount(7);
  const [a, b] = await table.getByRole("row").nth(2).getByRole("cell").evaluateAll((c) => c.map((x) => x.getBoundingClientRect().x));
  expect(b).toBeGreaterThan(a + 100);
  expect(await page.getByTestId("oz-panel").evaluate((p) => p.scrollWidth - p.clientWidth)).toBeLessThanOrEqual(0);
});

test("matches a job in the browser: its groups, no score, and nothing is sent or saved", async ({ page }) => {
  await open(page, "/about");
  await page.getByRole("button", { name: "Match a job" }).click();
  const form = page.getByTestId("oz-job");
  await form.getByRole("button", { name: "Match this job" }).click();
  await expect(form.getByRole("alert")).toHaveText("Paste the job first.");
  const sent: string[] = []; page.on("request", (r) => sent.push(r.url() + (r.postData() ?? "")));
  await form.getByLabel("Job description").fill("- Run user interviews every week, zebra-secret\n- Conduct cohort analysis on churn\n- 5 years managing a sales team in Pune\nRequirements\n- Strong SQL skills\n- 3+ years of experience");
  await form.getByRole("button", { name: "Match this job" }).click();
  const match = page.getByTestId("oz-match");
  await expect(match).toContainText("In his work");
  await expect(match).toContainText("Not on this site");
  await expect(match).toContainText("On his CV, no level given");
  await expect(match).toContainText("3+ years across research and product, internship included");
  await expect(match).toContainText("My word, no document yet"); // the interviews rest on his word
  await expect(match).not.toContainText(/%|score/i);
  expect(sent.filter((s) => /zebra/.test(s))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain("zebra");
});

test("on a phone's Home the small ball is gone the moment the page moves", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 820, "phones");
  await page.goto("/?nointro"); await page.waitForLoadState("networkidle");
  const oz = page.getByTestId("oz");
  let stood = 0;
  for (let y = 0; y <= 3000; y += 300) {
    await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await page.waitForTimeout(600);
    if ((await oz.getAttribute("data-stepped-aside")) !== null) continue;
    stood++;
    const seen = await page.evaluate(async () => {
      scrollBy({ top: 60, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return +getComputedStyle(document.querySelector(".oz-launch")!).opacity;
    });
    expect(seen, `at ${y}`).toBe(0);
  }
  expect(stood).toBeGreaterThan(2);
});

test("on a phone's Home the small ball comes where there is free space, and never covers words", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 820, "phones");
  await page.goto("/?nointro"); await page.waitForLoadState("networkidle");
  const oz = page.getByTestId("oz"), end = await page.evaluate(() => document.body.scrollHeight - innerHeight);
  let seen = 0;
  for (let y = 0; y <= end; y += 420) {
    await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await page.waitForTimeout(520);
    if ((await oz.getAttribute("data-stepped-aside")) !== null) continue;
    seen++;
    expect(await wordsUnder(page, ".oz-launch"), `at ${y}`).toEqual([]);
    const b = (await page.locator(".oz-launch").boundingBox())!;
    expect(b.width).toBe(56); expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  expect(seen).toBeGreaterThan(3);
});

test("Work: the two list cards show their whole list, with the same space under it", async ({ page }) => {
  await page.goto("/projects");
  const under = async (name: string) => {
    const card = page.getByTestId("work-card").filter({ hasText: name }).first();
    await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
    return card.evaluate((c) => c.getBoundingClientRect().bottom - c.querySelector("img")!.getBoundingClientRect().bottom);
  };
  expect(await under("90-Day Product")).toBeGreaterThanOrEqual(24);
  expect(await under("The Teardown")).toBeGreaterThanOrEqual(24);
});
