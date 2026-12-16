import { afterEach, describe, expect, it, vi } from 'vitest'

import { socialPlatform, track } from '@/lib/analytics'
import { subscribe } from '@/lib/newsletter'
import { ogImageUrl, pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('meta descriptions (spec s12)', () => {
  it.each(Object.entries(DESCRIPTIONS))('%s is 150–160 characters', (_key, text) => {
    expect(text.length).toBeGreaterThanOrEqual(150)
    expect(text.length).toBeLessThanOrEqual(160)
  })
})

describe('pageMetadata', () => {
  it('uses the defaults, a canonical URL and the generated share image', () => {
    const metadata = pageMetadata({ title: 'About', description: DESCRIPTIONS.about, path: '/about' })
    expect(metadata.title).toBe('About')
    expect(metadata.alternates?.canonical).toBe('/about')
    expect(JSON.stringify(metadata.openGraph)).toContain(ogImageUrl('About').replace(/&/g, '\\u0026'))
  })

  it('lets the CMS SEO tab override title, description and image', () => {
    const metadata = pageMetadata({
      title: 'About',
      description: DESCRIPTIONS.about,
      path: '/about',
      seo: { title: 'Our story', description: 'Custom', image: { id: 1, alt: 'x', url: '/api/media/file/share.jpg', updatedAt: '', createdAt: '' } },
    })
    expect(metadata.title).toBe('Our story')
    expect(metadata.description).toBe('Custom')
    expect(JSON.stringify(metadata.openGraph)).toContain('/api/media/file/share.jpg')
  })
})

describe('analytics (spec s11)', () => {
  it('sends events to Plausible with their properties', () => {
    const plausible = vi.fn()
    window.plausible = plausible
    track('apply_click', { location: 'hero' })
    expect(plausible).toHaveBeenCalledWith('apply_click', { props: { location: 'hero' } })
  })

  it('recognises social platforms', () => {
    expect(socialPlatform('https://www.instagram.com/elevate_collective26')).toBe('instagram')
    expect(socialPlatform('https://wa.me/?text=hi')).toBe('whatsapp')
    expect(socialPlatform('https://example.com')).toBeNull()
  })
})

describe('Brevo newsletter (spec s11)', () => {
  it('reports when it is not configured', async () => {
    vi.stubEnv('NEWSLETTER_API_KEY', '')
    expect(await subscribe('a@example.com', 'footer')).toEqual({ ok: false, reason: 'not-configured' })
  })

  it('requests double opt-in, tagged with the source, and accepts existing subscribers', async () => {
    vi.stubEnv('NEWSLETTER_API_KEY', 'key')
    vi.stubEnv('NEWSLETTER_LIST_ID', '7')
    vi.stubEnv('NEWSLETTER_DOI_TEMPLATE_ID', '3')
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 204 }))
    expect(await subscribe('a@example.com', 'application')).toEqual({ ok: true })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.brevo.com/v3/contacts/doubleOptinConfirmation')
    expect(JSON.parse(String(init?.body))).toMatchObject({
      email: 'a@example.com',
      includeListIds: [7],
      templateId: 3,
      attributes: { SOURCE: 'application' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ code: 'duplicate_parameter' }), { status: 400 }),
    )
    expect(await subscribe('a@example.com', 'footer')).toEqual({ ok: true })
  })
})
