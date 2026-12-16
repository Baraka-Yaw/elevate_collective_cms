import { describe, expect, it } from 'vitest'

import { formatEventDate, isCurrentPath } from '@/lib/format'

describe('formatEventDate', () => {
  it('matches the spec copy rule "Sat 14 March 2027, 6:00 pm" in Accra time', () => {
    expect(formatEventDate('2027-03-13T18:00:00Z')).toBe('Sat 13 March 2027, 6:00 pm')
  })
})

describe('isCurrentPath', () => {
  it('matches a section and its children, but home only exactly', () => {
    expect(isCurrentPath('/events/elevate-conversations-march-2027', '/events')).toBe(true)
    expect(isCurrentPath('/eventsx', '/events')).toBe(false)
    expect(isCurrentPath('/about', '/')).toBe(false)
  })
})

describe('rich text helpers', async () => {
  const { headingsOf, plainText } = await import('@/lib/rich-text')
  const { readingTime } = await import('@/lib/reading-time')
  const doc = {
    root: {
      type: 'root',
      children: [
        { type: 'heading', tag: 'h2', children: [{ text: 'What we collect' }] },
        { type: 'paragraph', children: [{ text: 'Your name and ' }, { text: 'email.' }] },
        { type: 'heading', tag: 'h3', children: [{ text: 'Not in contents' }] },
      ],
    },
  }

  it('extracts H2 headings with stable anchor ids', () => {
    expect(headingsOf(doc)).toEqual([{ id: 'what-we-collect', text: 'What we collect' }])
  })

  it('reads plain text and estimates reading time', () => {
    expect(plainText(doc)).toBe('What we collect\nYour name and email.\nNot in contents')
    expect(readingTime(doc)).toBe(1)
  })
})
