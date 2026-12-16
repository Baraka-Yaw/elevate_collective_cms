import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { TAGS } from '@/hooks/revalidate'
import type { Story } from '@/payload-types'

// Upcoming events end on their own schedule, so the page also refreshes every 5 minutes.
export const HOME_REFRESH_SECONDS = 300

/**
 * Everything the Home page reads (spec s6.1), as an anonymous visitor would see
 * it: published content only. Cached, and refreshed when editors publish.
 */
export const getHomeData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const now = new Date().toISOString()
    const [home, community, settings, events, stories, testimonials] = await Promise.all([
      payload.findGlobal({ slug: 'homePage', depth: 1, overrideAccess: false }),
      payload.findGlobal({ slug: 'communityPage', depth: 0, overrideAccess: false }),
      payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: false }),
      // "Pulls the next 3 published events": still upcoming until they end
      payload.find({
        collection: 'events',
        overrideAccess: false,
        depth: 1,
        limit: 3,
        sort: 'startDateTime',
        where: { endDateTime: { greater_than: now } },
      }),
      payload.find({ collection: 'stories', overrideAccess: false, depth: 1, limit: 6, sort: '-publishedAt' }),
      payload.find({
        collection: 'testimonials',
        overrideAccess: false,
        depth: 1,
        limit: 6,
        where: { showOn: { contains: 'home' } },
      }),
    ])

    return {
      home,
      channels: community.channels?.items ?? [],
      social: settings.social ?? {},
      events: events.docs,
      stories: pickStoryMosaic(stories.docs),
      testimonials: testimonials.docs,
    }
  },
  ['home-data'],
  {
    tags: [
      TAGS.global('homePage'),
      TAGS.global('communityPage'),
      TAGS.global('siteSettings'),
      TAGS.events,
      TAGS.stories,
      TAGS.testimonials,
      TAGS.people,
    ],
    revalidate: HOME_REFRESH_SECONDS,
  },
)

/** The latest 3 stories, with the newest featured one taking the large slot (spec s6.1 block 7). */
export function pickStoryMosaic(latest: Story[]): { feature: Story | null; others: Story[] } {
  const feature = latest.find((story) => story.featured) ?? latest[0] ?? null
  const others = latest.filter((story) => story !== feature).slice(0, 2)
  return { feature, others }
}
