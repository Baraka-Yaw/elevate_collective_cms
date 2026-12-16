import { expect, test } from '@playwright/test'
import { BASE } from '../helpers/base'


test.describe('Stories', () => {
  test('filters by category through the URL', async ({ page }) => {
    await page.goto(`${BASE}/stories`)
    await page.getByRole('link', { name: 'Insights', exact: true }).click()
    await expect(page).toHaveURL(/category=insights/)
    await expect(page.getByRole('link', { name: 'Insights', exact: true })).toHaveAttribute('aria-current', 'true')
  })

  test('a story renders its body blocks and copies its link', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`${BASE}/stories`)
    await page.locator('article a').first().click()
    await page.waitForURL(/\/stories\/.+/)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.prose blockquote')).toHaveCount(1)
    await page.getByRole('button', { name: 'Copy link' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Link copied.' })).toBeVisible()
    // Success toasts are green (--color-success)
    await expect(page.locator('.toast[data-tone="success"]')).toHaveCSS('background-color', 'rgb(31, 111, 67)')
  })
})
