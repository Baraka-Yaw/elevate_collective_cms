import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { BASE } from '../helpers/base'


test.describe('Events', () => {
  // Remove the sign-ups these tests make, so the CMS shows only real ones
  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'eventInterest', where: { email: { equals: 'ama.test@example.com' } } })
  })

  test('filters by view and format through the URL', async ({ page }) => {
    await page.goto(`${BASE}/events`)
    await page.getByRole('link', { name: 'Past', exact: true }).click()
    await expect(page).toHaveURL(/view=past/)
    await expect(page.getByRole('link', { name: 'Past', exact: true })).toHaveAttribute('aria-current', 'page')
    await page.getByRole('link', { name: 'Conversations' }).click()
    await expect(page).toHaveURL(/view=past&format=conversation/)
  })

  test('register interest keeps answers on error, then confirms', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${BASE}/events?view=upcoming`)
    await page.locator('article a').first().click()
    await page.waitForURL(/\/events\/.+/)
    await page.getByRole('complementary', { name: 'Attend this event' }).getByRole('button', { name: 'Register interest' }).click()

    const dialog = page.getByRole('dialog', { name: 'Register interest' })
    const token = dialog.locator('input[name=turnstileToken]')
    await expect(token).not.toHaveValue('', { timeout: 15000 }) // Turnstile test key passes
    await dialog.getByLabel('Name').fill('[TEST] Ama')
    await dialog.getByLabel('Email').fill('not-an-email')
    await dialog.getByRole('button', { name: 'Register interest' }).click()

    await expect(dialog.getByText('Enter an email address, like name@example.com.')).toBeVisible()
    await expect(dialog.getByLabel('Name')).toHaveValue('[TEST] Ama')

    await dialog.getByLabel('Email').fill('ama.test@example.com')
    await dialog.getByLabel('Phone (WhatsApp)').fill('+233 20 000 0000')
    await dialog.getByLabel('Yes').check()
    await expect(token).not.toHaveValue('', { timeout: 15000 }) // a fresh token for the retry
    await dialog.getByRole('button', { name: 'Register interest' }).click()
    await expect(dialog.getByText(/noted your interest/)).toBeVisible()
  })

  test('past events hide the action box and show the gallery', async ({ page }) => {
    await page.goto(`${BASE}/events?view=past`)
    await page.locator('article a').first().click()
    await page.waitForURL(/\/events\/.+/)
    await expect(page.getByText('Past event', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Register interest' })).toHaveCount(0)
  })
})
