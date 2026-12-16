import { expect, test } from '@playwright/test'
import { BASE } from '../helpers/base'

test.describe('Site shell', () => {
  test('home renders the header, menu and footer', async ({ page }) => {
    await page.goto(BASE)
    await expect(page).toHaveTitle(/Elevate Collective/)
    // The headline is editable and optional; an empty one leaves a hidden page title
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })

  test('desktop shows the links and no Menu button', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(BASE)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
  })

  test('menu opens, traps the page and closes with Escape', async ({ page }) => {
    // The Menu button is for phones and tablets (below 1024 px)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(BASE)
    const menuButton = page.getByRole('button', { name: 'Menu' })
    await menuButton.click()

    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
    await expect(page.locator('#main')).toHaveAttribute('inert', '')

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(menuButton).toBeFocused()
  })
})
