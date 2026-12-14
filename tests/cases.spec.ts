import { test, expect } from '@playwright/test'

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => {
    const request = route.request()
    return request.method() === 'POST' || request.url().includes('images.credly.com')
      ? route.abort() : route.continue()
  })
})

for (const lang of ['pt', 'en']) {
  const pt = lang === 'pt'
  const base = '/' + lang + (pt ? '/projetos/' : '/projects/')
  const cases = {
    'robot-fleet-telemetry': [pt ? 'Robôs' : 'Robots', 'AWS IoT Core', 'SQS', 'Lambda', 'DynamoDB'],
    colabora: ['Tiptap', 'Yjs', 'WebSocket', 'Hocuspocus'],
    'hermes-cloud-infra': [],
    'job-hunter': [pt ? 'Busca' : 'Search', 'Python', pt ? 'Perfil' : 'Profile', 'Cache'],
    'awesome-download-manager': [pt ? 'Bloco recebido' : 'Incoming chunk', 'Token Bucket', pt ? 'Arquivo' : 'File'],
  }
  test(lang + ' diagrama legível e fonte preservada', async ({page}) => {
    await page.setViewportSize({width:320,height:700})
    for (const [slug, steps] of Object.entries(cases)) {
      await page.goto(base + slug + '/')
      const article = page.locator('article')
      await expect(article.locator('ol[data-flow] li')).toHaveText(steps)
      await expect(article).not.toContainText(/★ 0|\b0 forks/)
      await expect(article.locator('a[href="https://github.com/melkyfb/' + slug + '"]')).toHaveCount(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    }
    for (const slug of ['dinoworld','melkyfb.github.io','my-ai-scripts']) {
      await page.goto(base + slug + '/')
      await expect(page.locator('article h1')).toBeVisible()
    }
  })
  test(lang + ' credenciais sem imagens', async ({page}) => {
    await page.goto('/' + lang + '/')
    const links = page.locator('.badges a')
    await expect(links).toHaveCount(3)
    const urls = [
      'https://www.credly.com/badges/408d9540-261e-4146-a221-20e416145595/linked_in',
      'https://www.credly.com/badges/2a41d500-9a71-4692-b583-135847c8c340/linked_in',
      'https://cp.certmetrics.com/CompTIA/en/public/verify/credential/7df4598ca2004638aca4bcfdd6523beb'
    ]
    for (const [i,url] of urls.entries()) {
      const link = links.nth(i)
      await expect(link).toBeVisible()
      await expect(link).toHaveAccessibleName([/Solutions Architect/, /Cloud Practitioner/, /Security\+/][i])
      await expect(link).toHaveAttribute('href',url)
      for (const dimension of ['width','height']) await expect(link.locator('img')).toHaveAttribute(dimension,'125')
    }
  })
}
