import { test, expect } from "@playwright/test";

/** Step 4: certificates come from certificates.json under their real names; ProofFlow replaces ShopLedger. */
const SEVEN = ["Future-Ready Product Management with Applied AI Program", "Introduction to agent skills", "Introduction to Model Context Protocol",
  "Claude Platform 101", "AI Fluency: Framework & Foundations", "AI Upskilling Certificate: Hands-On Development from Model to App", "Breaking into Product Management"];

async function openAbout(page: import("@playwright/test").Page) {
  await page.goto("/about#certifications");
  const more = page.getByTestId("about-more");
  if (await more.count() && !(await more.evaluate((d) => (d as HTMLDetailsElement).open))) await more.locator(":scope > summary").click();
}

test("About shows seven certificates first, in order, each with an Open certificate link", async ({ page }) => {
  await openAbout(page);
  const cards = page.getByTestId("top-cert");
  await expect(cards).toHaveCount(7);
  for (const [i, name] of SEVEN.entries()) await expect(cards.nth(i)).toContainText(name);
  for (let i = 0; i < 7; i++) await expect(cards.nth(i).getByRole("link", { name: /^Open certificate/ })).toHaveAttribute("target", "_blank");
  const iit = cards.first();
  await expect(iit).toContainText("iHUB DivyaSampark, IIT Roorkee");
  await expect(iit).toContainText("Instructor-led online certificate course, 23 Dec 2025 – 23 Aug 2026. ID MSTIH-FRPM2611050.");
  await expect(iit.getByRole("link", { name: /^Open certificate/ })).toHaveAttribute("href", /\/certificates\/future-ready-product-management-applied-ai\.webp$/);
});

test("See all lists 15 under AI and agents, Data and Product, with real names only", async ({ page }) => {
  await openAbout(page);
  const all = page.getByTestId("all-certs");
  await all.locator(":scope > summary").click();
  await expect(all.locator(":scope > summary")).toHaveText(/See all 15 certificates/);
  await expect(all.getByTestId("cert-topic").locator("h3")).toHaveText(["AI and agents", "Data", "Product"]);
  await expect(all.getByTestId("cert-row")).toHaveCount(15);
  const main = page.locator("main");
  for (const heading of ["Claude Developer Platform", "Claude Agent Development", "Claude Fundamentals", "Claude Code Learning Path", "Agile Project Management Certifications"]) await expect(main).not.toContainText(heading);
  await expect(main).not.toContainText(/Anthropic certified|professional certification/i);
});

test("ProofFlow is the Codex challenge entry; the old ShopLedger address goes to the Work page", async ({ page }) => {
  await page.goto("/projects/proofflow");
  await expect(page.locator("main")).toContainText("Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant");
  await expect(page.locator("main")).toContainText("One shared record of what was agreed, what changed and what was delivered, for small service teams.");
  await expect(page.locator("main")).not.toContainText(/winner|finalist|GST|coupon/i);
  await page.goto("/projects");
  await expect(page.locator("main")).not.toContainText(/ShopLedger/i);
  await page.goto("/projects/shopledger");
  await expect(page).toHaveURL(/\/projects\/?$/);
});
