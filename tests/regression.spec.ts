import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe.configure({ mode: "parallel" });

test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => route.request().method() === "POST"
    ? route.fulfill({ status: 500, json: { success: false } })
    : route.continue());
});

async function check(page: Page, info: TestInfo, state: string) {
  await page.screenshot({ path: info.outputPath(state + ".png") });
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), state).toBe(true);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect.soft(violations.map(v => [v.id, v.nodes.map(n => n.target)]), state).toEqual([]);
  const small = await page.locator("a:visible,button:visible,summary:visible").evaluateAll(nodes =>
    nodes.filter(n => n.getBoundingClientRect().height < 44 || n.getBoundingClientRect().width < 44)
      .map(n => n.textContent?.trim().slice(0, 25)));
  expect.soft(small, state).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const)
  for (const lang of ["pt", "en"])
    for (const width of [320, 390, 768, 1024, 1440])
      test.describe(lang + " " + colorScheme + " " + width, () => {
        test.use({ viewport: { width, height: 844 }, colorScheme, reducedMotion: "reduce" });
        test("Consultoria acessível", async ({ page, context }, info) => {
          const calls: string[] = [];
          const mock = `<!doctype html><html lang="${lang}"><title>Google Calendar</title><main aria-label="Google Calendar"><h1>Google Calendar</h1></main></html>`;
          await context.route("https://calendar.app.google/**", route => route.request().method() === "GET"
            ? route.fulfill({ contentType: "text/html", body: mock }) : route.abort());
          await page.route("https://calendar.google.com/**", route => {
            if (route.request().method() !== "GET") return route.abort();
            calls.push(route.request().url());
            return route.fulfill({ contentType: "text/html", body: mock });
          });
          await page.goto(lang === "pt" ? "/pt/consultoria/" : "/en/consulting/");
          await page.evaluate(() => document.fonts.ready);
          await check(page, info, "intro");
          await page.locator("#services").evaluate(el => el.scrollIntoView());
          await page.click("[data-service=cloud]");
          await check(page, info, "diagram");
          const free = page.locator(".price").first();
          await free.evaluate(el => el.scrollIntoView());
          await check(page, info, "prices");
          await page.locator("section:has(form)").evaluate(el => el.scrollIntoView());
          await expect(page.locator("#contact-dock")).toBeHidden();
          await check(page, info, "channels");
          expect(calls).toEqual([]);
          if (width <= 960) {
            const opened = page.waitForEvent("popup");
            await free.click();
            const popup = await opened;
            await expect(popup.getByRole("heading")).toHaveText("Google Calendar");
            await popup.close();
            expect(calls).toEqual([]);
          } else {
            await free.click();
            await expect(page.frameLocator("#booking iframe").getByRole("heading")).toBeVisible();
            expect(calls).toHaveLength(1);
            await check(page, info, "modal");
            await page.keyboard.press("Escape");
            await expect(free).toBeFocused();
          }
        });

        test("jornada", async ({ page }, info) => {
          await page.goto("/" + lang + "/");
          await check(page, info, "home");
          if (width <= 960) {
            await page.click("#menu");
            await check(page, info, "menu");
            await page.keyboard.press("Escape");
          }
          await page.click("form .cta");
          await expect(page.locator("[name=name]")).toBeFocused();
          await check(page, info, "error");
          await page.goto(lang === "pt" ? "/pt/projetos/colabora/" : "/en/projects/colabora/");
          await expect(page.locator(".case-contact")).toBeVisible();
          await check(page, info, "case");
        });
      });

for (const reducedMotion of ["reduce", "no-preference"] as const)
  test.describe(reducedMotion, () => {
    test.use({ reducedMotion });
    test("WebGL2 com quatro núcleos", async ({ page }) => {
      await page.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { value: 4 }));
      await page.goto("/pt/");
      await page.locator(".view").scrollIntoViewIfNeeded();
      await expect(page.locator(".view canvas")).toBeVisible({ timeout: 15000 });
      await page.locator(".row button").first().press("Enter");
      await expect(page.locator(".row p")).toContainText("TypeScript");
    });
  });

test("camadas por teclado sem WebGL2", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, canvas, args) {
        return args[0] === "webgl2" ? null : Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto("/pt/");
  await page.locator(".view").scrollIntoViewIfNeeded();
  await expect(page.locator("astro-island:not([ssr]) .view img")).toBeVisible();
  for (const [i, [tech, slug]] of [
    ["TypeScript", "melkyfb.github.io"], ["REST", "colabora"],
    ["Terraform", "robot-fleet-telemetry"], ["GitHub Actions", "hermes-cloud-infra"],
  ].entries()) {
    const row = page.locator(".row").nth(i);
    await row.locator("button").press("Enter");
    await expect(row.locator("p")).toContainText(tech);
    await expect(row.locator("a")).toHaveAttribute("href", "projetos/" + slug + "/");
  }
  await expect(page.locator(".view canvas")).toHaveCount(0);
});
