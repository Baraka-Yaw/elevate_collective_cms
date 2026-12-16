import { expect, test } from '@playwright/test'
import { BASE } from '../helpers/base'

const PAGES = ['/', '/about', '/membership', '/experiences', '/community', '/events', '/stories', '/contact', '/faq', '/apply', '/privacy']

type JsonLd = { '@context': string; '@type': string }

async function structuredData(page: import('@playwright/test').Page): Promise<JsonLd[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocks.map((text) => JSON.parse(text) as JsonLd)
}

for (const path of PAGES) {
  test(`${path} has a canonical URL, a 150–160 character description and a share image`, async ({ page }) => {
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? ''
    expect(description.length).toBeGreaterThanOrEqual(150)
    expect(description.length).toBeLessThanOrEqual(160)
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /\/api\/og\?|\/api\/media\/file\//)
    await expect(page.locator('h1')).toHaveCount(1)
    // Staging and local are never indexed (spec s12)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    const types = (await structuredData(page)).map((data) => data['@type'])
    expect(types).toContain('Organization')
  })
}

test('event and story pages carry Event and Article data', async ({ page }) => {
  await page.goto(`${BASE}/events?view=past`)
  await page.locator('article a').first().click()
  await page.waitForURL(/\/events\/.+/)
  expect((await structuredData(page)).map((data) => data['@type'])).toEqual(expect.arrayContaining(['Event', 'BreadcrumbList']))

  await page.goto(`${BASE}/stories`)
  await page.locator('article a').first().click()
  await page.waitForURL(/\/stories\/.+/)
  expect((await structuredData(page)).map((data) => data['@type'])).toEqual(expect.arrayContaining(['Article', 'BreadcrumbList']))
})

test('robots.txt blocks crawlers outside production, and the sitemap lists CMS pages', async ({ request }) => {
  const robots = await (await request.get(`${BASE}/robots.txt`)).text()
  expect(robots).toMatch(/Disallow: \/\s*$/m)
  const sitemap = await (await request.get(`${BASE}/sitemap.xml`)).text()
  expect(sitemap).toContain('/events/')
  expect(sitemap).toContain('/stories/')
  expect(sitemap).toContain('/privacy')
  expect(sitemap).not.toContain('/styleguide')
})

test('the share image renders', async ({ request }) => {
  const response = await request.get(`${BASE}/api/og?title=Test`)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('image/png')
})
