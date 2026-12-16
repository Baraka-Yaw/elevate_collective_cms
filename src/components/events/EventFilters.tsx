import Link from 'next/link'

import { chipClassName as chip } from '@/components/ui/Filters'
import { FORMAT_FILTERS, type EventsView } from '@/lib/events'
import type { EventFormat } from '@/lib/taxonomy'

/** /events?view=past&format=conversation — links, so filters work without JavaScript and can be shared. */
export function eventsHref(view: EventsView, format: EventFormat | null, page = 1) {
  const params = new URLSearchParams()
  if (view === 'past') params.set('view', 'past')
  if (format) params.set('format', format)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/events?${query}` : '/events'
}

/**
 * Upcoming / Past tabs and format chips (spec s6.5). Light glass chips over the
 * paper ambient field; the current choice is solid plum.
 */
export function EventFilters({ view, format }: { view: EventsView; format: EventFormat | null }) {
  return (
    <div className="flex flex-col gap-16 md:flex-row md:items-center md:justify-between">
      <nav aria-label="Upcoming or past events">
        <ul className="flex gap-8">
          {(['upcoming', 'past'] as const).map((option) => (
            <li key={option}>
              <Link
                href={eventsHref(option, format)}
                aria-current={view === option ? 'page' : undefined}
                className={chip(view === option)}
                data-glass-interactive={view === option ? undefined : true}
              >
                {option === 'upcoming' ? 'Upcoming' : 'Past'}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Filter by format">
        <ul className="no-scrollbar -mx-(--gutter-x) flex gap-8 overflow-x-auto px-(--gutter-x) md:mx-0 md:px-0">
          {FORMAT_FILTERS.map((filter) => {
            const active = filter.value === format
            return (
              <li key={filter.label} className="shrink-0">
                <Link
                  href={eventsHref(view, filter.value)}
                  aria-current={active ? 'true' : undefined}
                  className={chip(active)}
                  data-glass-interactive={active ? undefined : true}
                >
                  {filter.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
