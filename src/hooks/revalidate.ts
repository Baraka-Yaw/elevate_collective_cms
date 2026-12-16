import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/** Cache tags shared by the CMS hooks and the data loaders in src/lib/ */
export const TAGS = {
  site: 'site',
  events: 'events',
  stories: 'stories',
  people: 'people',
  testimonials: 'testimonials',
  faqs: 'faqs',
  global: (slug: string) => `global:${slug}`,
  doc: (collection: string, slug: string) => `${collection}:${slug}`,
} as const

/** Every page-global slug: a replaced photo can appear on any of them */
const PAGE_GLOBALS = ['homePage', 'aboutPage', 'membershipPage', 'experiencesPage', 'communityPage', 'eventsPage', 'storiesPage', 'siteSettings', 'navigation']

/**
 * Expires tagged data so a save shows on the very next page load, without a
 * rebuild (spec s9, s15: "live within 60 seconds"). { expire: 0 } means no stale
 * copy is served first. Outside a Next.js server (seed script, Playwright helpers)
 * there is no cache to clear, so it quietly does nothing.
 */
export async function revalidate(...tags: string[]) {
  try {
    // Loaded lazily: plain Node can't import next/cache
    const { revalidateTag } = await import('next/cache')
    for (const tag of tags) revalidateTag(tag, { expire: 0 })
  } catch {
    // Not running inside Next.js
  }
}

/** Everything that can show a photo, for when a Media file changes */
export const ALL_CONTENT_TAGS = [
  TAGS.site,
  TAGS.events,
  TAGS.stories,
  TAGS.people,
  TAGS.testimonials,
  TAGS.faqs,
  ...PAGE_GLOBALS.map((slug) => TAGS.global(slug)),
]

export const revalidateMedia: CollectionAfterChangeHook = async ({ doc, context }) => {
  if (!context.disableRevalidate) await revalidate(...ALL_CONTENT_TAGS)
  return doc
}

export const revalidateMediaDelete: CollectionAfterDeleteHook = async ({ doc, context }) => {
  if (!context.disableRevalidate) await revalidate(...ALL_CONTENT_TAGS)
  return doc
}

export const revalidateCollection =
  (tag: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, collection, context }) => {
    if (context.disableRevalidate) return doc
    const slugs = [doc?.slug, previousDoc?.slug].filter(Boolean) as string[]
    await revalidate(tag, ...slugs.map((slug) => TAGS.doc(collection.slug, slug)))
    return doc
  }

export const revalidateCollectionDelete =
  (tag: string): CollectionAfterDeleteHook =>
  async ({ doc, collection, context }) => {
    if (context.disableRevalidate) return doc
    await revalidate(tag, ...(doc?.slug ? [TAGS.doc(collection.slug, doc.slug)] : []))
    return doc
  }

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, global, context }) => {
  if (context.disableRevalidate) return doc
  await revalidate(TAGS.global(global.slug), TAGS.site)
  return doc
}
