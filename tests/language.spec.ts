import { test, expect, type Page } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => route.request().method() === "POST"
    ? route.fulfill({ json: { success: false } }) : route.continue());
});

const stored = (page: Page) => page.evaluate(() => sessionStorage.getItem("melky:handoff"));

test("troca de idioma preserva seção e rascunho", async ({ page }) => {
  await page.goto("/pt/#contato");
  await page.fill("[name=name]", "Teste");
  await page.fill("[name=email]", "teste@example.org");
  await page.fill("textarea", "Minha mensagem");
  await expect(page.locator("a[hreflang=en]:visible")).toHaveCount(1);
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL(/\/en\/#contact$/);
  await expect(page.locator("[name=name]")).toHaveValue("Teste");
  await expect(page.locator("[name=email]")).toHaveValue("teste@example.org");
  await expect(page.locator("textarea")).toHaveValue("Minha mensagem");
  expect(await stored(page)).toBeNull();
  await page.click("a[hreflang=pt]");
  await expect(page).toHaveURL(/\/pt\/#contato$/);
  await expect(page.locator("textarea")).toHaveValue("Minha mensagem");
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/#contact$/);
  expect(await stored(page)).toBeNull();
});

test("rolagem manual e menu móvel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pt/#contato");
  await page.fill("textarea", "Teste");
  await page.locator("#certificacoes").evaluate(el => el.scrollIntoView());
  await page.click("#menu");
  await page.click("dialog a[hreflang=en]");
  await expect(page).toHaveURL(/\/en\/#certifications$/);
  await expect(page.locator("textarea")).toHaveValue("Teste");
});

test("mesmo caso nos dois idiomas", async ({ page }) => {
  await page.goto("/pt/projetos/robot-fleet-telemetry/");
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL(/\/en\/projects\/robot-fleet-telemetry\/$/);
});

test("armazenamento bloqueado permite ficar ou descartar", async ({ page }) => {
  await page.goto("/pt/#contato");
  await page.fill("textarea", "Teste");
  const slug = await page.locator(".intro").getAttribute("data-service-hint");
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error(); }; });
  page.once("dialog", dialog => dialog.dismiss());
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL(/\/pt\/#contato$/);
  await expect(page.locator("textarea")).toHaveValue("Teste");
  page.once("dialog", dialog => dialog.accept());
  await page.click("a[hreflang=en]");
  await expect(page).toHaveURL("/en/?service=" + slug + "#contact");
  await expect(page.locator("textarea")).toHaveValue("");
});

test("mesmo idioma e envio em curso preservam os campos", async ({ page }) => {
  await page.goto("/pt/#contato");
  await page.fill("textarea", "Teste");
  await page.click("a[hreflang=pt]");
  await expect(page.locator("textarea")).toHaveValue("Teste");
  await page.locator("form").evaluate(el => el.setAttribute("aria-busy", "true"));
  const alert = page.waitForEvent("dialog");
  const click = page.click("a[hreflang=en]");
  const dialog = await alert;
  await dialog.dismiss();
  await click;
  expect(dialog.message()).toMatch(/envio/);
  await expect(page).toHaveURL(/\/pt\/#contato$/);
  expect(await stored(page)).toBeNull();
});

for (const invalid of ["json", "expired", "wrong-language"]) {
  test("descarta dados inválidos " + invalid, async ({ page }) => {
    await page.addInitScript(mode => {
      const value = mode === "json" ? "{" : JSON.stringify({
        target: mode === "expired" ? "en" : "pt",
        time: Date.now() - (mode === "expired" ? 300000 : 0),
        fields: { message: "Teste" },
      });
      sessionStorage.setItem("melky:handoff", value);
    }, invalid);
    await page.goto("/en/");
    await expect(page.locator("textarea")).toHaveValue("");
    expect(await stored(page)).toBeNull();
  });
}
