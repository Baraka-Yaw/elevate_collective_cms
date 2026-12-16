import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { BASE } from '../helpers/base'

// Spec s12 and s15: the accessibility, motion and security rules that axe does not cover

const PAGES = [
  '/',
  '/about',
  '/membership',
  '/experiences',
  '/community',
  '/events',
  '/events/sample-signature-evening-november-2026',
  '/stories',
  '/stories/sample-a-conversation-that-led-somewhere',
  '/apply',
  '/contact',
  '/faq',
  '/privacy',
]

async function open(page: Page, path: string) {
  // Not networkidle: the Turnstile widget keeps a connection open
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' })
}

for (const path of PAGES) {
  test(`${path}: one h1, and headings never skip a level`, async ({ page }) => {
    await open(page, path)
    const levels = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((headings) => headings.map((h) => Number(h.tagName[1])))
    expect(levels.filter((level) => level === 1)).toHaveLength(1)
    const skips = levels.flatMap((level, i) => (i > 0 && level > levels[i - 1] + 1 ? [`h${levels[i - 1]} → h${level}`] : []))
    expect(skips).toEqual([])
  })

  test(`${path}: buttons and form controls are at least 44 × 44 px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await open(page, path)
    const small = await page
      .locator('button, [role="button"], input:not([type="hidden"]), select, textarea, a[class*="rounded-pill"]')
      .evaluateAll((elements) =>
        elements.flatMap((el) => {
          const box = el.getBoundingClientRect()
          const style = getComputedStyle(el)
          // A native box inside a larger label counts as the label
          // Not rendered, visually hidden (honeypot, skip link), or the Next dev tools badge
          if (!box.width || !box.height || style.visibility === 'hidden') return []
          if (el.closest('[aria-hidden="true"], .sr-only, .skip-link, nextjs-portal, #next-logo')) return []
          if (el.matches('input[type="checkbox"], input[type="radio"]')) {
            const label = el.closest('label')?.getBoundingClientRect()
            return label && label.height >= 44 ? [] : [`${el.outerHTML.slice(0, 80)} (${label?.height ?? 0}px label)`]
          }
          return box.width < 44 || box.height < 44 ? [`${el.outerHTML.slice(0, 80)} ${Math.round(box.width)}×${Math.round(box.height)}`] : []
        }),
      )
    expect(small).toEqual([])
  })
}

test('the skip link is the first stop and lands on the content, with a gold focus ring', async ({ page }) => {
  await open(page, '/about')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  const ring = await skip.evaluate((el) => {
    const style = getComputedStyle(el)
    return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor }
  })
  expect(ring).toEqual({ width: '2px', offset: '3px', color: 'rgb(212, 168, 92)' })
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test('scroll reveals appear once on screen, and the header narrows after 80 px', async ({ page }) => {
  await open(page, '/')
  const header = page.locator('#site-header')
  await expect(header).not.toHaveAttribute('data-compact', /.*/)
  const reveals = page.locator('[data-reveal]')
  expect(await reveals.count()).toBeGreaterThan(0)
  // Scroll in steps so each section crosses the viewport
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 400) {
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(60)
  }
  await expect(header).toHaveAttribute('data-compact', /.*/)
  await page.waitForTimeout(1200)
  const hidden = await reveals.evaluateAll((elements) => elements.filter((el) => getComputedStyle(el).opacity !== '1').length)
  expect(hidden).toBe(0)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('shows every section at once and plays no video', async ({ page }) => {
    await open(page, '/')
    const hidden = await page
      .locator('[data-reveal], [data-draw-line]')
      .evaluateAll((elements) => elements.filter((el) => getComputedStyle(el).opacity !== '1').length)
    expect(hidden).toBe(0)
    const playing = await page.locator('video').evaluateAll((videos) => videos.filter((v) => !(v as HTMLVideoElement).paused).length)
    expect(playing).toBe(0)
  })
})

test('glass turns solid when reduced transparency is on', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] })
  // The Apply form card is still glass in the clean layout
  await open(page, '/apply')
  await expect(page.locator('.glass').first()).toBeAttached()
  const filters = await page.locator('.glass').evaluateAll((elements) => [
    ...new Set(elements.map((el) => getComputedStyle(el).backdropFilter)),
  ])
  expect(filters).toEqual(['none'])
})

test('pages send the security headers (spec s9)', async ({ request }) => {
  const response = await request.get(`${BASE}/about`)
  const headers = response.headers()
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['strict-transport-security']).toContain('max-age=')
  expect(headers['x-frame-options']).toBe('DENY')
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(headers['permissions-policy']).toContain('camera=()')
  expect(headers['x-powered-by']).toBeUndefined()
})

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' })

  for (const path of ['/', '/about', '/membership', '/events', '/events/sample-signature-evening-november-2026', '/stories', '/apply', '/contact', '/faq']) {
    test(`${path} follows the system dark setting with no serious accessibility issues`, async ({ page }) => {
      await open(page, path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await page.waitForTimeout(500)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }

  test('the switch changes the theme and remembers the choice', async ({ page }) => {
    await open(page, '/')
    const toggle = page.getByRole('button', { name: 'Dark mode' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })
})

