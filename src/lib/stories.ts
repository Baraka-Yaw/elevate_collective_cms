import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { TAGS } from '@/hooks/revalidate'
import { STORY_CATEGORIES, type StoryCategory } from '@/lib/taxonomy'
import type { Story } from '@/payload-types'

/* Stories data (spec s6.6), read as an anonymous visitor: published stories only. */

export const STORIES_PAGE_SIZE = 12

export function parseCategory(value: string | string[] | undefined): StoryCategory | null {
  return STORY_CATEGORIES.find((category) => category.value === value)?.value ?? null
}

export function storiesHref(category: StoryCategory | null, page = 1) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/stories?${query}` : '/stories'
}

export const getStoriesPage = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'storiesPage', depth: 1, overrideAccess: false })
  },
  ['stories-page'],
  { tags: [TAGS.global('storiesPage')] },
)

/**
 * The listing: one featured story full width (the newest marked Featured, else the
 * newest), then a grid of the rest, 12 per page. The featured story is the same on
 * every page of a filter, so pagination stays consistent.
 */
export const getStoriesListing = unstable_cache(
  async (category: StoryCategory | null, page: number) => {
    const payload = await getPayload({ config })
    const inCategory: Where[] = category ? [{ category: { equals: category } }] : []

    const find = (where: Where[], limit: number) =>
      payload.find({
        collection: 'stories',
        overrideAccess: false,
        depth: 1,
        limit,
        sort: '-publishedAt',
        where: { and: where },
      })

    const featured =
      (await find([...inCategory, { featured: { equals: true } }], 1)).docs[0] ??
      (await find(inCategory, 1)).docs[0] ??
      null

    const grid = await payload.find({
      collection: 'stories',
      overrideAccess: false,
      depth: 1,
      limit: STORIES_PAGE_SIZE,
      page,
      sort: '-publishedAt',
      where: { and: [...inCategory, ...(featured ? [{ id: { not_equals: featured.id } }] : [])] },
    })

    return { featured, grid }
  },
  ['stories-listing'],
  { tags: [TAGS.stories, TAGS.people] },
)

export const getStoryBySlug = unstable_cache(
  async (slug: string) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'stories',
      overrideAccess: false,
      // Depth 2 populates uploads inside rich-text blocks and the author's photo
      depth: 2,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    const story = docs[0] ?? null
    if (!story) return null

    // "More stories": the editor's picks, or the latest 3 from the same category
    const picked = (story.relatedStories ?? []).filter(
      (related): related is Story => typeof related === 'object' && related._status === 'published',
    )
    const related = picked.length
      ? picked
      : (
          await payload.find({
            collection: 'stories',
            overrideAccess: false,
            depth: 1,
            limit: 3,
            sort: '-publishedAt',
            where: { and: [{ category: { equals: story.category } }, { id: { not_equals: story.id } }] },
          })
        ).docs

    return { story, related }
  },
  ['story-by-slug'],
  { tags: [TAGS.stories, TAGS.people] },
)

export async function getStorySlugs(): Promise<string[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'stories',
    overrideAccess: false,
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((doc) => doc.slug).filter((slug): slug is string => Boolean(slug))
}
