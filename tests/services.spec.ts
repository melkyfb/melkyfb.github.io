import { test, expect } from "@playwright/test";

const slugs = ["cloud", "migration", "security", "development", "hardware", "software", "refactoring", "teams"];
test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => route.request().method() === "POST" ||
    route.request().url().startsWith("https://images.credly.com/") ? route.abort() : route.continue());
});

for (const slug of slugs) {
  test("Área traduzível a 320px " + slug, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/pt/consultoria/?service=" + slug + "#services");
    const active = page.locator("[data-service][aria-pressed=true]");
    await expect(active).toHaveAttribute("data-service", slug);
    await page.locator("[data-service=" + (slug === "cloud" ? "teams" : "cloud") + "]").click();
    const button = page.locator("[data-service=" + slug + "]");
    await button.click();
    await expect(button).toBeFocused();
    const pt = await page.locator("h1").innerText();
    for (const lang of ["pt", "en"]) {
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("data-service", slug);
      await expect(page.locator("#answer h3:visible")).toHaveText(await page.locator("h1").innerText());
      await expect(page.locator("#answer p:visible")).toHaveText(await page.locator(".intro p").innerText());
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      if (lang === "pt") {
        await page.click("#menu");
        await page.click("dialog a[hreflang=en]");
        await expect(page).toHaveURL("/en/consulting/?service=" + slug + "#services");
        await expect(page.locator("h1")).not.toHaveText(pt);
      }
    }
  });
}

test("Parâmetro inválido ou duplicado não se propaga", async ({ page }) => {
  for (const query of ["bogus", "teams&service=hardware"]) {
    await page.goto("/pt/consultoria/?service=" + query + "#services");
    await page.click("a[hreflang=en]");
    await expect(page).toHaveURL("/en/consulting/#services");
  }
});

test.describe("HTML estático", () => {
  test.use({ javaScriptEnabled: false });
  test("Oito abordagens", async ({ page }) => {
    await page.goto("/pt/consultoria/#services");
    await expect(page.locator("#answer p:visible")).toHaveCount(8);
    await expect(page.locator("#answer a[data-topic]:visible")).toHaveCount(8);
  });
});

test("Sorteio da home viaja com o idioma sem parâmetro", async ({ page }) => {
  await page.goto("/pt/");
  const intro = page.locator(".intro");
  const slug = await intro.getAttribute("data-service-hint");
  expect(slugs).toContain(slug);
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL("/en/#top");
  await expect(intro).toHaveAttribute("data-service-hint", slug!);
});

test("Sorteio na consultoria sobrevive ao bloqueio do armazenamento", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", { get() { throw new Error("disabled"); } });
  });
  await page.goto("/pt/consultoria/#services");
  const selected = page.locator("[data-service][aria-pressed=true]");
  const slug = await selected.getAttribute("data-service");
  expect(slugs).toContain(slug);
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL("/en/consulting/?service=" + slug + "#services");
  await expect(selected).toHaveAttribute("data-service", slug!);
});
