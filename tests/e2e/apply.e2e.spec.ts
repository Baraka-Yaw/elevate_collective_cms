import { expect, test, type Page } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { BASE } from '../helpers/base'

const email = `apply.test+${Date.now()}@example.com`
const LONG = 'I want to meet people who are building things in Accra and learn from them over time.'

async function fillStepOne(page: Page) {
  await page.getByLabel('First name').fill('Ama')
  await page.getByLabel('Last name').fill('[TEST] Mensah')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Phone (WhatsApp)').fill('+233 20 123 4567')
  await page.getByLabel('City').fill('Accra')
  await page.getByLabel('Age range').selectOption('25–34')
}

async function fillStepTwo(page: Page) {
  await page.getByLabel('Occupation / role').fill('Product designer')
  await page.getByLabel('Industry').selectOption({ index: 1 })
  await page.getByLabel('How did you hear about Elevate?').selectOption('instagram')
}

async function fillStepThree(page: Page) {
  await page.getByLabel('What do you hope to gain from Elevate?').fill(LONG)
  await page.getByLabel('What can you contribute to the community?').fill(LONG)
  await page.getByLabel('Conversations').check()
  await page.getByLabel(/Code of Conduct/).check()
  await page.getByLabel(/Privacy Policy/).check()
}

const continueButton = (page: Page) => page.getByRole('button', { name: 'Continue' })
const submitButton = (page: Page) => page.getByRole('button', { name: 'Submit application' })

test.describe.configure({ mode: 'serial' })

test.describe('Membership application', () => {
  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'applications', where: { lastName: { equals: '[TEST] Mensah' } }, context: { disableEmails: true } })
  })

  test('answers can never leak into the address bar before the page is ready', async ({ request }) => {
    // The HTML as the server sends it, before any script runs
    const html = await (await request.get(`${BASE}/apply`)).text()
    expect(html).toMatch(/<form[^>]*method="post"/)
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*disabled/)
  })

  test('validates each step, focuses the first problem and lists errors', async ({ page }) => {
    await page.goto(`${BASE}/apply`)
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await continueButton(page).click()
    // The validator loads after the page; in dev its first load also compiles it, so allow time
    await expect(page.locator('form [role=alert]')).toContainText('answers to check', { timeout: 15_000 })
    await expect(page.getByLabel('First name')).toBeFocused()
    await expect(page.getByLabel('First name')).toHaveAttribute('aria-invalid', 'true')
  })

  test('keeps the draft through a refresh, then submits and thanks the applicant', async ({ page }) => {
    // Three steps, a refresh and a submission: slow while the whole suite runs in parallel
    test.setTimeout(90_000)
    await page.goto(`${BASE}/apply`)
    await page.evaluate(() => localStorage.clear())
    await page.reload()

    await fillStepOne(page)
    await continueButton(page).click()
    await expect(page.getByText('Step 2 of 3')).toBeVisible()
    await page.getByLabel('Occupation / role').fill('Product designer')

    // A refresh mid-way loses nothing
    await page.reload()
    await expect(page.getByText('Step 2 of 3')).toBeVisible()
    await expect(page.getByLabel('Occupation / role')).toHaveValue('Product designer')

    await fillStepTwo(page)
    await continueButton(page).click()
    await expect(page.getByText('Step 3 of 3')).toBeVisible()
    await fillStepThree(page)

    // Cloudflare's test site key passes automatically once the widget loads
    await page.waitForTimeout(2500)
    await submitButton(page).click()

    await page.waitForURL(/\/apply\/thank-you\?name=Ama/, { timeout: 45_000 })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thank you, Ama.')
    await expect(page.getByText(email)).toBeVisible()

    const draft = await page.evaluate(() => localStorage.getItem('elevate:apply-draft'))
    expect(draft).toBeNull()

    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'applications', where: { email: { equals: email } } })
    expect(docs).toHaveLength(1)
    expect(docs[0].status).toBe('new')
    expect(docs[0].statusHistory?.[0]?.status).toBe('new')
  })

  test('refuses a second open application from the same email', async ({ page }) => {
    await page.goto(`${BASE}/apply`)
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await fillStepOne(page)
    await continueButton(page).click()
    await fillStepTwo(page)
    await continueButton(page).click()
    await fillStepThree(page)
    await page.waitForTimeout(2500)
    await submitButton(page).click()
    await expect(page.locator('form [role=alert]')).toContainText('We already have an application from this email')
  })
})
