import { expect, test, type Route } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const)
  for (const [lang, section] of [["pt", "contato"], ["en", "contact"]]) {
    test.describe(lang + " " + colorScheme, () => {
      test.use({ colorScheme, reducedMotion: "reduce", viewport: { width: 320, height: 810 } });
      const mail = "mailto:" + section + "@melky.tech";
      let posts: Route[];
      test.beforeEach(async ({ page }) => {
        posts = [];
        await page.route("**/*", route => {
          if (route.request().method() === "POST") posts.push(route);
          else return route.continue();
        });
        await page.goto("/" + lang + "/#" + section);
        await page.locator("form").evaluate((form: HTMLFormElement) => {
          form.action = "https://api.web3forms.com/submit";
          form.querySelector("[name=access_key]")!.setAttribute("value", "test");
        });
        await page.fill('[name=name]', "Teste");
        await page.fill('[name=email]', "test@example.org");
        await page.fill("textarea", "Teste local");
      });

      test("foco no primeiro campo inválido", async ({ page }) => {
        const name = page.locator("[name=name]");
        await name.fill(" ");
        await page.fill("[name=email]", "invalido");
        await page.click("form .cta");
        await expect(name).toBeFocused();
        await expect(page.locator("[aria-invalid=true][aria-describedby]")).toHaveCount(2);
        await name.fill("Teste");
        await page.click("form .cta");
        await expect(page.locator("[name=email]")).toBeFocused();
        expect(posts).toHaveLength(0);
      });

      test("falha preserva rascunho", async ({ page }) => {
        await page.clock.install();
        const form = page.locator("form");
        const submit = form.locator("button.cta");
        const status = page.locator("form + output");
        for (const mode of ["500", "invalid", "false", "network", "timeout", "success"]) {
          const count = posts.length + 1;
          await submit.click();
          await expect(form).toHaveAttribute("aria-busy", "true");
          await expect(form.locator("button[type=submit]")).toBeDisabled();
          await expect(status).toHaveText(/Enviando|Sending/);
          await form.evaluate((f: HTMLFormElement) => f.requestSubmit());
          await expect.poll(() => posts.length).toBe(count);
          const route = posts[count - 1];
          if (mode === "network") await route.abort();
          else if (mode === "timeout") await page.clock.fastForward(16000);
          else if (mode === "invalid") await route.fulfill({body: "{"});
          else await route.fulfill({status: mode === "500" ? 500 : 200, json: {success: mode !== "false"}});
          await expect(submit).toBeEnabled();
          expect(posts.length).toBe(count);
          if (mode === "success") break;
          await expect(status.locator("a")).toHaveAttribute("href", mail);
          if (mode === "timeout") await expect(status).toContainText(/confirma|confirm/);
          await expect(page.locator("textarea")).toHaveValue("Teste local");
        }
        await expect(status).toHaveText(/Mensagem enviada|Message sent/);
        for (const field of ["name","email","message"]) await expect(form.locator('[name='+field+']')).toHaveValue("");
      });

      test("sem chave e sem permissão de cópia", async ({page}) => {
        await page.evaluate(() => {
          document.querySelector<HTMLInputElement>("[name=access_key]")!.value = "";
          navigator.clipboard.writeText = async () => { throw Error() };
          document.addEventListener("click", e => {
            const a = (e.target as Element).closest("a");
            if (a?.protocol === "mailto:") {
              e.preventDefault();
              document.body.dataset.mail = a.href;
            }
          });
        });
        const a = (await page.locator("#email").boundingBox())!;
        const b = (await page.locator("#copy").boundingBox())!;
        expect(Math.max(b.x-a.x-a.width,b.y-a.y-a.height)).toBeGreaterThanOrEqual(8);
        expect(b.x+b.width).toBeLessThanOrEqual(320);
        await page.click("#copy");
        expect(await page.evaluate(()=>getSelection()?.toString())).toBe(mail.slice(7));
        await page.click("form .cta");
        await expect(page.locator("body")).toHaveAttribute("data-mail",mail);
        await expect(page.locator("output")).not.toHaveText(/Mensagem enviada|Message sent/);
        await page.click("#copy-message");
        await expect(page.locator("textarea")).toHaveValue("Teste local");
        expect(posts).toHaveLength(0);
      });
    });
  }

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const [lang, section] of [["pt", "contato"], ["en", "contact"]]) {
    test(lang + " contato nativo", async ({ page }) => {
      await page.route("**/*", route => route.request().method() === "POST"
        ? route.abort() : route.continue());
      await page.goto("/" + lang + "/#" + section);
      await expect(page.locator("#email")).toBeVisible();
      await expect(page.locator("#email")).toHaveAttribute("href", "mailto:" + section + "@melky.tech");
      await expect(page.locator("#copy")).toBeHidden();
      const form = page.locator("form");
      if (await form.locator("[name=access_key]").inputValue()) {
        await expect(form).toBeVisible();
        await expect(form).toHaveAttribute("method", "post");
        await expect(form).toHaveAttribute("action", "https://api.web3forms.com/submit");
      } else {
        await expect(form).toBeHidden();
        expect(await form.getAttribute("action")).toBeNull();
      }
    });
  }
});
