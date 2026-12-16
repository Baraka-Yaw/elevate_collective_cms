import { EventCard } from '@/components/cards/EventCard'
import { toEventCard } from '@/lib/cards'
import type { Event } from '@/payload-types'

/**
 * Up to 3 upcoming events: a snap-scrolling row on mobile, 2 then 3 columns wider
 * (spec s12 Card rows). With nothing scheduled, one "Coming soon" card that links
 * to newsletter sign-up (spec s6.1 block 6).
 */
export function EventRow({ events, comingSoonHref = '#newsletter' }: { events: Event[]; comingSoonHref?: string }) {
  if (events.length === 0) {
    return (
      <div className="max-w-reading">
        <EventCard variant="coming-soon" href={comingSoonHref} />
      </div>
    )
  }
  return (
    <ul className="no-scrollbar -mx-(--gutter-x) flex snap-x snap-mandatory gap-24 overflow-x-auto px-(--gutter-x) md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
      {events.map((event) => (
        <li key={event.id} className="w-[85%] shrink-0 snap-start md:w-auto">
          <EventCard event={toEventCard(event)} />
        </li>
      ))}
    </ul>
  )
}
