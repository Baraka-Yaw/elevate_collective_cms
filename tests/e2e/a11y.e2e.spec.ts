import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { BASE } from '../helpers/base'

// Spec s15: axe DevTools shows 0 serious or critical issues on every template
for (const path of ['/', '/about', '/membership', '/experiences', '/community', '/events', '/events?view=past', '/stories', '/stories/sample-a-conversation-that-led-somewhere', '/apply', '/apply/thank-you?name=Ama', '/contact', '/faq', '/privacy', '/terms', '/code-of-conduct', '/nowhere-at-all', '/styleguide']) {
  test(`${path} has no serious or critical accessibility issues`, async ({ page }) => {
    // Not networkidle: the Turnstile widget keeps a connection open
    await page.goto(`${BASE}${path}`, { waitUntil: 'load' })
    await page.waitForTimeout(500)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  })

  test(`${path} has no horizontal scroll at 375 px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    // Not networkidle: the Turnstile widget keeps a connection open
    await page.goto(`${BASE}${path}`, { waitUntil: 'load' })
    await page.waitForTimeout(500)
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(375)
  })
}
