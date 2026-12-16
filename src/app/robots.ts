import type { MetadataRoute } from 'next'

import { isIndexable, siteUrl } from '@/lib/seo'

/** robots.txt (spec s12): production is crawlable; staging and local block everything. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/apply/thank-you', '/newsletter/', '/styleguide'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
