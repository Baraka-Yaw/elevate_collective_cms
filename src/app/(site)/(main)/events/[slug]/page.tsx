import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { CalendarPlusIcon, MapPinIcon } from '@phosphor-icons/react/dist/ssr'

import { ApplyBand } from '@/components/content/ApplyBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { EventRow } from '@/components/content/EventRow'
import { RichText } from '@/components/content/RichText'
import { SectionHeading } from '@/components/content/SectionHeading'
import { EventActionBox } from '@/components/events/EventActionBox'
import { AmbientField } from '@/components/glass/AmbientField'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Gallery } from '@/components/media/Gallery'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { googleCalendarUrl } from '@/lib/calendar'
import { getEventBySlug, getEventSlugs, isUpcoming } from '@/lib/events'
import { SITE_TIMEZONE, formatEventDate } from '@/lib/format'
import { asMedia } from '@/lib/media'
import { findRedirect } from '@/lib/redirects'
import { SITE_NAME, pageMetadata, siteUrl } from '@/lib/seo'
import { EVENT_FORMATS, labelFor } from '@/lib/taxonomy'
import type { Media, Person } from '@/payload-types'

type Params = Promise<{ slug: string }>

// Upcoming → past happens on time; a literal for Next.js (matches lib/events.ts)
export const revalidate = 300

export async function generateStaticParams() {
  return (await getEventSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const result = await getEventBySlug(slug)
  if (!result) return {}
  const { event } = result
  return pageMetadata({
    title: event.title,
    description: event.excerpt,
    path: `/events/${event.slug}`,
    seo: event.seo,
    image: event.coverImage,
    eyebrow: 'Event',
  })
}

function timeRange(start: string, end: string) {
  const time = (iso: string) =>
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: SITE_TIMEZONE })
      .format(new Date(iso))
      .toLowerCase()
  return `${time(start)} – ${time(end)}`
}

/** Event detail ( /events/[slug] ) — spec s6.5. */
export default async function EventPage({ params }: { params: Params }) {
  const { slug } = await params
  const result = await getEventBySlug(slug)
  if (!result) {
    // A changed slug keeps its old URL working (spec s5)
    const moved = await findRedirect(`/events/${slug}`)
    if (moved) (moved.permanent ? permanentRedirect : redirect)(moved.to)
    notFound()
  }

  const { event, more } = result
  const upcoming = isUpcoming(event)
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const when = formatEventDate(event.startDateTime)
  const where = [event.venueName, event.city].join(', ')
  const format = labelFor(EVENT_FORMATS, event.format)
  const speakers = (event.speakers ?? []).filter((speaker): speaker is Person => typeof speaker === 'object')
  const gallery = (event.gallery ?? []).map((item) => asMedia(item.image)).filter((image): image is Media => image !== null)
  const directions =
    event.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.venueName, event.address, event.city].filter(Boolean).join(', '))}`
  const calendarEvent = {
    uid: `${event.slug}`,
    title: event.title,
    description: event.excerpt,
    location: [event.venueName, event.address, event.city].filter(Boolean).join(', '),
    url: `${site}/events/${event.slug}`,
    start: event.startDateTime,
    end: event.endDateTime,
  }

  const cover = asMedia(event.coverImage)
  const eventData = {
    '@type': 'Event',
    name: event.title,
    description: event.excerpt,
    startDate: event.startDateTime,
    endDate: event.endDateTime,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: `${siteUrl()}/events/${event.slug}`,
    ...(cover?.url ? { image: [cover.url.startsWith('http') ? cover.url : `${siteUrl()}${cover.url}`] } : {}),
    location: {
      '@type': 'Place',
      name: event.venueName,
      address: {
        '@type': 'PostalAddress',
        ...(event.address ? { streetAddress: event.address } : {}),
        addressLocality: event.city,
        addressCountry: 'GH',
      },
    },
    organizer: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
    ...(speakers.length ? { performer: speakers.map((person) => ({ '@type': 'Person', name: person.name })) } : {}),
  }

  return (
    <>
      <JsonLd data={eventData} />
      {/* 1 · Event hero (clean layout): breadcrumbs, title and details as pills, then the 16:9 cover in a frame */}
      <section data-header-tone="light" className="relative isolate overflow-hidden pt-[calc(var(--header-h)+48px)] lg:pt-[calc(var(--header-h)+64px)]">
        <AmbientField tone="paper" />
        <Container>
          <Breadcrumbs items={[{ label: 'Events', href: '/events' }, { label: event.title, href: `/events/${event.slug}` }]} />
          <h1 className="mt-24 max-w-manifesto text-display-l text-espresso">{event.title}</h1>
          <ul className="mt-24 flex flex-wrap gap-8 text-small text-espresso">
            {[
              <time key="date" dateTime={event.startDateTime}>
                {when.split(',')[0]}
              </time>,
              timeRange(event.startDateTime, event.endDateTime),
              where,
              format,
              ...(!upcoming ? ['Past event'] : []),
            ].map((item, index) => (
              <li key={index} className="glass glass-clear rounded-pill px-12 py-8">
                {item}
              </li>
            ))}
          </ul>
          <div className="relative mt-48 aspect-[4/3] overflow-hidden rounded-glass bg-canvas-deep shadow-[0_0_0_1px_rgb(46_26_32/0.06),0_32px_64px_-32px_rgb(46_26_32/0.35)] md:aspect-[16/9]">
            <ResponsiveImage image={event.coverImage} sizes="full" priority alt="" className="absolute inset-0" />
          </div>
        </Container>
      </section>

      <Section tone="paper" className={upcoming ? 'pb-160 lg:pb-(--section-y)' : undefined}>
        <Container className="grid gap-64 lg:grid-cols-12 lg:gap-24">
          <div className="flex flex-col gap-96 lg:col-span-7">
            {/* 3 · About this event */}
            <Reveal>
              <h2 className="text-h2 text-espresso">About this event</h2>
              <p className="mt-24 max-w-reading text-body-l">{event.excerpt}</p>
              <RichText data={event.body as SerializedEditorState | null} className="mt-24 max-w-reading" />
            </Reveal>

            {/* 4 · Speakers and hosts */}
            {speakers.length > 0 && (
              <Reveal>
                <h2 className="text-h2 text-espresso">Speakers and hosts</h2>
                <ul className="mt-32 grid gap-24 md:grid-cols-2">
                  {speakers.map((person) => (
                    <li key={person.id} className="flex items-center gap-16">
                      <ResponsiveImage image={person.photo} sizes="thumb" ratio="4/5" alt="" className="w-96 shrink-0 rounded-card" />
                      <div>
                        <h3 className="text-h3 text-espresso">{person.name}</h3>
                        {person.role && <p className="mt-4 text-small">{person.role}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {/* 5 · Agenda */}
            {event.agenda && event.agenda.length > 0 && (
              <Reveal>
                <h2 className="text-h2 text-espresso">Agenda</h2>
                <ol className="mt-32">
                  {event.agenda.map((row) => (
                    <li key={row.id ?? row.time} className="grid grid-cols-[96px_1fr] gap-24 border-t border-mauve/40 py-16 last:border-b">
                      <span className="text-body text-mulberry tabular-nums">{row.time}</span>
                      <span className="text-body">{row.item}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {/* 6 · Location: a directions link, no embedded map (for speed) */}
            <Reveal>
              <h2 className="text-h2 text-espresso">Location</h2>
              <address className="mt-24 text-body-l not-italic">
                {event.venueName}
                {event.address && (
                  <>
                    <br />
                    {event.address}
                  </>
                )}
                <br />
                {event.city}
              </address>
              <Button href={directions} variant="link" tone="light" arrow={false} className="mt-16">
                <span className="inline-flex items-center gap-8">
                  <MapPinIcon aria-hidden size={18} weight="light" />
                  Get directions
                </span>
              </Button>
            </Reveal>

            {/* 8 · Add to calendar */}
            {upcoming && (
              <Reveal>
                <h2 className="text-h2 text-espresso">Add to calendar</h2>
                <div className="mt-24 flex flex-wrap gap-x-32 gap-y-8">
                  <a
                    href={`/api/events/${event.slug}/ics`}
                    download
                    className="inline-flex min-h-(--tap-min) items-center gap-8 text-button text-plum hover:text-mulberry"
                  >
                    <CalendarPlusIcon aria-hidden size={18} weight="light" />
                    Download .ics (Apple, Outlook)
                  </a>
                  <a
                    href={googleCalendarUrl(calendarEvent)}
                    className="inline-flex min-h-(--tap-min) items-center gap-8 text-button text-plum hover:text-mulberry"
                  >
                    <CalendarPlusIcon aria-hidden size={18} weight="light" />
                    Google Calendar
                  </a>
                </div>
              </Reveal>
            )}
          </div>

          {/* 2 · Action box: sticky card on desktop, bottom bar on mobile. Hidden for past events. */}
          {upcoming && (
            <div className="lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-(--header-clearance)">
                <EventActionBox
                  eventId={event.id}
                  eventSlug={event.slug ?? ''}
                  title={event.title}
                  when={when}
                  where={where}
                  rsvpMode={event.rsvpMode}
                  externalRsvpUrl={event.externalRsvpUrl}
                  membersOnly={event.membersOnly}
                  turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
                />
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* 7 · Gallery: past events only */}
      {!upcoming && gallery.length > 0 && (
        <Section tone="beige" spacing="compact">
          <Container>
            <SectionHeading title="Gallery" />
            <div className="mt-48">
              <Gallery images={gallery} label={`Photos from ${event.title}`} />
            </div>
          </Container>
        </Section>
      )}

      {/* 9 · More events */}
      <Section tone="paper" spacing="compact">
        <Container>
          <SectionHeading title="More events" />
          <div className="mt-48">
            <EventRow events={more} comingSoonHref="/events" />
          </div>
        </Container>
      </Section>

      <ApplyBand />
    </>
  )
}
