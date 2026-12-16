import { expect, test } from '@playwright/test'
import { BASE } from '../helpers/base'

test.describe('Shared components (style guide)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/styleguide`, { waitUntil: 'networkidle' })
  })

  test('multi-step form moves forward and back, focusing each step heading', async ({ page }) => {
    const form = page.locator('#forms form')
    await expect(form.getByText('Step 1 of 3')).toBeVisible()
    await form.getByRole('button', { name: 'Continue' }).click()
    await expect(form.getByText('Step 2 of 3')).toBeVisible()
    await expect(form.getByRole('heading', { name: 'Your world' })).toBeFocused()
    await form.getByRole('button', { name: 'Back' }).click()
    await expect(form.getByRole('heading', { name: 'About you' })).toBeFocused()
  })

  test('gallery lightbox opens, steps with arrow keys and closes with Escape', async ({ page }) => {
    const first = page.getByRole('button', { name: /^Open photo 1 of/ })
    await first.click()
    const viewer = page.getByRole('dialog', { name: 'Photo viewer' })
    await expect(viewer).toBeVisible()
    await expect(viewer.getByText(/^1 of/)).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(viewer.getByText(/^2 of/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(viewer).toBeHidden()
  })

  test('only one FAQ answer is open at a time', async ({ page }) => {
    await page.getByText('[SAMPLE] Question 1?').click()
    await page.getByText('[SAMPLE] Question 2?').click()
    await expect(page.locator('details[open]')).toHaveCount(1)
  })

  test('error toast appears in a live region', async ({ page }) => {
    await page.getByRole('button', { name: 'Show error toast' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Your answers are saved' })).toBeVisible()
  })
})
