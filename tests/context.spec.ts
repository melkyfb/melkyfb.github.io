import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });
let projects: (string | null)[];
test.beforeEach(async ({ page }) => {
  projects = [];
  await page.route("**/*", async route => {
    const request = route.request();
    if (request.method() !== "POST") return route.continue();
    const data = await new Response(request.postDataBuffer(), { headers: request.headers() }).formData();
    projects.push(data.get("project") as string | null);
    await route.fulfill({ json: { success: projects.length > 1 } });
  });
});

for (const [lang, path, slug, invite, remove, section, other] of [
  ["pt", "projetos", "robot-fleet-telemetry", "Conversar sobre um projeto parecido", "Remover projeto", "contato", "en"],
  ["en", "projects", "dinoworld", "Discuss a similar project", "Remove project", "contact", "pt"],
]) {
  test(lang + " convite, retorno e remoção", async ({ page }) => {
    const route = "/" + lang + "/" + path + "/" + slug + "/";
    await page.goto(route);
    const link = page.getByRole("link", { name: invite });
    await expect(link).toBeVisible();
    const name = await page.locator("h1").innerText();
    await link.click();
    await expect(page).toHaveURL("/" + lang + "/?project=" + slug + "#" + section);
    await expect(page.locator("form")).toContainText(name);
    await page.goBack();
    await expect(page).toHaveURL(route);
    await link.click();
    const field = page.locator("input[name=project]");
    await expect(field).toHaveValue(slug);
    await page.fill("textarea", "Minha dúvida");
    await page.getByRole("button", { name: remove }).click();
    await expect(field).toHaveCount(0);
    await expect(page).toHaveURL("/" + lang + "/#" + section);
    await expect(page.locator("textarea")).toHaveValue("Minha dúvida");
    await page.click("a[hreflang=" + other + "]");
    await expect(page).toHaveURL("/" + other + "/#" + (other === "en" ? "contact" : "contato"));
    await expect(field).toHaveCount(0);
  });
}

test("sem referência, desconhecida ou repetida", async ({ page }) => {
  for (const query of ["", "?project=unknown", "?project=dinoworld&project=dinoworld"]) {
    await page.goto("/pt/" + query + "#contato");
    await expect(page.locator("[name=project]")).toHaveCount(0);
    await page.click("a[hreflang=en]");
    await expect(page).toHaveURL("/en/#contact");
  }
});

test("troca de idioma, falha e sucesso", async ({ page }) => {
  await page.goto("/pt/?project=dinoworld#contato");
  await page.click("a[hreflang=en]");
  const address = "/en/?project=dinoworld#contact";
  await expect(page).toHaveURL(address);
  await page.locator("form").evaluate((form: HTMLFormElement) => {
    form.action = "https://api.web3forms.com/submit";
    form.querySelector("[name=access_key]")!.setAttribute("value", "test");
  });
  await page.fill("[name=name]", "Teste");
  await page.fill("[name=email]", "test@example.org");
  await page.fill("textarea", "Teste");
  await page.click("form .cta");
  await expect(page.locator("output")).toContainText("Could not send");
  await expect(page).toHaveURL(address);
  await page.click("form .cta");
  await expect(page.locator("output")).toContainText("Message sent");
  expect(projects).toEqual(["dinoworld", "dinoworld"]);
  await expect(page).toHaveURL("/en/#contact");
  await expect(page.locator("[name=project]")).toHaveCount(0);
});

test("navegar entre seções preserva o rascunho e a referência", async ({ page }) => {
  const address = "/pt/?project=dinoworld";
  await page.goto(address + "#contato");
  await page.fill("[name=name]", "Teste");
  await page.fill("[name=email]", "test@example.org");
  await page.fill("textarea", "Minha dúvida");
  for (const id of ["projetos", "contato"]) {
    await page.click('nav a[href$="#' + id + '"]');
    await expect(page).toHaveURL(address + "#" + id);
  }
  await expect(page.locator("[name=name]")).toHaveValue("Teste");
  await expect(page.locator("[name=email]")).toHaveValue("test@example.org");
  await expect(page.locator("textarea")).toHaveValue("Minha dúvida");
  await expect(page.locator("[name=project]")).toHaveValue("dinoworld");
});
