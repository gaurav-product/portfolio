import { test, expect } from "@playwright/test";

/* The fixes after the first look at step 4: labels at the end of a sentence, a clean edge under the Work filter, a true
   career line, and five section links. */

test.beforeEach(async ({ page }) => { await page.addInitScript(() => { try { sessionStorage.setItem("gos-intro-seen", "1"); localStorage.setItem("gos-intro-seen", "1"); } catch { /* storage off */ } }); });

test("a Proof label never breaks a sentence, on any page with labels", async ({ page }) => {
  for (const path of ["/", "/projects", "/ai-lab", "/about", "/experience", "/case-studies", "/skills", "/cv", "/playground", "/demos", "/projects/careconnect", "/projects/ghargyaan", "/projects/sehatbench"]) {
    await page.goto(path);
    const broken = await page.locator("main").evaluate((main) => {
      main.querySelectorAll("details").forEach((d) => { d.open = true; });
      return [...main.querySelectorAll(".proof-mark")].flatMap((mark) => {
        const block = mark.closest("p, li, dt, dd, h1, h2, h3, td, div")!, copy = block.cloneNode(true) as HTMLElement;
        const marks = [...block.querySelectorAll(".proof-mark")];
        copy.querySelectorAll(".proof-slip").forEach((s) => s.remove());
        copy.querySelectorAll(".proof-mark").forEach((m, i) => m.replaceWith(i === marks.indexOf(mark) ? "\u0001" : ""));
        // a neighbour that is its own block or its own column is not the same sentence
        copy.querySelectorAll("p, ul, dl, dd, dt, h2, h3, .mono-label").forEach((x) => { if (!x.textContent!.includes("\u0001")) x.remove(); });
        const [before, after] = copy.textContent!.split("\u0001");
        return /^\s*[\p{Ll},;:]/u.test(after ?? "") && !/[.!?]["”’)]*\s*$/.test(before) ? [`${before.slice(-50)}[Proof]${after.slice(0, 40)}`] : [];
      });
    });
    expect(broken, path).toEqual([]);
  }
});

test("Work: nothing shows beside, behind or just under the filter bar while the page scrolls", async ({ page }) => {
  for (const [path, width] of [["/projects", 768], ["/projects", 1280], ["/product-thinking", 390], ["/product-thinking", 1280]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await expect(page.locator("html")).not.toHaveAttribute("data-row-stuck");
    await page.evaluate(() => scrollTo(0, 1600));
    await expect(page.locator("html")).toHaveAttribute("data-row-stuck", "");
    const [bar, fade, mask] = await page.evaluate(() => { const f = document.querySelector(".top-fade")!; return [document.querySelector("[data-filter-row]")!.getBoundingClientRect().bottom, f.getBoundingClientRect().bottom, getComputedStyle(f).maskImage]; });
    const solid = Number(/([\d.]+)px/.exec(mask as string)![1]);
    expect(solid, `${path} ${width}`).toBeGreaterThanOrEqual((bar as number) - 1);
    expect(fade as number).toBeGreaterThan(solid);
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator("html")).not.toHaveAttribute("data-row-stuck");
  }
});

test("Experience: every dot is on the line, and the months with no job are lighter", async ({ page }) => {
  for (const width of [390, 768, 1024, 1280, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/experience");
    const off = await page.locator(".career").evaluate((el) => {
      const box = el.getBoundingClientRect(), line = getComputedStyle(el, "::before"), across = parseFloat(line.width) > parseFloat(line.height);
      const middle = across ? parseFloat(line.top) + parseFloat(line.height) / 2 : parseFloat(line.left) + parseFloat(line.width) / 2;
      return [...el.querySelectorAll("li"), el.querySelector(".career-today")!].map((x) => {
        const dot = getComputedStyle(x, "::before"), b = x.getBoundingClientRect();
        return Math.abs((across ? b.top - box.top + parseFloat(dot.top) + parseFloat(dot.height) / 2 : b.left - box.left + parseFloat(dot.left) + parseFloat(dot.width) / 2) - middle);
      });
    });
    for (const d of off) expect(d, `${width}`).toBeLessThanOrEqual(0.5);
  }
  await expect(page.locator(".career li[data-gap]")).toHaveCount(1);
  await expect(page.locator(".career li[data-gap]")).toContainText("Sep 2022");
  const at = await page.locator(".career").evaluate((e) => [e.style.getPropertyValue("--gap-from"), e.style.getPropertyValue("--gap-to")].map(parseFloat));
  expect(at[0]).toBeCloseTo((22 / 51) * 100, 1); expect(at[1]).toBeCloseTo((26 / 51) * 100, 1); // Sep 2022 is month 0, Dec 2026 is month 51
});

test("Proof: My word is two rows of seven", async ({ page }) => {
  for (const width of [390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/proof");
    const rows = (label: string) => page.locator(`[data-dots="${label}"]`).evaluate((e) => { const n: Record<number, number> = {}; for (const i of e.querySelectorAll<HTMLElement>("i")) n[i.offsetTop] = (n[i.offsetTop] ?? 0) + 1; return Object.values(n); });
    expect(await rows("word"), `${width}`).toEqual([7, 7]);
    for (const l of ["public", "request", "unproven"]) { const r = await rows(l); if (r.length > 1) expect(r.at(-1), `${l} ${width}`).toBeGreaterThan(1); }
  }
});

test("Project page: five section links, and the rest under All sections", async ({ page }) => {
  await page.goto("/projects/careconnect");
  const nav = page.getByRole("navigation", { name: "Case study sections" }), all = page.getByTestId("all-sections");
  await expect(nav.getByRole("link")).toHaveCount(5);
  await expect(all).not.toHaveAttribute("open", "");
  await all.locator("summary").focus(); await page.keyboard.press("Enter");
  await expect(nav.getByRole("link")).toHaveCount(await page.locator("main section[id]").evaluateAll((s) => s.filter((x) => x.closest(".max-w-3xl")).length));
  await page.goto("/projects/proofflow");
  await expect(page.getByTestId("all-sections")).toHaveCount(0);
});
