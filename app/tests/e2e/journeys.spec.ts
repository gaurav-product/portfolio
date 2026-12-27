import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;
const openNav = async (page: Page, name: string) => {
  if (!["Work", "AI", "About"].includes(name)) { await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name, exact: true }).click(); }
  else await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name, exact: true }).click();
};

test("J1 home → try my products → the decision → case study → next → home", async ({ page }) => {
  const errs = noErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I turn research into products you can try.");
  await page.locator("main").getByRole("link", { name: "Try my products" }).click();
  await expect(page).toHaveURL(/\/demos$/);
  await page.goBack();
  const built = page.getByRole("link", { name: "Read the CareConnect story" });
  await built.focus();
  await page.waitForTimeout(700); // the page change after Back takes half a second
  await built.click();
  await expect(page.getByRole("heading", { level: 1, name: "CareConnect" })).toBeVisible();
  // the first screen answers problem, role, key decision and result before any scrolling
  for (const label of ["Problem", "What I did", "The decision that mattered", "Where it stands"]) await expect(page.getByTestId("project-brief")).toContainText(label);
  await page.getByTestId("case-more").locator(":scope > summary").click(); // the case study after its first section is folded
  await expect(page.getByRole("heading", { name: "Key decisions and trade-offs" })).toBeVisible();
  await page.getByRole("link", { name: /Next project/ }).click();
  await expect(page).toHaveURL(/\/projects\/[a-z0-9-]+$/);
  await expect(page).not.toHaveURL(/\/projects\/careconnect$/);
  await page.getByRole("link", { name: "Gaurav.OS, home" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(errs).toEqual([]);
});

test("J2 home → recruiter mode → experience → projects → CV download", async ({ page }) => {
  await page.goto("/?nointro");
  await page.getByRole("link", { name: "Recruiter Mode" }).first().click();
  await expect(page.getByText("Recruiter Mode · 30-second overview")).toBeVisible();
  await page.getByRole("button", { name: "Product Analyst" }).click();
  await expect(page).toHaveURL(/role=analyst/);
  await expect(page.getByRole("button", { name: "Product Analyst" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Three to look at first" })).toBeVisible();
  await page.getByRole("button", { name: "Show the detailed profile" }).click();
  await expect(page.getByRole("button", { name: "Show the 30-second view" })).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download CV" }).first().click()]);
  expect(dl.suggestedFilename()).toBe("Gaurav-Kumar-Singh-CV.pdf");
  const file = await dl.path();
  expect(fs.readFileSync(file!).subarray(0, 4).toString()).toBe("%PDF");
  await page.getByRole("link", { name: /Product Associate – Research & Analytics/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Product Associate – Research & Analytics" })).toBeVisible();
  await openNav(page, "Work");
  await expect(page).toHaveURL(/\/projects$/);
});

test("J3 search for Evamastu → result → project", async ({ page }) => {
  await page.goto("/?nointro");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("dialog", { name: "Site menu" }).getByRole("button", { name: "Search" }).click();
  const box = page.getByRole("combobox", { name: "Search query" });
  await box.fill("Evamastu");
  await expect(page.getByRole("option").first()).toContainText("Evamastu");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/projects\/evamastu$/);
  await expect(page.getByRole("heading", { level: 1, name: "Evamastu" })).toBeVisible();
  // keyboard shortcut, clear and no-results state
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("zzqqxx");
  await expect(page.getByText(/No results for/)).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByRole("combobox")).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search the portfolio" })).toHaveCount(0);
});

test("J4 RICE calculator → add features → calculate → export CSV", async ({ page }) => {
  await page.goto("/product-thinking");
  await page.getByRole("link", { name: /RICE calculator/ }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await page.getByRole("button", { name: "Add feature" }).click();
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(4);
  await page.getByLabel("Reach for New feature").fill("10000");
  await page.getByLabel("Impact for New feature").selectOption("3");
  await page.getByLabel("Confidence for New feature").fill("100");
  await page.getByLabel("Effort for New feature").fill("2");
  await expect(page.getByTestId("rice-score").first()).toHaveText("15000.0"); // sorted: highest first
  await page.getByLabel("Effort for New feature").fill("0");
  await expect(page.getByTestId("rice-score")).toContainText(["—"]);
  await page.getByLabel("Effort for New feature").fill("2");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export CSV" }).click()]);
  const csv = fs.readFileSync((await dl.path())!, "utf8");
  expect(csv.split("\n")[0]).toBe("Feature,Reach,Impact,Confidence %,Effort,RICE score");
  expect(csv).toContain("New feature,10000,3,100,2,15000.0");
});

test("J5 MoSCoW → add → move → reorder → delete → reset", async ({ page }) => {
  await page.goto("/product-thinking/moscow");
  await page.getByRole("button", { name: "Reset board" }).click();
  await page.getByLabel("New item").fill("Offline mode");
  await page.getByLabel("Column", { exact: true }).selectOption("could");
  await page.getByRole("button", { name: "Add item" }).click();
  const could = page.locator('[data-col="could"]');
  await expect(could).toContainText("Offline mode");
  await page.getByRole("button", { name: "Move Offline mode to previous column" }).click();
  await expect(page.locator('[data-col="should"]')).toContainText("Offline mode");
  await page.getByRole("button", { name: "Move Offline mode up" }).click();
  await expect(page.locator('[data-col="should"] [data-testid="moscow-item"]').first()).toContainText("Offline mode");
  await page.getByRole("button", { name: "Delete Offline mode" }).click();
  await expect(page.getByTestId("moscow-item").filter({ hasText: "Offline mode" })).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Deleted" })).toHaveText("Deleted “Offline mode”");
  await page.getByRole("button", { name: "Edit Sign-in" }).click();
  await page.getByLabel("Edit item").fill("Sign-in with email");
  await page.getByLabel("Edit item").press("Enter");
  await expect(page.locator('[data-col="must"]')).toContainText("Sign-in with email");
});

test("J6 PRD builder → enter details → export Markdown", async ({ page }) => {
  await page.goto("/product-thinking/prd");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("button", { name: "Export Markdown" })).toBeDisabled();
  await page.getByLabel("Title").fill("Handover pack");
  await page.getByLabel("Problem").fill("Care resets to Day 1 when an attendant changes.");
  await page.getByLabel("Requirements 1", { exact: true }).fill("Generate a pack on every attendant change");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export Markdown" }).click()]);
  expect(dl.suggestedFilename()).toBe("prd-handover-pack.md");
  const md = fs.readFileSync((await dl.path())!, "utf8");
  expect(md).toContain("# PRD: Handover pack");
  expect(md).toContain("- Generate a pack on every attendant change");
});

test("J7 research → filter → article → back to library", async ({ page }) => {
  await page.goto("/case-studies");
  await page.getByRole("group", { name: "Category" }).getByRole("button", { name: /^Healthcare/ }).click(); // category chips (was a dropdown)
  await expect(page.getByRole("status").filter({ hasText: /of 90 studies/ })).toContainText("24 of 90");
  await page.getByLabel("Evidence level").selectOption("VERIFIED");
  await expect(page).toHaveURL(/category=Healthcare.*evidence=VERIFIED|evidence=VERIFIED.*category=Healthcare/);
  await page.locator('a[href^="/research/"]').first().click();
  await expect(page.getByTestId("study-text")).not.toBeEmpty();
  await expect(page.getByRole("link", { name: "View source on GitHub" })).toHaveAttribute("href", /^https:\/\/github\.com\/gaurav-product\/product-management-case-studies\/blob\/[0-9a-f]{40}\//);
  await page.getByRole("link", { name: "All case studies" }).click();
  await expect(page).toHaveURL(/\/case-studies$/);
});

test("J8 Ask Gaurav → Oz gives a checked answer, refuses an unsupported ask, asks for a question", async ({ page }) => {
  await page.goto("/ask");
  const log = page.getByTestId("oz-log");
  const input = page.locator("#oz-input");
  await input.fill("Tell me about Evamastu.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(log).toContainText("wrote the PRD");
  await expect(log).toContainText("self-reported");
  await input.fill("What is Aaroh's revenue?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(log).toContainText("I don't have checked information on that");
  await expect(page.getByTestId("oz-ask").locator("svg.oz")).toHaveAttribute("data-expr", "sorry");
  await input.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Type or say a question first.");
});

test("J8b Oz follows up on the last topic and answers in Hinglish", async ({ page }) => {
  await page.goto("/ask");
  const log = page.getByTestId("oz-log");
  const input = page.locator("#oz-input");
  const send = page.getByRole("button", { name: "Send" });
  await input.fill("Tell me about CareConnect");
  await send.click();
  await expect(log).toContainText("marketplace");
  await input.fill("tell me more");
  await send.click();
  await expect(log).toContainText("More on CareConnect");
  await input.fill("Gaurav kab join kar sakta hai?");
  await send.click();
  await expect(log).toContainText("turant join");
});

test("J9 explore → select district → open content → reset camera", async ({ page }) => {
  const errs = noErrors(page);
  await page.goto("/explore");
  const district = page.getByRole("navigation", { name: "Districts" }).getByRole("button", { name: /AI & Safety Lab/ });
  await district.click();
  await expect(page).toHaveURL(/d=ai-safety-lab/);
  const panel = page.getByTestId("district-panel");
  await expect(panel).toContainText("GharGyaan");
  if (!isMobile(page)) {
    await expect(page.getByTestId("scene").locator("canvas")).toBeVisible();
    await page.getByRole("button", { name: "Reset camera" }).click();
    await expect(page).not.toHaveURL(/d=/);
    await district.click();
  }
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await district.click();
  await panel.getByRole("link", { name: /GharGyaan/ }).click();
  await expect(page).toHaveURL(/\/projects\/ghargyaan$/);
  expect(errs.filter((e) => !/WebGL|GPU|context/i.test(e))).toEqual([]);
});

test("J10 menu → project → back → contact", async ({ page }) => {
  await page.goto("/");
  await openNav(page, "Work");
  const chips = page.getByRole("group", { name: "Show one group" });
  await expect(page.getByTestId("work-card").first()).toBeVisible();
  const opener = page.getByRole("button", { name: /^Filter/ }); // phones: one button opens the controls
  if (await opener.isVisible()) await expect(async () => { await opener.click(); await expect(opener).toHaveAttribute("aria-expanded", "true", { timeout: 500 }); }).toPass();
  if (await chips.isVisible()) await chips.getByRole("button", { name: /^My products/ }).click();
  else await page.getByTestId("group-view").selectOption("building"); // phones and tablets get one list
  await expect(page).toHaveURL(/group=building/);
  await page.locator("#p-work").getByRole("link", { name: "GharGyaan", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "GharGyaan" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/group=building/);
  await openNav(page, "Contact");
  await expect(page.getByRole("link", { name: /gauravkumarsingh773@gmail.com/ }).first()).toHaveAttribute("href", "mailto:gauravkumarsingh773@gmail.com");
  await page.getByRole("button", { name: "Open in my email app" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
});

test("J11 product orbit — select and arrow-key through domains", async ({ page }) => {
  await page.goto("/product-thinking");
  const tabs = page.getByRole("tablist", { name: "Product Orbit domains" });
  await tabs.getByRole("tab", { name: "AI" }).click();
  await expect(page.locator("#orbit-panel")).toContainText("amplify reasoning");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "HEALTHCARE" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#orbit-panel")).toContainText("trust, safety");
});

test("merged pages: /research and /now move on, keeping filters; every study keeps its address", async ({ page }) => {
  await page.goto("/research?category=Fintech");
  await expect(page).toHaveURL(/\/case-studies\?category=Fintech$/);
  await expect(page.getByTestId("research-categories").getByRole("button", { name: /^Fintech/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("own-case-studies")).toBeVisible();
  await page.goto("/now");
  await expect(page).toHaveURL(/\/about#now$/);
  await expect(page.getByTestId("about-now")).toBeVisible();
  const r = await page.goto("/research/12");
  expect(r?.status()).toBe(200);
  await expect(page.getByTestId("study-text")).not.toBeEmpty();
  const nav = await page.getByRole("navigation", { name: /main|primary/i }).first().getByRole("link").allTextContents();
  expect(nav.join("|")).not.toMatch(/\bNow\b/);
});

test("footer: one Playground link holds the 3D pages; Lab Notes drafts are out of the menus", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("navigation", { name: "Footer" });
  await expect(footer.getByRole("link", { name: "Playground" })).toBeVisible();
  await expect(footer.getByRole("link", { name: /Lab Notes|Explore in 3D/ })).toHaveCount(0);
  await footer.getByRole("link", { name: "Playground" }).click();
  await expect(page).toHaveURL(/\/playground$/);
  const list = page.getByTestId("playground-list");
  for (const href of ["/universe", "/worlds", "/explore", "/tour"]) await expect(list.locator(`a[href$="${href}"]`)).toHaveCount(1);
  await expect(page.locator('a[href*="/districts/"]')).toHaveCount(6);
  await page.goto("/lab-notes");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText("Draft", { exact: false }).first()).toBeVisible();
});

test("Product Thinking: the three best tools first, each with the question it answers; Contact shows the location", async ({ page }) => {
  await page.goto("/product-thinking");
  const top = page.getByTestId("top-tools").getByRole("link");
  await expect(top).toHaveCount(3);
  for (const l of await top.all()) await expect(l).toContainText("?");
  const t = (await page.getByTestId("top-tools").boundingBox())!, loop = (await page.locator("#s-loop").boundingBox())!;
  expect(t.y).toBeLessThan(loop.y);
  await expect(page.getByTestId("more-tools").getByRole("link")).toHaveCount(4);
  await page.goto("/contact");
  await expect(page.getByTestId("contact-location")).toContainText("New Delhi");
});

test("Home on phones: three colour cards in a normal list, no sideways scroll, and nothing that repeats another page", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1280) >= 640, "phone layout only");
  await page.goto("/");
  await expect(page.getByTestId("home-demo")).toHaveCount(3);
  expect(await page.getByTestId("home-demo").first().evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky"); // taller than a phone screen: a normal list
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  // what there is to read stays under 7,500 px; the pinned opening scene adds scrolling, not reading
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(9000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(7500);
});

test("The Teardown page: count with its date, latest edition, three to start with, Subscribe, and no 3D link (Playground only)", async ({ page }) => {
  await page.goto("/writing/the-teardown");
  await expect(page.getByTestId("teardown-count")).toContainText("852 subscribers and 15 editions, on 25 Dec 2026");
  const latest = page.getByTestId("teardown-latest").getByRole("link");
  await expect(latest).toContainText("1% of What? The Problem With ChatGPT's New Shared Limit");
  await expect(latest).toContainText("21 Dec 2026");
  await expect(latest).toHaveAttribute("href", "https://www.linkedin.com/pulse/1-what-problem-chatgpts-new-shared-limit-gaurav-singh-w8guc/");
  await expect(page.getByTestId("teardown-start").getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("link", { name: /Subscribe/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "See the workshop in 3D" })).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("about 22 Dec");
});

test("About: four-part story on one line, Gaurav's photo, folded detail opens from a link", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByTestId("story-stop")).toHaveCount(5);
  await expect(page.getByTestId("about-story")).toContainText("I can join immediately.");
  await expect(page.getByTestId("about-photo")).toHaveAttribute("alt", "Photo of Gaurav Singh");
  expect(await page.getByTestId("about-photo").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.goto("/about#certifications");
  await expect(page.locator("#certifications")).toBeVisible();
});

test("AI page: A abilities, B skills, C what failed, D how I build, E learning; older detail behind See more", async ({ page }) => {
  await page.goto("/ai-lab");
  const failed = page.getByTestId("ai-failed");
  await expect(failed.getByRole("heading", { name: "What failed, and what I changed" })).toBeVisible();
  await expect(page.getByTestId("ai-failure")).toHaveCount(3);
  await expect(failed).toContainText("37 of 42");
  await expect(failed).toContainText("No doctor has reviewed GharGyaan or SehatBench.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How I work with AI");
  await expect(page.getByTestId("ai-ability")).toHaveCount(6);
  await expect(page.getByTestId("ai-abilities")).toContainText("My own check of 8 apps is still to do.");
  await expect(page.getByTestId("ai-abilities")).toContainText("The AI mode is written but not live yet.");
  await expect(page.getByTestId("ai-how")).toContainText("Claude Code and Codex write most of the code.");
  await expect(page.getByTestId("ai-learning")).toContainText("Introduction to agent skills");
  const ys = await Promise.all(["ai-abilities", "skill-cards", "ai-failed", "ai-how", "ai-learning"].map(async (t) => (await page.getByTestId(t).boundingBox())!.y));
  expect([...ys].sort((a, b) => a - b)).toEqual(ys);
  await expect(page.getByText("Disclose the misses")).toHaveCount(0);
  await expect(page.getByTestId("ai-more")).not.toHaveAttribute("open", "");
});

test("Recruiter: joining, three proofs, and Match my work to your role", async ({ page }) => {
  await page.goto("/recruiter");
  await expect(page.getByTestId("recruiter-joining")).toContainText("Can join immediately");
  await expect(page.getByRole("link", { name: "Match my work to your role" })).toHaveAttribute("href", "/fit");
  await expect(page.locator("section[aria-labelledby=proj-h] > ol > li")).toHaveCount(3);
});

test("Product Thinking: one challenge open, the rest behind See more; principles as a thin list, none dropped", async ({ page }) => {
  await page.goto("/product-thinking");
  const more = page.getByTestId("more-challenges");
  await expect(more).not.toHaveAttribute("open", "");
  await expect(page.locator("#s-challenges article")).toHaveCount(3); // all three are on the page
  await more.locator(":scope > summary").click();
  await expect(more.locator("article").first()).toBeVisible();
  await expect(page.getByTestId("principles").locator("li")).toHaveCount(7);
});

test("Project page: first section and evidence open, the rest folded; a section link opens the fold", async ({ page, isMobile }) => {
  await page.goto("/projects/careconnect");
  const more = page.getByTestId("case-more");
  await expect(more).not.toHaveAttribute("open", "");
  await expect(page.getByTestId("evidence-panel")).toBeVisible();
  const second = await more.locator("section").first().getAttribute("id");
  if (isMobile) await page.getByRole("navigation", { name: "Case study sections" }).locator("summary").click();
  await page.getByRole("navigation", { name: "Case study sections" }).locator(`a[href="#${second}"]`).filter({ visible: true }).click();
  await expect(more).toHaveAttribute("open", "");
  await expect(page.locator(`#${second}`)).toBeInViewport();
  await page.goto(`/projects/careconnect#${second}`);
  await expect(page.locator(`#${second}`)).toBeVisible();
});
