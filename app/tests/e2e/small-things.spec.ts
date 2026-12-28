import { test, expect } from "@playwright/test";

// Stage 3.5 small things (design add-on).
test("404: says what happened, with search and three ways on", async ({ page }) => {
  await page.goto("/no-such-sheet");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page has moved or never existed. Here's the work instead.");
  const main = page.locator("main");
  for (const [name, href] of [["Work", /\/projects$/], ["Case studies", /\/case-studies$/], ["Contact", /\/contact$/]] as const)
    await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  await main.getByRole("searchbox", { name: "Search the site" }).fill("CareConnect");
  await main.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/search\?q=CareConnect$/);
  await expect(page.getByRole("status")).toContainText("CareConnect");
});

test("browser icons: a favicon with a dark version, Apple touch icon and a manifest with a maskable icon", async ({ page, request }) => {
  await page.goto("/");
  const href = (rel: string) => page.locator(`head link[rel="${rel}"]`).first().getAttribute("href");
  const svg = await (await request.get((await href("icon"))!)).text();
  expect(svg).toContain("#B7FF35");
  expect(svg).toContain("prefers-color-scheme: dark");
  expect(svg).not.toMatch(/4DFF4D/i);
  expect((await request.get((await href("apple-touch-icon"))!)).status()).toBe(200);
  const manifest = await (await request.get((await href("manifest"))!)).json();
  expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === "maskable")).toBe(true);
});

for (const url of ["/projects/careconnect", "/fit"]) {
  test(`${url} prints on A4 in black on white, without site chrome`, async ({ page }) => {
    await page.goto(url);
    await page.emulateMedia({ media: "print" });
    const r = await page.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      header: getComputedStyle(document.querySelector(".site-top")!).display + getComputedStyle(document.querySelector(".site-nav")!).display,
      buttons: [...document.querySelectorAll("main button")].filter((b) => getComputedStyle(b).display !== "none").length,
      h1: getComputedStyle(document.querySelector("h1")!).color,
    }));
    expect(r).toEqual({ bg: "rgb(255, 255, 255)", header: "nonenone", buttons: 0, h1: "rgb(17, 17, 17)" });
    const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true });
    expect(pdf.byteLength).toBeGreaterThan(10_000);
  });
}
