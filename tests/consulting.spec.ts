import { expect, test, type Page } from "@playwright/test";

async function openNavigation(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  if (await page.locator("#menu").isVisible()) await page.locator("#menu").click();
  const controls = page.locator("nav > .links a, nav > .languages a, nav > .logo, nav > button:visible");
  const boxes = await controls.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
  for (const [i, box] of boxes.entries()) {
    expect(box.right).toBeLessThanOrEqual(page.viewportSize()!.width);
    if (i) expect(box.left).toBeGreaterThanOrEqual(boxes[i - 1].right);
  }
}

for (const pt of [true, false]) {
  for (const width of [320, 760, 761, 900, 961, 1440]) {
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
