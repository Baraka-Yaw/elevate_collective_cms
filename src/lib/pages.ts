import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { TAGS } from '@/hooks/revalidate'

/*
 * Cached loaders for the brand pages (spec s6.2–6.4, 6.7). Each reads its page
 * global plus the collections it shows, as an anonymous visitor: published
 * content only. Publishing in the CMS refreshes them.
 */

// Pages that list upcoming events refresh every 5 minutes so finished events drop off.
export const EVENTS_REFRESH_SECONDS = 300

const upcomingEvents = async (limit: number) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'events',
    overrideAccess: false,
    depth: 1,
    limit,
    sort: 'startDateTime',
    where: { endDateTime: { greater_than: new Date().toISOString() } },
  })
  return docs
}

export const getAboutData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [page, team] = await Promise.all([
      payload.findGlobal({ slug: 'aboutPage', depth: 1, overrideAccess: false }),
      payload.find({
        collection: 'people',
        overrideAccess: false,
        depth: 1,
        limit: 50,
        sort: 'order',
        where: { type: { equals: 'team' } },
      }),
    ])
    return { page, team: team.docs }
  },
  ['about-data'],
  { tags: [TAGS.global('aboutPage'), TAGS.people] },
)

export const getMembershipData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [page, testimonials, faqs] = await Promise.all([
      payload.findGlobal({ slug: 'membershipPage', depth: 1, overrideAccess: false }),
      payload.find({
        collection: 'testimonials',
        overrideAccess: false,
        depth: 1,
        limit: 6,
        where: { showOn: { contains: 'membership' } },
      }),
      // "Accordion of 6–8 questions from the CMS faq collection tagged membership" (s6.3)
      payload.find({
        collection: 'faqs',
        overrideAccess: false,
        depth: 0,
        limit: 8,
        sort: 'order',
        where: { category: { equals: 'membership' } },
      }),
    ])
    return { page, testimonials: testimonials.docs, faqs: faqs.docs }
  },
  ['membership-data'],
  { tags: [TAGS.global('membershipPage'), TAGS.testimonials, TAGS.faqs] },
)

export const getExperiencesData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [page, events] = await Promise.all([
      payload.findGlobal({ slug: 'experiencesPage', depth: 1, overrideAccess: false }),
      upcomingEvents(3),
    ])
    return { page, events }
  },
  ['experiences-data'],
  { tags: [TAGS.global('experiencesPage'), TAGS.events], revalidate: EVENTS_REFRESH_SECONDS },
)

export const getCommunityData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [page, settings] = await Promise.all([
      payload.findGlobal({ slug: 'communityPage', depth: 1, overrideAccess: false }),
      payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: false }),
    ])
    return { page, social: settings.social ?? {} }
  },
  ['community-data'],
  { tags: [TAGS.global('communityPage'), TAGS.global('siteSettings')] },
)
