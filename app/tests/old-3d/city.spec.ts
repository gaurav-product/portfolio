import { test, expect, type Page } from "@playwright/test";
import { profile } from "../../src/content/profile";
import { districts } from "../../src/content/districts";
import { projects } from "../../src/content/projects";

const noErrors = (page: Page) => { const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text())); return errs; };

test("J19 every district page opens with its destinations and navigates onward", async ({ page }) => {
  const errs = noErrors(page);
  for (const d of districts) {
    await page.goto(`/districts/${d.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(d.name);
    for (const x of d.destinations) await expect(page.getByRole("link", { name: new RegExp(x.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).first()).toBeVisible();
    const img = page.locator(`header [data-cinematic="${d.image}"] img`).first();
    await expect(img).toBeVisible();
    expect(await img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), `${d.id} image decoded`).toBe(true);
    await expect(page.getByText(/illustration for this district has not been supplied/i)).toHaveCount(0);
  }
  await page.goto("/districts/ai-safety-lab");
  await page.getByRole("link", { name: /See it in Explore Mode/ }).click();
  await expect(page).toHaveURL(/\/explore\?d=ai-safety-lab/);
  await expect(page.getByTestId("district-panel")).toContainText("AI & Safety Lab");
  await page.getByTestId("district-panel").getByRole("link", { name: /district page/ }).click();
  await expect(page).toHaveURL(/\/districts\/ai-safety-lab$/);
  expect(errs.filter((e) => !/WebGL|GPU|context/i.test(e))).toEqual([]);
});

test("J20 world map: every hotspot sits on the illustration and opens its district", async ({ page }) => {
  await page.goto("/explore?view=2d");
  const map = page.getByTestId("world-map");
  const img = map.locator("img");
  await expect(img).toBeVisible();
  // the map opens with a short settle-in zoom; measure alignment once it has come to rest
  await map.locator(".kenburns").evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const box = (await img.boundingBox())!;
  for (const d of districts) {
    const b = map.getByRole("button", { name: d.name, exact: true });
    const r = (await b.boundingBox())!;
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    expect(Math.abs((cx - box.x) / box.width * 100 - d.world[0]), `${d.id} x`).toBeLessThan(1.5);
    expect(Math.abs((cy - box.y) / box.height * 100 - d.world[1]), `${d.id} y`).toBeLessThan(1.5);
    await b.click();
    await expect(page).toHaveURL(new RegExp(`d=${d.id}`));
    await expect(page.getByTestId("district-panel")).toContainText(d.name);
  }
});

test("J21 guided tour visits all six districts in order, then ends", async ({ page }) => {
  await page.goto("/explore?view=2d");
  await page.getByRole("button", { name: "Guided tour" }).click();
  const bar = page.getByTestId("tour-bar");
  for (const [i, d] of districts.entries()) {
    await expect(bar).toContainText(`Stop ${i + 1} of ${districts.length}`);
    await expect(page.getByTestId("district-panel")).toContainText(d.name);
    await expect(page).toHaveURL(new RegExp(`d=${d.id}`));
    if (i < districts.length - 1) await page.getByRole("button", { name: "Next stop" }).click();
  }
  await expect(bar.getByRole("link", { name: /Finish in Recruiter Mode/ })).toBeVisible();
  await page.getByRole("button", { name: "Previous stop" }).click();
  await expect(bar).toContainText(`Stop ${districts.length - 1} of`);
  await page.getByRole("button", { name: "End tour" }).click();
  await expect(bar).toHaveCount(0);
  await expect(page).not.toHaveURL(/d=/);
});

test("J22 ambient sound is off by default and toggles only on request", async ({ page }) => {
  await page.goto("/explore?view=2d");
  // one stable name ("Ambient sound"); the on/off state is aria-pressed
  const toggle = page.getByRole("button", { name: "Ambient sound", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => document.querySelectorAll("audio").length)).toBe(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});

test("J25 guided tour autoplay advances on its own and can be paused", async ({ page }) => {
  await page.goto("/explore?view=2d");
  await page.getByRole("button", { name: "Guided tour" }).click();
  const bar = page.getByTestId("tour-bar");
  await expect(bar).toContainText("Stop 1 of 6");
  const auto = bar.getByRole("button", { name: "Autoplay" });
  await auto.click();
  await expect(auto).toHaveAttribute("aria-pressed", "true");
  await expect(bar).toContainText("Stop 2 of 6", { timeout: 10_000 });
  await auto.click();
  await expect(auto).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(7000);
  await expect(bar).toContainText("Stop 2 of 6");
});
