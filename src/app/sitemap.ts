import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { siteUrl } from '@/lib/seo'

// Rebuilt hourly; events and stories also change it as they are published
export const revalidate = 3600

const PAGES = ['/', '/about', '/membership', '/experiences', '/events', '/stories', '/community', '/apply', '/contact', '/faq']

/** sitemap.xml from the CMS (spec s12): every public page, event, story and legal page. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl()
  const payload = await getPayload({ config })
  const select = { slug: true, updatedAt: true } as const
  const [events, stories, legal] = await Promise.all([
    payload.find({ collection: 'events', overrideAccess: false, depth: 0, pagination: false, select }),
    payload.find({ collection: 'stories', overrideAccess: false, depth: 0, pagination: false, select }),
    payload.find({ collection: 'legalPages', overrideAccess: false, depth: 0, pagination: false, select }),
  ])

  return [
    ...PAGES.map((path) => ({ url: `${site}${path === '/' ? '' : path}`, changeFrequency: 'weekly' as const, priority: path === '/' ? 1 : 0.8 })),
    ...events.docs.map((doc) => ({ url: `${site}/events/${doc.slug}`, lastModified: doc.updatedAt, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...stories.docs.map((doc) => ({ url: `${site}/stories/${doc.slug}`, lastModified: doc.updatedAt, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...legal.docs.map((doc) => ({ url: `${site}/${doc.slug}`, lastModified: doc.updatedAt, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ]
}
