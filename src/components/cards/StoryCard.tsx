import Link from 'next/link'

import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import { SITE_TIMEZONE } from '@/lib/format'
import type { MediaValue } from '@/lib/media'
import { STORY_CATEGORIES, labelFor } from '@/lib/taxonomy'

export type StoryCardData = {
  title: string
  href: string
  category: string
  standfirst?: string
  publishedAt: string
  readingMinutes: number
  coverImage: MediaValue
  /** The member the story credits (spec s3, Rotary) */
  authorName?: string | null
}

type StoryCardProps = {
  story: StoryCardData
  /** feature: 16:10 with excerpt, for the large mosaic slot; standard: 3:2, two stack beside a feature */
  variant?: 'feature' | 'standard'
  /** Kept for existing callers; clean cards are always solid */
  inGrid?: boolean
  priority?: boolean
}

/** Story card (spec s7; clean layout): a light card, the photo inset at the top, the story below. */
export function StoryCard({ story, variant = 'standard', priority }: StoryCardProps) {
  const feature = variant === 'feature'
  const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: SITE_TIMEZONE }).format(
    new Date(story.publishedAt),
  )

  return (
    <article className="group card relative h-full p-8 transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgb(46_26_32/0.06),0_24px_48px_-24px_rgb(46_26_32/0.3)]">
      <Link href={story.href} className="flex h-full flex-col rounded-[18px]">
        <div
          className="media-zoom relative overflow-hidden rounded-[18px]"
          style={{ aspectRatio: feature ? '16/9' : '3/2' }}
        >
          <ResponsiveImage
            image={story.coverImage}
            sizes={feature ? 'feature' : 'card'}
            priority={priority}
            alt=""
            className="absolute inset-0"
          />
        </div>
        <div className={cn('flex flex-1 flex-col p-16', feature && 'md:p-24')}>
          <p className="text-small font-medium text-plum">{labelFor(STORY_CATEGORIES, story.category)}</p>
          <h3 className={cn('mt-8 text-espresso', feature ? 'text-h2' : 'text-h3')}>{story.title}</h3>
          {feature && story.standfirst && <p className="mt-12 text-body text-ink-muted">{story.standfirst}</p>}
          <p className="mt-auto pt-16 text-small text-ink-muted">
            {story.authorName && <>{story.authorName} · </>}
            <time dateTime={story.publishedAt}>{date}</time> · {story.readingMinutes} min read
          </p>
        </div>
      </Link>
    </article>
  )
}
