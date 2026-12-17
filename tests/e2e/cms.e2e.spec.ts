import { readFileSync } from 'node:fs'

import { expect, test, type APIRequestContext, type Browser } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { BASE } from '../helpers/base'

const PASSWORD = 'check-Pass-123'
const ROLES = ['admin', 'editor', 'reviewer'] as const
const emailFor = (role: string) => `cms-e2e-${role}@test.local`

/**
 * Puts a page's real settings back after a test changed them. Retries, so a dev
 * server restart mid-test can't leave the editor's content altered.
 */
async function restoreGlobal(request: APIRequestContext, token: string | undefined, slug: string, data: object) {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const response = await request.post(`${BASE}/api/globals/${slug}`, {
        headers: { Authorization: `JWT ${token}` },
        data,
      })
      if (response.ok()) return
    } catch {
      // the server may be restarting
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
  throw new Error(`Could not restore ${slug}: put its settings back by hand`)
}

// Serial: the tests share users. 60 s: in dev, each admin screen compiles on its first visit
test.describe.configure({ mode: 'serial', timeout: 60_000 })

async function signIn(browser: Browser, role: (typeof ROLES)[number]) {
  const page = await (await browser.newContext()).newPage()
  await page.goto(`${BASE}/admin/login`)
  await page.fill('#field-email', emailFor(role))
  await page.fill('#field-password', PASSWORD)
  await page.click('button[type="submit"]')
  await page.waitForURL(`${BASE}/admin`)
  await expect(page.locator('.elevate-welcome')).toBeVisible()
  return page
}

test.describe('CMS dashboard', () => {
  test.beforeAll(async () => {
    const payload = await getPayload({ config })
    for (const role of ROLES) {
      await payload.delete({ collection: 'users', where: { email: { equals: emailFor(role) } } })
      await payload.create({ collection: 'users', data: { email: emailFor(role), password: PASSWORD, role } })
    }
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'users', where: { email: { like: 'cms-e2e-' } } })
  })

  test('no role sees a "To fix before launch" checklist on the dashboard', async ({ browser }) => {
    for (const role of ROLES) {
      const page = await signIn(browser, role)
      await expect(page.getByRole('heading', { name: 'To fix before launch' }), role).toHaveCount(0)
      await page.context().close()
    }
  })

  test('reviewers get the applications shortcut', async ({ browser }) => {
    const page = await signIn(browser, 'reviewer')
    await expect(page.locator('.elevate-welcome').getByRole('link', { name: /Applications|new application/ })).toBeVisible()
  })

  test('admins see the activity log; editors cannot', async ({ browser }) => {
    const admin = await signIn(browser, 'admin')
    // Signing in is itself an entry, shown first in the dashboard's recent activity
    const recent = admin.locator('.elevate-activity')
    await expect(recent.getByRole('heading', { name: 'Recent activity' })).toBeVisible()
    await expect(recent.locator('li').first()).toContainText('Signed in')
    await expect(recent.locator('li').first()).toContainText(emailFor('admin'))
    await admin.goto(`${BASE}/admin/collections/activityLog`)
    await expect(admin.getByRole('heading', { name: 'Activity log' })).toBeVisible()
    await expect(admin.getByRole('button', { name: /Create new/i })).toHaveCount(0)

    const editor = await signIn(browser, 'editor')
    await expect(editor.locator('.elevate-activity')).toHaveCount(0)
    await expect(editor.locator('#nav-activityLog')).toHaveCount(0)
  })

  test('the dashboard opens on the welcome banner', async ({ browser }) => {
    const page = await signIn(browser, 'admin')
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(page.locator('.elevate-welcome')).toBeVisible()
    await page.screenshot({ path: 'test-results/dashboard.png' })
  })

  test('an editor’s save shows on the very next page load (spec s15: live within 60 s)', async ({ browser, request }) => {
    const page = await signIn(browser, 'editor')
    const cookies = await page.context().cookies()
    const token = cookies.find((cookie) => cookie.name === 'payload-token')?.value
    const original = await (await request.get(`${BASE}/api/globals/aboutPage?depth=0`)).json()
    await request.get(`${BASE}/about`) // warm the cache
    try {
      const saved = await request.post(`${BASE}/api/globals/aboutPage`, {
        headers: { Authorization: `JWT ${token}` },
        data: { hero: { ...original.hero, headline: 'Saved just now' } },
      })
      expect(saved.ok()).toBe(true)
      const html = await (await request.get(`${BASE}/about`)).text()
      expect(html).toContain('Saved just now')
    } finally {
      await restoreGlobal(request, token, 'aboutPage', { hero: original.hero })
    }
  })

  test('the Hero choice swaps the Home hero for the banner, and Usual hero brings it back', async ({ browser, request }) => {
    const editor = await signIn(browser, 'editor')
    const token = (await editor.context().cookies()).find((cookie) => cookie.name === 'payload-token')?.value
    const original = await (await request.get(`${BASE}/api/globals/homePage?depth=0`)).json()
    const save = (hero: object) =>
      request.post(`${BASE}/api/globals/homePage`, { headers: { Authorization: `JWT ${token}` }, data: { hero } })
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage()
    try {
      expect((await save({ ...original.hero, heroMode: 'banner' })).ok()).toBe(true)
      await page.goto(BASE)
      await expect(page.locator('.hero-node')).toHaveCount(0)
      await expect(page.locator('section[data-analytics-location="hero"] img').first()).toBeVisible()
      await expect(page.locator('h1')).toHaveCount(1)
      await page.screenshot({ path: 'test-results/promo-banner.png' })

      expect((await save({ ...original.hero, heroMode: 'standard' })).ok()).toBe(true)
      await page.goto(BASE)
      await expect(page.locator('.hero-node').first()).toBeVisible()
    } finally {
      // Always put the editor's real setting back
      await restoreGlobal(request, token, 'homePage', { hero: original.hero })
    }
  })

  test('Promo video plays the video; Promo banner never does', async ({ browser, request }) => {
    const editor = await signIn(browser, 'editor')
    const token = (await editor.context().cookies()).find((cookie) => cookie.name === 'payload-token')?.value
    const auth = { Authorization: `JWT ${token}` }
    const original = await (await request.get(`${BASE}/api/globals/homePage?depth=0`)).json()
    // A 2-second test clip, uploaded as a temporary Media item
    const upload = await request.post(`${BASE}/api/media`, {
      headers: auth,
      multipart: {
        file: { name: 'e2e-test-loop.webm', mimeType: 'video/webm', buffer: readFileSync('tests/fixtures/test-loop.webm') },
        _payload: JSON.stringify({ alt: '[TEST] promo banner video' }),
      },
    })
    expect(upload.ok()).toBe(true)
    const videoId = (await upload.json()).doc.id
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage()
    try {
      const saved = await request.post(`${BASE}/api/globals/homePage`, {
        headers: auth,
        data: { hero: { ...original.hero, heroMode: 'video', video: videoId, promoLink: '/events' } },
      })
      expect(saved.ok()).toBe(true)
      await page.goto(BASE)
      const banner = page.locator('[data-promo-banner]')
      await expect(banner.locator('video source[type="video/webm"]')).toHaveCount(1)
      await expect(banner.getByRole('button', { name: 'Pause background video' })).toBeVisible()
      // Starts muted; the visitor can turn the sound on and off again
      const sound = banner.getByRole('button', { name: 'Turn sound on' })
      await expect(sound).toHaveAttribute('aria-pressed', 'false')
      await sound.click()
      await expect(banner.locator('video')).toHaveJSProperty('muted', false)
      await banner.getByRole('button', { name: 'Turn sound off' }).click()
      await expect(banner.locator('video')).toHaveJSProperty('muted', true)
      // The banner link sits under the pause button, never around it
      await expect(banner.locator('a button')).toHaveCount(0)
      await expect(banner.locator('a[href="/events"]')).toHaveCount(1)

      // A phone autoplays it too
      const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
      await phone.goto(BASE)
      await expect(phone.locator('[data-promo-banner] video')).toHaveCount(1)
      await expect(phone.locator('[data-promo-banner]').getByRole('button', { name: 'Play video' })).toHaveCount(0)

      // Phones in power-saving mode often report reduced motion: it still plays by itself,
      // and can be paused
      const calm = await (await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })).newPage()
      await calm.goto(BASE)
      const calmVideo = calm.locator('[data-promo-banner] video')
      await expect(calmVideo).toHaveCount(1)
      await expect(calmVideo).toHaveJSProperty('paused', false)
      await expect(calm.locator('[data-promo-banner]').getByRole('button', { name: 'Play video' })).toHaveCount(0)
      await calm.locator('[data-promo-banner]').getByRole('button', { name: 'Pause background video' }).click()
      await expect(calmVideo).toHaveJSProperty('paused', true)

      // "Promo banner" shows the image only, even with a video uploaded: never both
      const bannerOnly = await request.post(`${BASE}/api/globals/homePage`, {
        headers: auth,
        data: { hero: { ...original.hero, heroMode: 'banner', video: videoId } },
      })
      expect(bannerOnly.ok()).toBe(true)
      await page.goto(BASE)
      await expect(page.locator('[data-promo-banner]')).toHaveCount(1)
      await expect(page.locator('[data-promo-banner] video')).toHaveCount(0)
    } finally {
      await restoreGlobal(request, token, 'homePage', { hero: original.hero })
      await request.delete(`${BASE}/api/media/${videoId}`, { headers: auth })
    }
  })

  test('the banner layout settings change its width, height and buttons', async ({ browser, request }) => {
    const editor = await signIn(browser, 'editor')
    const token = (await editor.context().cookies()).find((cookie) => cookie.name === 'payload-token')?.value
    const original = await (await request.get(`${BASE}/api/globals/homePage?depth=0`)).json()
    const save = (hero: object) =>
      request.post(`${BASE}/api/globals/homePage`, {
        headers: { Authorization: `JWT ${token}` },
        data: { hero: { ...original.hero, heroMode: 'banner', ...hero } },
      })
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
    const frame = page.locator('[data-promo-banner] img').first()
    try {
      // Edge to edge, two-thirds of the screen tall, no buttons
      expect((await save({ promoWidth: 'full', promoHeight: 'medium', promoShowButtons: false })).ok()).toBe(true)
      await page.goto(BASE)
      await expect(frame).toBeVisible()
      const wide = await frame.boundingBox()
      expect(Math.round(wide?.width ?? 0)).toBeGreaterThanOrEqual(1420)
      expect(Math.round(wide?.height ?? 0)).toBe(630) // 70% of 900
      await expect(page.locator('[data-promo-banner]').getByRole('link', { name: 'Apply to join' })).toHaveCount(0)
      await page.screenshot({ path: 'test-results/banner-full-medium.png' })

      // The default: in a frame, the whole image, with buttons
      expect((await save({ promoWidth: 'framed', promoHeight: 'natural', promoShowButtons: true })).ok()).toBe(true)
      await page.goto(BASE)
      const framed = await frame.boundingBox()
      expect(framed?.width ?? 0).toBeLessThan(1400)
      await expect(page.locator('[data-promo-banner]').getByRole('link', { name: 'Apply to join' })).toBeVisible()
    } finally {
      await restoreGlobal(request, token, 'homePage', { hero: original.hero })
    }
  })

  test('every other page hero has the promo banner switch too', async ({ browser, request }) => {
    const editor = await signIn(browser, 'editor')
    const token = (await editor.context().cookies()).find((cookie) => cookie.name === 'payload-token')?.value
    const page = await (await browser.newContext()).newPage()
    const pages = [
      ['aboutPage', '/about'],
      ['membershipPage', '/membership'],
      ['experiencesPage', '/experiences'],
      ['communityPage', '/community'],
      ['eventsPage', '/events'],
      ['storiesPage', '/stories'],
    ] as const
    for (const [slug, path] of pages) {
      const original = await (await request.get(`${BASE}/api/globals/${slug}?depth=0`)).json()
      const save = (hero: object) =>
        request.post(`${BASE}/api/globals/${slug}`, { headers: { Authorization: `JWT ${token}` }, data: { hero } })
      try {
        expect((await save({ ...original.hero, showPromoBanner: true })).ok(), slug).toBe(true)
        await page.goto(`${BASE}${path}`)
        await expect(page.locator('[data-promo-banner]'), path).toHaveCount(1)
        await expect(page.locator('h1'), path).toHaveCount(1)
        expect((await save({ ...original.hero, showPromoBanner: false })).ok(), slug).toBe(true)
        await page.goto(`${BASE}${path}`)
        await expect(page.locator('[data-promo-banner]'), path).toHaveCount(0)
      } finally {
        // Always put the editor's real setting back
        await restoreGlobal(request, token, slug, { hero: original.hero })
      }
    }
  })

  test('the listing pages are named apart from the event and story lists', async ({ browser }) => {
    const page = await signIn(browser, 'editor')
    await page.setViewportSize({ width: 1600, height: 1000 })
    await page.goto(`${BASE}/admin/globals/eventsPage`)
    await expect(page.getByText('To add or edit events themselves, go to Content › Events.')).toBeVisible()
    await expect(page.locator('#nav-global-eventsPage')).toHaveText('Events page')
    await expect(page.locator('#nav-global-storiesPage')).toHaveText('Stories page')
    await page.screenshot({ path: 'test-results/events-page-admin.png' })
  })

  test('the dashboard can refresh the whole site, and strangers cannot', async ({ browser, request }) => {
    expect((await request.post(`${BASE}/api/revalidate`)).status()).toBe(401)
    const page = await signIn(browser, 'editor')
    await page.getByRole('button', { name: 'Refresh the whole site' }).click()
    await expect(page.getByRole('button', { name: 'Site refreshed ✓' })).toBeVisible()
  })

  test('a successful save shows a green toast', async ({ browser }) => {
    // Saves the temporary test user's own name, so no site content changes
    const page = await signIn(browser, 'admin')
    await page.goto(`${BASE}/admin/account`)
    await page.fill('#field-name', 'Toast Check')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    const toast = page.locator('.payload-toast-item.toast-success')
    await expect(toast).toBeVisible()
    await expect(toast).toHaveCSS('background-color', 'rgb(232, 243, 236)')
  })

  test('the navigation has a Dashboard link above the groups', async ({ browser }) => {
    const page = await signIn(browser, 'editor')
    await page.setViewportSize({ width: 1600, height: 900 })
    await page.goto(`${BASE}/admin/collections/events`)
    const dashboard = page.locator('#nav-dashboard')
    // On a wide screen the sidebar starts open (the test user is new, so nothing is remembered)
    await expect(page.locator('aside.nav--nav-open')).toHaveCount(1, { timeout: 20_000 })
    await expect(dashboard).toHaveText('Dashboard')
    // It comes before the first group
    const [dashboardTop, groupTop] = await Promise.all([
      dashboard.evaluate((el) => el.getBoundingClientRect().top),
      page.locator('.nav-group').first().evaluate((el) => el.getBoundingClientRect().top),
    ])
    expect(dashboardTop).toBeLessThan(groupTop)
    // 16px links with a line icon each; small spaced-capital group headings
    await expect(dashboard).toHaveCSS('font-size', '16px')
    await expect(page.locator('.nav-group__toggle').first()).toHaveCSS('text-transform', 'uppercase')
    const icon = await page.locator('#nav-events').evaluate((el) => getComputedStyle(el, '::before').maskImage || getComputedStyle(el, '::before').webkitMaskImage)
    expect(icon).toContain('data:image/svg+xml')
    // The site's name and role on top, who is signed in at the foot
    await expect(page.locator('.elevate-nav-header')).toContainText('Elevate Collective')
    await expect(page.locator('.elevate-nav-header')).toContainText('Editor')
    await expect(page.locator('.elevate-nav-footer')).toHaveText(emailFor('editor'))
    await page.screenshot({ path: 'test-results/nav-dashboard.png', clip: { x: 0, y: 0, width: 340, height: 1000 } })
    await page.locator('.elevate-nav-footer').scrollIntoViewIfNeeded()
    await page.screenshot({ path: 'test-results/nav-footer.png', clip: { x: 0, y: 500, width: 340, height: 500 } })
    await dashboard.click()
    await page.waitForURL(`${BASE}/admin`)
    await expect(page.locator('.elevate-welcome')).toBeVisible()
    await expect(page.locator('#nav-dashboard')).toHaveAttribute('aria-current', 'page')
  })
})
