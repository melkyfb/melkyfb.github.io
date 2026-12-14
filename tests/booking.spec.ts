import { expect, test } from "@playwright/test";

const direct = "https://calendar.app.google/fiTs7RYDPfx2Pt249";
const embed = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2mtlrjm16DTjfdYlhFc19gJssnNqNyK-NJemRKspedTTWsH3gHC_CMKGvOp1UgG46-cQLSYWfy?gv=true";

test.use({ reducedMotion: "reduce", viewport: { width: 1280, height: 720 } });
test.beforeEach(async ({ context }) => {
  await context.route("**/*", route => {
    const request = route.request();
    const host = new URL(request.url()).hostname;
    if (request.method() === "POST" || host === "calendar.google.com") return route.abort();
    if (host === "calendar.app.google") return route.fulfill({ body: "OK" });
    return route.continue();
  });
});

test("Agenda sob demanda", async ({ page }) => {
  const calls: string[] = [];
  await page.route("https://calendar.google.com/**", route => {
    if (route.request().method() !== "GET") return route.abort();
    calls.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<button>Horários</button>" });
  });
  await page.goto("/pt/consultoria/");
  const link = page.locator(".intro .cta");
  expect(calls).toEqual([]);
  await link.press("Enter");
  await expect(page.locator("dialog[open] iframe")).toHaveCount(1);
  const dialog = page.getByRole("dialog", { name: /conversa gratuita/i });
  await expect(dialog.getByRole("button", { name: "Fechar" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("link")).toBeFocused();
  const button = dialog.frameLocator("iframe").getByRole("button");
  await expect(button).toBeVisible();
  expect(calls).toEqual([embed]);
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  // Cross-origin key events stay in the calendar. Tab back to the host dialog.
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog iframe")).toHaveCount(0);
  await expect(link).toBeFocused();
});

test("Agenda bloqueada, alternativa e redimensionamento", async ({ page }) => {
  await page.goto("/en/consulting/#prices");
  const link = page.locator(".price").first();
  await expect(page.locator('.price[href="#contact"]')).toHaveCount(4);
  await link.click();
  const dialog = page.getByRole("dialog", { name: /free/i });
  await expect(page.locator("#contact-dock")).toBeHidden();
  const fallback = dialog.getByRole("link");
  await expect(fallback).toBeInViewport();
  await expect(fallback).toHaveAttribute("href", direct);
  const popup = page.waitForEvent("popup");
  await fallback.press("Enter");
  await expect(await popup).toHaveURL(direct);
  await (await popup).close();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(link).toBeFocused();
  await link.click();
  await expect(dialog.locator("iframe")).toHaveCount(1);
  await page.setViewportSize({ width: 960, height: 600 });
  await expect(page.locator("dialog iframe")).toHaveCount(0);
  await expect(link).toBeFocused();
});

for (const mobile of [true, false]) {
  test.describe(mobile ? "Celular" : "Sem JavaScript", () => {
    test.use({ javaScriptEnabled: mobile, viewport: { width: mobile ? 390 : 1280, height: 720 } });
    test("links diretos", async ({ page }) => {
      await page.goto("/pt/consultoria/");
      for (const link of [page.locator(".intro .cta"), page.locator(".price").first()]) {
        await expect(link).toHaveAttribute("href", direct);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener");
        const popup = page.waitForEvent("popup");
        await link.click();
        await expect(await popup).toHaveURL(direct);
        await (await popup).close();
        await expect(page.locator("dialog iframe")).toHaveCount(0);
      }
    });
  });
}
