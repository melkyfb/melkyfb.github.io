import { expect, test, type Page } from "@playwright/test";

async function openNavigation(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  async function checkControls(selector: string) {
    const boxes = await page.locator(selector).evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
    for (const [i, box] of boxes.entries()) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(page.viewportSize()!.width);
      for (const other of boxes.slice(0, i)) {
        expect(box.right <= other.left || other.right <= box.left ||
          box.bottom <= other.top || other.bottom <= box.top).toBe(true);
      }
    }
  }
  await checkControls("nav a:visible, nav button:visible");
  if (await page.locator("#menu").isVisible()) {
    await page.locator("#menu").click();
    await expect(page.locator("#panel .links")).toBeVisible();
    await checkControls("#panel a:visible, #panel button:visible");
  }
}

for (const pt of [true, false]) {
  for (const width of [320, 760, 761, 900, 960, 961, 1440]) {
    const base = pt ? "/pt/" : "/en/";
    test(`Consultoria e retorno ${base} ${width}`, async ({ page }) => {
      await page.route("**/*", route =>
        route.request().method() === "POST" || route.request().url().startsWith("https://images.credly.com/")
          ? route.abort() : route.continue()
      );
      await page.setViewportSize({ width, height: 844 });
      await page.goto(base);
      await openNavigation(page);
      const name = pt ? "Consultoria" : "Consulting";
      await page.locator("nav").getByRole("link", { name }).click({ timeout: 2500 });
      if (pt) await expect(page).toHaveURL(/\/pt\/consultoria\/$/);
      else await expect(page).toHaveURL(/\/en\/consulting\/$/);
      await expect(page).toHaveTitle(new RegExp(name));
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(new URL(page.url()).pathname + "$"));
      await expect(page.locator(".badges a")).toHaveCount(3);
      await expect(page.locator(".languages a:not(.active)")).toHaveAttribute("href", pt ? "/en/consulting/" : "/pt/consultoria/");
      await openNavigation(page);
      await expect(page.locator(".links a", { hasText: /^Cont(ato|act)$/ })).toHaveAttribute("href", pt ? "#contato" : "#contact");
      await page.locator("nav").getByRole("link", { name: pt ? "Projetos" : "Projects" }).click();
      await expect(page).toHaveURL(base + (pt ? "#projetos" : "#projects"));
      await expect(page.locator(".projects .project")).toHaveCount(5);
    });
  }
}
