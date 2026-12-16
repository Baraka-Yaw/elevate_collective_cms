import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { BASE } from '../helpers/base'

const email = `contact.test+${Date.now()}@example.com`

test.describe('Contact', () => {
  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'contactMessages', where: { email: { equals: email } } })
  })

  test('shows errors without losing answers, then confirms inline and saves the message', async ({ page }) => {
    await page.goto(`${BASE}/contact`)
    await page.getByLabel('Name').fill('[TEST] Efua')
    const token = page.locator('form input[name=turnstileToken]')
    await expect(token).not.toHaveValue('', { timeout: 15000 }) // Turnstile test key passes
    await page.getByRole('button', { name: 'Send message' }).click()

    await expect(page.locator('form [role=alert]')).toContainText('Please check the highlighted fields')
    await expect(page.getByLabel('Name')).toHaveValue('[TEST] Efua')

    await page.getByLabel('Email', { exact: true }).fill(email)
    await page.getByLabel('What is it about?').selectOption('press')
    await page.getByLabel('Message', { exact: true }).fill('We would like to feature Elevate in a piece about community in Accra.')
    await page.getByLabel(/Privacy Policy/).check()
    await expect(token).not.toHaveValue('', { timeout: 15000 }) // a fresh token for the retry
    await page.getByRole('button', { name: 'Send message' }).click()

    await expect(page.getByText('Your message is with us')).toBeVisible()
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'contactMessages', where: { email: { equals: email } } })
    expect(docs).toHaveLength(1)
    expect(docs[0].enquiryType).toBe('press')
  })
})

test('unknown addresses show the branded 404', async ({ page }) => {
  const response = await page.goto(`${BASE}/nowhere-at-all`)
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This path doesn’t lead anywhere — yet.')
  await expect(page.getByRole('link', { name: 'Apply to join' })).toBeVisible()
})
