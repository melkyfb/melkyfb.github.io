import { expect, test } from "@playwright/test";

for (const route of ["/pt/", "/en/", "/pt/projetos/colabora/"]) {
  test(`menu por teclado e mudança de largura em ${route}`, async ({ page }) => {
    await page.route("**/*", route =>
      route.request().method() === "POST" ? route.abort() : route.continue()
    );
    await page.setViewportSize({ width: 760, height: 844 });
    await page.goto(route);
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    const dialog = page.getByRole("dialog");
    await expect(menu).toBeVisible();
    await menu.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(page.locator("#menu")).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("button")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.click();
    await page.setViewportSize({ width: 961, height: 844 });
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("nav a:visible")).toHaveCount(9);

    await page.setViewportSize({ width: 320, height: 422 });
    await menu.click();
    await expect(dialog.getByRole("link")).toHaveCount(8);
    await expect(dialog.locator(".links a").first()).toHaveAttribute("href", route.startsWith("/pt/") ? "/pt/consultoria/" : "/en/consulting/");
    for (const control of await dialog.locator("a,button").all()) {
      const box = await control.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
    await dialog.getByRole("link", { name: /^Cont(?:ato|act)$/i }).press("Enter");
    const heading = page.locator("section:is(#contato,#contact) h2");
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate(h =>
      h.getBoundingClientRect().top >= document.querySelector("header")!.getBoundingClientRect().bottom
    )).toBe(true);
  });
}
