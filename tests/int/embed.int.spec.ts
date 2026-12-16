import { describe, expect, it } from 'vitest'

import { embedUrl } from '@/components/stories/StoryBody'

describe('embedUrl', () => {
  it('uses the privacy-enhanced YouTube domain for every link shape', () => {
    for (const url of ['https://youtu.be/abc123', 'https://www.youtube.com/watch?v=abc123', 'https://youtube.com/shorts/abc123']) {
      expect(embedUrl(url)).toEqual({ src: 'https://www.youtube-nocookie.com/embed/abc123', kind: 'youtube' })
    }
  })

  it('embeds Instagram posts and reels', () => {
    expect(embedUrl('https://www.instagram.com/p/CODE1/')?.src).toBe('https://www.instagram.com/p/CODE1/embed')
    expect(embedUrl('https://www.instagram.com/reel/CODE2/')?.src).toBe('https://www.instagram.com/reel/CODE2/embed')
  })

  it('rejects anything else', () => {
    expect(embedUrl('https://example.com/video')).toBeNull()
    expect(embedUrl('not a url')).toBeNull()
  })
})
