import { describe, expect, it } from 'vitest'

import { buildIcs, googleCalendarUrl, toCalendarDate } from '@/lib/calendar'

const event = {
  uid: 'elevate-conversations-march-2027@elevate.test',
  title: 'Elevate Conversations; Accra, March',
  description: 'An evening of conversation.\nBring a friend.',
  location: 'The Venue, 1 Oxford Street, Accra',
  url: 'https://elevate.test/events/elevate-conversations-march-2027',
  start: '2027-03-13T18:00:00.000Z',
  end: '2027-03-13T21:00:00.000Z',
}

describe('calendar', () => {
  it('writes UTC times', () => {
    expect(toCalendarDate('2027-03-13T18:00:00.000Z')).toBe('20270313T180000Z')
  })

  it('builds a valid VEVENT with escaped text and CRLF line endings', () => {
    const ics = buildIcs(event, new Date('2027-01-01T00:00:00Z'))
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART:20270313T180000Z')
    expect(ics).toContain('DTEND:20270313T210000Z')
    expect(ics).toContain(String.raw`SUMMARY:Elevate Conversations\; Accra\, March`)
    expect(ics).toContain('DESCRIPTION:An evening of conversation.\\nBring a friend.')
    // No physical line longer than 75 octets (RFC 5545 folding)
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })

  it('links to Google Calendar with the same times', () => {
    const url = new URL(googleCalendarUrl(event))
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('dates')).toBe('20270313T180000Z/20270313T210000Z')
  })
})
