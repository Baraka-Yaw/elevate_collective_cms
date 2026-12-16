import Link from 'next/link'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'

import type { EventCardData } from '@/components/cards/EventCard'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { SITE_TIMEZONE, formatEventDate } from '@/lib/format'
import { EVENT_FORMATS, labelFor } from '@/lib/taxonomy'

/**
 * Large horizontal card for the upcoming list (spec s6.5): 3:2 image, date block
 * (day as a numeral, month as an eyebrow), title, format tag, venue and "View event".
 * The whole card is one link. Solid paper, no glass: these sit in a long list.
 */
export function EventListItem({ event, priority }: { event: EventCardData; priority?: boolean }) {
  const date = new Date(event.startDateTime)
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: SITE_TIMEZONE }).format(date)

  return (
    <article>
      <Link
        href={event.href}
        className="group grid gap-24 rounded-card md:grid-cols-12 md:items-center md:gap-24"
      >
        <ResponsiveImage
          image={event.coverImage}
          sizes="half"
          ratio="3/2"
          priority={priority}
          alt=""
          className="media-zoom rounded-card md:col-span-6"
        />
        <div className="flex gap-24 md:col-span-6 md:pl-24">
          <div aria-hidden className="flex w-64 shrink-0 flex-col items-center text-plum lg:w-96">
            <span className="text-numeral tabular-nums">{part({ day: '2-digit' })}</span>
            <span className="mt-8 text-eyebrow uppercase text-mulberry">{part({ month: 'short' })}</span>
          </div>
          <div className="flex flex-col gap-12">
            <p className="text-small text-mulberry">{labelFor(EVENT_FORMATS, event.format)}</p>
            <h3 className="text-h3 text-espresso">{event.title}</h3>
            <p className="text-body">
              <time dateTime={event.startDateTime}>{formatEventDate(event.startDateTime)}</time>
              <br />
              {event.venueName}, {event.city}
            </p>
            <span className="mt-8 inline-flex items-center gap-8 text-button text-plum group-hover:text-mulberry">
              View event
              <ArrowRightIcon
                aria-hidden
                size={18}
                weight="light"
                className="transition-transform duration-200 group-hover:translate-x-4"
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
