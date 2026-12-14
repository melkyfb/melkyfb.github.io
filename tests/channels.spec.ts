import { expect, test, type Locator } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 1280, height: 720 } });
test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => route.request().method() === "POST" ? route.abort() : route.continue());
});

async function message(container: Locator) {
  const link = container.getByRole("link", { name: "WhatsApp" });
  await expect(link).toBeVisible();
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/5564992295863");
  return url.searchParams.get("text");
}

for (const [lang, consulting, cloud, plan, greeting] of [
  ["pt", "consultoria", "Cloud e infraestrutura", "Diagnóstico", "Olá"],
  ["en", "consulting", "Cloud and infrastructure", "Assessment", "Hi"],
]) {
  test(lang + " serviço e modalidade", async ({ page }) => {
    await page.goto('/' + lang + '/' + consulting + '/#services');
    const contact = page.locator("section:has(form)");
    const dock = page.locator("#contact-dock");
    await expect(contact.locator("a[href^='https://wa.me/']")).toHaveCount(1);
    const button = dock.getByRole("button");
    await button.press("Enter");
    const initial = await message(dock);
    expect(initial).toContain(greeting);
    expect(initial).not.toContain(cloud);
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await page.click('[data-service=cloud]');
    await page.click('[data-topic=cloud]');
    await expect(dock).toBeHidden();
    expect(await message(contact)).toContain(cloud);
    await page.locator("[data-plan]").nth(1).click();
    const text = await message(contact);
    expect(text).toContain(plan);
    expect(text).not.toMatch(/Cloud|\$|\d/);
    await page.locator("#services").evaluate(el => el.scrollIntoView());
    await button.press("Space");
    expect(await message(dock)).toEqual(text);
  });

  test(lang + " contexto removível", async ({ page }) => {
    await page.goto('/' + lang + '/?project=dinoworld#' + (lang === "pt" ? "contato" : "contact"));
    const contact = page.locator("section:has(form)");
    const title = await page.locator(".reference span").innerText();
    expect(await message(contact)).toContain(title);
    await page.click(".reference button");
    await page.fill("textarea", "private draft");
    expect(await message(contact)).not.toContain(title);
    await page.locator(".projects").evaluate(el => el.scrollIntoView());
    const dock = page.locator("#contact-dock");
    await dock.getByRole("button").press("Enter");
    expect(await message(dock)).not.toContain(title);
    for (const link of await page.locator("a[href^='https://wa.me'],a[href^='mailto:']").all())
      expect(decodeURIComponent((await link.getAttribute("href"))!.replaceAll("+", " "))).not.toContain("private draft");
  });
}

test("barra móvel, menu e rodapé", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/en/consulting/");
  const dock = page.locator("#contact-dock");
  await expect(dock).toBeHidden();
  await page.locator("#services").evaluate(el => el.scrollIntoView());
  await message(dock);
  await expect(dock.locator('a[href="tel:+5564992295863"]')).toBeVisible();
  await page.click("#menu");
  await expect(dock).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(dock).toBeVisible();
  await page.locator(".price").first().evaluate(el => el.scrollIntoView());
  await expect(dock).toBeHidden();
  await page.locator("footer").evaluate(el => el.scrollIntoView());
  await expect(dock).toBeHidden();
});

test("artigo e convite", async ({ page }) => {
  await page.goto("/pt/projetos/robot-fleet-telemetry/");
  const dock = page.locator("#contact-dock");
  await expect(dock).toBeHidden();
  const title = await page.locator("h1").innerText();
  await page.evaluate(() => scrollTo(0, document.querySelector("h1")!.getBoundingClientRect().bottom + 40));
  await dock.getByRole("button").press("Enter");
  expect(await message(dock)).toContain(title);
  await page.locator(".case-contact").evaluate(el => el.scrollIntoView());
  await expect(dock).toBeHidden();
  await expect(page.locator('.case-contact a[href="/pt/consultoria/"]')).toBeVisible();
});

test("preços e alvos", async ({ page }) => {
  await page.setViewportSize({ width: 961, height: 480 });
  await page.goto("/pt/consultoria/#prices");
  const dock = page.locator("#contact-dock");
  await expect(dock).toBeVisible();
  const button = (await dock.getByRole("button").boundingBox())!;
  expect(button.width).toBeGreaterThanOrEqual(44);
  expect(button.height).toBeGreaterThanOrEqual(44);
  await dock.getByRole("button").press("Enter");
  const panel = dock.locator(".channels");
  await expect(panel).toBeVisible();
  const expanded = (await panel.boundingBox())!;
  for (const row of await page.locator(".price").all()) {
    const price = (await row.boundingBox())!;
    for (const box of [button, expanded]) {
      expect(box.x + box.width <= price.x || box.x >= price.x + price.width ||
        box.y + box.height <= price.y || box.y >= price.y + price.height,
        "Sobreposição com " + await row.innerText()).toBeTruthy();
    }
  }
});

for (const query of ["?service=cloud", ""]) {
  test("histórico da área e WhatsApp " + (query || "sem parâmetro"), async ({ page }) => {
    await page.goto("/en/consulting/" + query);
    const active = page.locator("[data-service][aria-pressed=true]");
    const initial = await active.getAttribute("data-service");
    const next = initial === "migration" ? "cloud" : "migration";
    const contact = page.locator("section:has(form)");
    const original = await message(contact);
    await page.locator('a[href="#services"]:visible').first().click();
    await page.click("[data-service=" + next + "]");
    const selected = await message(contact);
    expect(selected).not.toEqual(original);
    await page.locator("[data-plan]").nth(1).click();
    expect(await message(contact)).toContain("Assessment");
    await page.goBack();
    expect(await message(contact)).toContain("Assessment");
    await page.goBack();
    await expect(active).toHaveAttribute("data-service", initial!);
    expect(await message(contact)).toEqual(original);
    await page.goForward();
    await expect(active).toHaveAttribute("data-service", next);
    expect(await message(contact)).toEqual(selected);
  });
}
