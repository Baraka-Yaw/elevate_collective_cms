import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'
import { BASE } from '../helpers/base'

test.describe('Admin Panel', () => {
  let page: Page

  test.beforeAll(async ({ browser }, _testInfo) => {
    await seedTestUser()

    const context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto(`${BASE}/admin`)
    await expect(page).toHaveURL(`${BASE}/admin`)
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    // The admin can be slow to render in dev while other tests run
    await expect(dashboardArtifact).toBeVisible({ timeout: 15_000 })
  })

  test('can navigate to list view', async () => {
    await page.goto(`${BASE}/admin/collections/users`)
    await expect(page).toHaveURL(/\/admin\/collections\/users(\?.*)?$/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto(`${BASE}/admin/collections/users/create`)
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })
})
