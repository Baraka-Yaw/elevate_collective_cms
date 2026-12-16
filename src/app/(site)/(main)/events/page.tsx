import type { Metadata } from 'next'

import { EventCard } from '@/components/cards/EventCard'
import { ApplyBand } from '@/components/content/ApplyBand'
import { PageHero } from '@/components/content/PageHero'
import { EventFilters, eventsHref } from '@/components/events/EventFilters'
import { Pagination } from '@/components/ui/Filters'
import { EventListItem } from '@/components/events/EventListItem'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { toEventCard } from '@/lib/cards'
import { getEventsListing, getEventsPage, parseFormat, type EventsView } from '@/lib/events'
import { EVENT_FORMATS, labelFor } from '@/lib/taxonomy'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getEventsPage()
  return pageMetadata({
    title: 'Events',
    description: DESCRIPTIONS.events,
    path: '/events',
    seo: page.seo,
  })
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Events ( /events ) — spec s6.5: upcoming events and the past-event archive. */
export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const view: EventsView = params.view === 'past' ? 'past' : 'upcoming'
  const format = parseFormat(params.format)
  const page = Math.max(1, Number.parseInt(String(params.page ?? '1'), 10) || 1)

  const [content, listing] = await Promise.all([
    getEventsPage(),
    getEventsListing(view, format, page),
  ])
  const events = listing.docs
  const formatLabel = format ? labelFor(EVENT_FORMATS, format).toLowerCase() : null

  return (
    <>
      <PageHero
        promoBanner={content.hero?.showPromoBanner}
        promoLink={content.hero?.promoLink}
        promoWidth={content.hero?.promoWidth}
        promoHeight={content.hero?.promoHeight}
        promoShowButtons={content.hero?.promoShowButtons}
        title={content.hero?.headline}
        pageName="Events"
        image={content.hero?.image}
        height="short"
      />

      <Section tone="paper" spacing="compact">
        <AmbientField tone="paper" intensity="low" />
        <Container>
          <h2 className="sr-only">{view === 'upcoming' ? 'Upcoming events' : 'Past events'}</h2>
          <EventFilters view={view} format={format} />

          {/* Announced to screen readers when the filters change */}
          <p className="sr-only" aria-live="polite">
            {listing.totalDocs} {view} {formatLabel ?? ''}{' '}
            {listing.totalDocs === 1 ? 'event' : 'events'}
          </p>

          <div className="mt-64">
            {events.length === 0 ? (
              view === 'upcoming' && !format ? (
                // No upcoming events at all: the spec's empty state with an inline newsletter form
                <div id="newsletter" className="max-w-reading">
                  <p className="text-h3 text-espresso">{content.emptyState.line}</p>
                  <NewsletterForm
                    source="events-empty"
                    className="mt-32"
                    turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
                  />
                </div>
              ) : (
                <p className="text-body-l text-plum">
                  No {view} {formatLabel ? `${formatLabel} ` : ''}events yet.
                </p>
              )
            ) : view === 'upcoming' ? (
              <Reveal as="ol" stagger className="flex flex-col gap-64">
                {events.map((event, index) => (
                  <RevealItem as="li" key={event.id}>
                    <EventListItem event={toEventCard(event)} priority={index === 0} />
                  </RevealItem>
                ))}
              </Reveal>
            ) : (
              <>
                <Reveal as="ul" stagger className="grid gap-24 md:grid-cols-2 lg:grid-cols-3">
                  {events.map((event) => (
                    <RevealItem as="li" key={event.id}>
                      <EventCard variant="compact" event={toEventCard(event)} />
                    </RevealItem>
                  ))}
                </Reveal>
                <div className="mt-64">
                  <Pagination
                    page={listing.page ?? 1}
                    totalPages={listing.totalPages}
                    hrefFor={(target) => eventsHref('past', format, target)}
                  />
                </div>
              </>
            )}
          </div>
        </Container>
      </Section>

      <ApplyBand />
    </>
  )
}
