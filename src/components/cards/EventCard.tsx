import Link from 'next/link'

import { AmbientField } from '@/components/glass/AmbientField'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import { SITE_TIMEZONE } from '@/lib/format'
import type { MediaValue } from '@/lib/media'
import { EVENT_FORMATS, labelFor } from '@/lib/taxonomy'

export type EventCardData = {
  title: string
  href: string
  startDateTime: string
  venueName: string
  city: string
  format: string
  coverImage: MediaValue
}

type EventCardProps =
  | { variant?: 'large' | 'compact'; event: EventCardData; priority?: boolean }
  | { variant: 'coming-soon'; href?: string }

function dateParts(iso: string) {
  const date = new Date(iso)
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: SITE_TIMEZONE }).format(date)
  return { day: format({ day: '2-digit' }), month: format({ month: 'short' }), full: format({ dateStyle: 'full' }) }
}

/**
 * Event card (spec s7; clean layout): a light card with the 3:2 photo inset at the
 * top and the details below, beside a date badge. `large` for the home row and
 * upcoming list; `compact` for the past grid; `coming-soon` when nothing is scheduled.
 */
export function EventCard(props: EventCardProps) {
  if (props.variant === 'coming-soon') return <ComingSoonCard href={props.href} />

  const { event, variant = 'large', priority } = props
  const { day, month, full } = dateParts(event.startDateTime)
  const compact = variant === 'compact'

  return (
    <article className="group card relative h-full p-8 transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgb(46_26_32/0.06),0_24px_48px_-24px_rgb(46_26_32/0.3)]">
      <Link href={event.href} className="flex h-full flex-col rounded-[18px]">
        <div className="media-zoom relative overflow-hidden rounded-[18px]" style={{ aspectRatio: '3/2' }}>
          <ResponsiveImage image={event.coverImage} sizes="card" priority={priority} alt="" className="absolute inset-0" />
        </div>
        <div className="flex items-start gap-16 p-16 md:p-24">
          {/* Date badge: day as a numeral, month as a label */}
          <time
            dateTime={event.startDateTime}
            className="flex w-[56px] shrink-0 flex-col items-center rounded-[14px] bg-canvas py-8 leading-none text-espresso"
          >
            <span className="sr-only">{full}</span>
            <span aria-hidden className="text-h3 tabular-nums">
              {day}
            </span>
            <span aria-hidden className="mt-4 text-small text-ink-muted">
              {month}
            </span>
          </time>
          <div className="min-w-0">
            <p className="text-small font-medium text-plum">{labelFor(EVENT_FORMATS, event.format)}</p>
            <h3 className={cn('mt-4 line-clamp-2 text-espresso', compact ? 'text-body-l font-semibold' : 'text-h3')}>
              {event.title}
            </h3>
            <p className="mt-8 truncate text-small text-ink-muted">
              {event.venueName}, {event.city}
            </p>
          </div>
        </div>
      </Link>
    </article>
  )
}

function ComingSoonCard({ href = '#newsletter' }: { href?: string }) {
  return (
    <article className="group card relative isolate h-full overflow-hidden">
      <Link href={href} className="flex h-full min-h-[280px] flex-col justify-end gap-8 p-24 md:p-32">
        <AmbientField tone="paper" intensity="low" />
        <p className="text-small font-medium text-plum">Coming soon</p>
        <h3 className="text-h3 text-espresso">Our next gathering is being planned.</h3>
        <p className="text-small text-ink-muted">Join the newsletter to hear first.</p>
      </Link>
    </article>
  )
}
