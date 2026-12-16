import config from '@payload-config'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { LegalSlug } from '@/collections/LegalPages'
import { TAGS } from '@/hooks/revalidate'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

/** A published legal page by slug (spec s6.10), or null until the brand team adds it. */
export const getLegalPage = unstable_cache(
  async (slug: LegalSlug) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'legalPages',
      overrideAccess: false,
      depth: 0,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    return docs[0] ?? null
  },
  ['legal-page'],
  { tags: [TAGS.site] },
)

export async function legalMetadata(slug: LegalSlug): Promise<Metadata> {
  const page = await getLegalPage(slug)
  return pageMetadata({ title: page?.title ?? slug, description: DESCRIPTIONS[slug], path: `/${slug}` })
}
