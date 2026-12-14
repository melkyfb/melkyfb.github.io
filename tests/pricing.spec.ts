import { test, expect } from "@playwright/test";
import { prices } from "../src/pricing";

const end = Date.parse("2027-01-07T03:00:00Z");
test.beforeEach(async ({ context }) => {
  await context.route("**/*", route => route.request().method() === "POST" ? route.abort() : route.continue());
});

for (const lang of ["pt", "en"] as const) {
  const pt = lang === "pt";
  const path = pt ? "/pt/consultoria/" : "/en/consulting/";
  const promo = pt ? ["R$ 190","R$ 540","R$ 1.360"] : ["US$ 50","US$ 140","US$ 360"];
  const regular = pt ? ["R$ 350","Sob consulta","Sob consulta"] : ["US$ 90","Request a quote","Request a quote"];

  test("Virada em Goiânia " + lang, () => {
    expect(prices(lang,end-1)).toEqual(promo);
    expect(prices(lang,end)).toEqual(regular);
    expect(prices(lang,end+1)).toEqual(regular);
  });

  test("Aba aberta " + lang, async ({ page }) => {
    await page.clock.install({ time: new Date(end-60000) });
    await page.clock.pauseAt(new Date(end-10000));
    await page.goto(path);
    await expect(page.locator("#prices [data-rate]")).toHaveText(promo);
    await expect(page.locator(".intro [data-offer]")).toContainText(promo[0]);
    await expect(page.locator("#prices del")).toHaveText(regular[0]);
    await expect(page.locator("#prices [data-plan]")).toHaveCount(4);
    await expect(page.locator(pt ? '#prices [data-plan][href="#contato"]' : '#prices [data-plan][href="#contact"]')).toHaveCount(4);
    await expect(page.locator("#prices a").first()).toHaveAttribute("href", "https://calendar.app.google/fiTs7RYDPfx2Pt249");
    expect(await page.locator('.intro a[href="#services"]').evaluate(a => a.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    await page.clock.fastForward(10000);
    await expect(page.locator("#prices [data-rate]")).toHaveText(regular);
    await expect(page.locator("[data-offer]:visible, del:visible")).toHaveCount(0);
  });

  test("Retorno à página " + lang, async ({ page }) => {
    await page.clock.setFixedTime(new Date(end-60000));
    await page.goto("/"+lang+"/");
    await expect(page.locator(".intro [data-offer]")).toHaveAttribute("href",path+"#prices");
    await expect(page.locator(".intro [data-offer]")).toBeVisible();
    await page.clock.setFixedTime(new Date(end));
    await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    await expect(page.locator("[data-offer]:visible")).toHaveCount(0);
    await page.clock.setFixedTime(new Date(end-60000));
    await page.goto(path);
    await expect(page.locator("#prices [data-rate]")).toHaveText(promo);
    await page.clock.setFixedTime(new Date(end+1));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.locator("#prices [data-rate]")).toHaveText(regular);
  });

  test.describe("HTML " + lang, () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
    test("Sem oferta", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("#prices [data-rate]")).toHaveText(regular);
      await expect(page.locator("[data-offer]:visible, del:visible")).toHaveCount(0);
      await expect(page.locator('#answer a[href="#prices"]')).toHaveCount(8);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  });
}
