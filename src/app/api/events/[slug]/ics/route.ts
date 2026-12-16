import { buildIcs } from '@/lib/calendar'
import { getEventBySlug } from '@/lib/events'

/** GET /api/events/[slug]/ics — a valid VEVENT for "Add to calendar" (spec s11). */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await getEventBySlug(slug)
  if (!result) return new Response('Event not found', { status: 404 })

  const { event } = result
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const host = site ? new URL(site).hostname : 'elevatecollective'
  const ics = buildIcs({
    uid: `${event.slug}@${host}`,
    title: event.title,
    description: event.excerpt,
    location: [event.venueName, event.address, event.city].filter(Boolean).join(', '),
    url: `${site}/events/${event.slug}`,
    start: event.startDateTime,
    end: event.endDateTime,
  })

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.slug}.ics"`,
      'Cache-Control': 'public, max-age=300',
    },
  })
}
