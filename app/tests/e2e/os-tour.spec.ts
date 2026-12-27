import { test, expect, type Page } from "@playwright/test";

/** Step 5, part 3: the quick tour on real pages, the small jobs, and a voice that stops at once. */
const small = (page: Page) => (page.viewportSize()?.width ?? 0) <= 820;
async function open(page: Page, path: string) {
  await page.goto(path);
  if (!small(page)) await page.getByRole("button", { name: "Open OS, the guide" }).click();
  else { await page.waitForFunction(() => (window as unknown as { __gosMenuReady?: boolean }).__gosMenuReady); await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByTestId("oz-tab").click(); }
  await expect(page.getByTestId("oz-panel")).toBeVisible();
}
const ask = async (page: Page, q: string) => { await page.locator("#oz-input").fill(q); await page.keyboard.press("Enter"); };
const STOPS = [["/projects/careconnect", "rejected his own first idea"], ["/ai-lab", "37 of 42, then 21 of 28"], ["/projects/sehatbench", "160 public test scenarios"], ["/experience", "product, research and analysis"]];
const bar = (page: Page) => page.getByTestId("oz-bar");

test("the quick tour: four real pages, the green line under each sentence, then what next", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "/about");
  await page.getByRole("button", { name: "Quick tour" }).click();
  await expect(page.getByTestId("oz-panel")).toHaveCount(0);
  for (const [i, [path, words]] of STOPS.entries()) {
    await expect(page).toHaveURL(new RegExp(`${path}/?$`));
    await expect(bar(page)).toContainText(words);
    await expect(bar(page)).toContainText(`${i + 1} of 4`);
    await expect(bar(page)).toBeFocused();
    if (i === 3) await expect(bar(page)).toContainText("The line on this page: Product Associate"); // the role, not only its dates
    await expect(page.locator(".os-green").first()).toBeVisible();
    // every number he says stands in the line he marks
    const [says, line] = await bar(page).evaluate((b) => [b.querySelector(".text-body")!.textContent!, b.querySelector(".sr-only")!.textContent!]);
    for (const n of says.match(/\d+/g) ?? []) expect(line).toContain(n);
    // the marked line is on the screen, above the bar
    await expect.poll(async () => { const g = (await page.locator(".os-green").first().boundingBox())!, b = (await bar(page).boundingBox())!; return g.y > 56 && g.y < b.y; }).toBe(true);
    await bar(page).getByRole("button", { name: i < 3 ? "Next" : "Finish" }).click();
  }
  await expect(page.getByTestId("oz-panel")).toBeVisible();
  await expect(page.getByTestId("oz-log")).toContainText("That's Gaurav in four stops. What next?");
  await expect(page.getByTestId("oz-next").getByRole("button")).toHaveText(["Match a job", "What can't he do yet?", "Write to Gaurav"]);
  await page.getByTestId("oz-next").getByRole("button", { name: "What can't he do yet?" }).click();
  await expect(page.locator(".os-answer")).toHaveCount(2);
  await expect(page.locator(".os-answer").last()).toContainText("The gaps this site records");
  expect(errors).toEqual([]);
});

test("a tour asked for in Hindi is in Hindi, from the first stop to the last line", async ({ page }) => {
  await open(page, "/about");
  await ask(page, "टूर दिखाओ");
  for (const i of [1, 2, 3, 4]) {
    await expect(bar(page)).toContainText(`4 में से ${i}`);
    await expect(bar(page).getByRole("button")).toHaveText([i < 4 ? "आगे" : "समाप्त", "रोकिए"]);
    await expect(page.locator(".os-green").first()).toBeVisible();
    await bar(page).getByRole("button", { name: i < 4 ? "आगे" : "समाप्त" }).click();
  }
  await expect(page.getByTestId("oz-log")).toContainText("अब क्या देखना है?");
  await expect(page.getByTestId("oz-next").getByRole("button")).toHaveText(["नौकरी से मिलाओ", "वे अभी क्या नहीं कर सकते?", "गौरव को ईमेल लिखो"]);
});

test("a page opens by its name, a call becomes an email, and he stops talking when told", async ({ page }) => {
  await open(page, "/about");
  await ask(page, "Book a meeting with him");
  await expect(page.getByTestId("oz-mail")).toBeVisible();
  await expect(page.getByTestId("oz-log").getByRole("link", { name: "Contact" })).toBeVisible();
  await page.getByRole("button", { name: "Speak replies aloud" }).click();
  await ask(page, "Stop talking");
  await expect(page.getByRole("button", { name: "Speak replies aloud" })).toHaveAttribute("aria-pressed", "false");
  await ask(page, "Take me to proof");
  await expect(page).toHaveURL(/\/proof\/?$/);
});

test("the tour moves on by itself, waits under the pointer, and stops when asked", async ({ page }) => {
  test.skip(small(page), "a pointer is needed");
  await page.clock.install();
  await open(page, "/about");
  await page.getByRole("button", { name: "Quick tour" }).click();
  await expect(bar(page)).toContainText("1 of 4");
  await expect.poll(async () => { await page.clock.runFor(1000); return page.locator(".os-green").count(); }).toBeGreaterThan(0);
  await bar(page).hover();
  await page.clock.runFor(30_000);
  await expect(bar(page)).toContainText("1 of 4"); // he waits while it is being used
  await page.mouse.move(640, 200);
  await expect.poll(async () => { await page.clock.runFor(1000); return bar(page).textContent(); }, { timeout: 20_000 }).toContain("2 of 4");
  await bar(page).getByRole("button", { name: "Stop" }).click();
  await expect(bar(page)).toHaveCount(0);
  await page.clock.runFor(30_000);
  await expect(page).toHaveURL(/\/ai-lab\/?$/); // the visitor stays where he stopped
});

test("with less motion the tour waits for Next; Escape and another page end it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await open(page, "/about");
  await ask(page, "Give me a tour");
  await expect(bar(page)).toContainText("1 of 4");
  for (let i = 0; i < 20; i++) await page.clock.runFor(1000);
  await expect(bar(page)).toContainText("1 of 4");
  await page.keyboard.press("Escape");
  await expect(bar(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/projects\/careconnect\/?$/);
});

test("the tour also starts from the Ask page", async ({ page }) => {
  await page.goto("/ask");
  await page.getByTestId("oz-quick").getByRole("button", { name: "Quick tour" }).click();
  await expect(page).toHaveURL(/\/projects\/careconnect\/?$/);
  await expect(bar(page)).toContainText("1 of 4");
});

test("small jobs: the light, the email, the CV", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/about");
  await ask(page, "Dark mode");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("oz-log")).toContainText("Done. Dark mode is on.");
  await expect(page.getByTestId("theme-button")).toHaveAttribute("aria-pressed", "true");
  await ask(page, "Write to Gaurav");
  const mail = page.getByTestId("oz-mail");
  await expect(mail.getByRole("link", { name: "Open in my email app" })).toHaveAttribute("href", /^mailto:.*subject=Hello/);
  await expect(mail.getByRole("textbox")).toHaveValue(/Hi Gaurav/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await ask(page, "Open his CV");
  await expect(page).toHaveURL(/\/cv\/?$/);
});

test("copying the email really copies it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/about");
  await ask(page, "Copy his email");
  await expect(page.getByTestId("oz-log")).toContainText("Copied: ");
  const said = (await page.locator(".os-answer").textContent())!;
  expect(said).toContain(await page.evaluate(() => navigator.clipboard.readText()));
});
