export const SITE_TIMEZONE = 'Africa/Accra'

/** Formats a date the way the spec's copy rules ask: "Sat 14 March 2027, 6:00 pm". */
export function formatEventDate(iso: string, timeZone = SITE_TIMEZONE): string {
  const date = new Date(iso)
  const day = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    day.find((p) => p.type === type)?.value ?? ''

  const time = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  })
    .format(date)
    .toLowerCase()

  return `${part('weekday')} ${part('day')} ${part('month')} ${part('year')}, ${time}`
}

/** True when `href` is the current page or one of its children (for aria-current). */
export function isCurrentPath(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}
