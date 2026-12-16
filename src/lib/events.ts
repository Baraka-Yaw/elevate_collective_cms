import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { TAGS } from '@/hooks/revalidate'
import { EVENT_FORMATS, type EventFormat } from '@/lib/taxonomy'

/*
 * Events data (spec s6.5). Everything is read as an anonymous visitor: published
 * events only. An event is "upcoming" until its end time, then moves to Past on
 * its own (spec s15) — these queries refresh every 5 minutes for that.
 */

export const PAST_PAGE_SIZE = 12
const REFRESH_SECONDS = 300

export type EventsView = 'upcoming' | 'past'

/** The chips shown on the listing (spec s6.5): All, Conversations, Collaborations, Signature Events */
export const FORMAT_FILTERS: { label: string; value: EventFormat | null }[] = [
  { label: 'All', value: null },
  { label: 'Conversations', value: 'conversation' },
  { label: 'Collaborations', value: 'collaboration' },
  { label: 'Signature Events', value: 'signature-event' },
]

export function parseFormat(value: string | string[] | undefined): EventFormat | null {
  return EVENT_FORMATS.find((format) => format.value === value)?.value ?? null
}

export const getEventsPage = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'eventsPage', depth: 1, overrideAccess: false })
  },
  ['events-page'],
  { tags: [TAGS.global('eventsPage')] },
)

export const getEventsListing = unstable_cache(
  async (view: EventsView, format: EventFormat | null, page: number) => {
    const payload = await getPayload({ config })
    const now = new Date().toISOString()
    const conditions: Where[] = [
      view === 'upcoming' ? { endDateTime: { greater_than: now } } : { endDateTime: { less_than_equal: now } },
    ]
    if (format) conditions.push({ format: { equals: format } })

    return payload.find({
      collection: 'events',
      overrideAccess: false,
      depth: 1,
      where: { and: conditions },
      // Upcoming: nearest first, all of them. Past: newest first, 12 per page.
      sort: view === 'upcoming' ? 'startDateTime' : '-startDateTime',
      ...(view === 'upcoming' ? { pagination: false } : { limit: PAST_PAGE_SIZE, page }),
    })
  },
  ['events-listing'],
  { tags: [TAGS.events], revalidate: REFRESH_SECONDS },
)

export const getEventBySlug = unstable_cache(
  async (slug: string) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'events',
      overrideAccess: false,
      depth: 2,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    const event = docs[0] ?? null
    if (!event) return null

    // "More events": the next 3 upcoming, not this one
    const more = await payload.find({
      collection: 'events',
      overrideAccess: false,
      depth: 1,
      limit: 3,
      sort: 'startDateTime',
      where: {
        and: [{ endDateTime: { greater_than: new Date().toISOString() } }, { id: { not_equals: event.id } }],
      },
    })
    return { event, more: more.docs }
  },
  ['event-by-slug'],
  { tags: [TAGS.events, TAGS.people], revalidate: REFRESH_SECONDS },
)

/** Slugs to pre-render at build time; others render on first request. */
export async function getEventSlugs(): Promise<string[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'events',
    overrideAccess: false,
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((doc) => doc.slug).filter((slug): slug is string => Boolean(slug))
}

export function isUpcoming(event: { endDateTime: string }, now = new Date()) {
  return new Date(event.endDateTime) > now
}
