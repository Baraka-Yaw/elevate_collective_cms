import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/layout/Container'
import { HeroVideo, type VideoSource } from '@/components/media/HeroVideo'
import { ResponsiveImage, mediaSrc } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import { asMedia, type MediaValue } from '@/lib/media'

type PromoBannerProps = {
  /** The hero's photo (Home: the Poster) */
  image: MediaValue
  /** Optional muted loop played over the photo (Home: Video and Mobile video) */
  video?: { sources: VideoSource[]; mobileSources?: VideoSource[] }
  /** Optional link for the whole banner (internal path or full URL) */
  href?: string | null
  /** The page's h1 (hidden): the banner is an image, so its words live in its alt text */
  title: string
  /** Buttons under the banner, when the page has them */
  actions?: ReactNode
  /** Banner width: in the glass frame with margins, or edge to edge */
  width?: 'framed' | 'full' | null
  /** Fit the whole image, or a set height that crops around the focal point */
  height?: 'natural' | 'short' | 'medium' | 'tall' | null
  /** Show the page's buttons under the banner */
  showButtons?: boolean | null
}

// Set heights fill the space and crop around the image's focal point
const HEIGHTS = {
  short: 'h-[50svh] min-h-[280px]',
  medium: 'h-[70svh] min-h-[360px]',
  tall: 'h-[calc(100svh-var(--header-h)-48px)] min-h-[420px]',
} as const

/**
 * Promo banner for a page hero (… › Hero › "Show the promo banner"). By default the
 * photo shows uncropped at its own proportions in a large rounded frame over soft
 * colour glows, with the page's buttons beneath; the admin can make it edge to edge,
 * give it a set height (cropping around the focal point) and hide the buttons. With a video, it plays muted on a loop
 * over the photo, with a pause button; reduced motion and data saver keep the photo
 * (HeroVideo). Replaces the usual hero (HomeHero or PageHero) while the switch is on.
 */
export function PromoBanner({
  image,
  video,
  href,
  title,
  actions,
  width = 'framed',
  height = 'natural',
  showButtons = true,
}: PromoBannerProps) {
  const full = width === 'full'
  const fixedHeight = height && height !== 'natural' ? HEIGHTS[height] : null
  const media = asMedia(image)
  const hasVideo = Boolean(video?.sources.length && media?.url)
  // The photo's own proportions, so nothing in it is cropped (a video fills the same frame)
  const ratio = media?.width && media?.height ? `${media.width}/${media.height}` : '16/9'
  const external = href ? /^https?:\/\//.test(href) : false
  const linkProps = external ? { target: '_blank', rel: 'noopener' } : {}

  const frame = (
    <div
      className={cn('relative overflow-hidden', !full && 'rounded-glass', fixedHeight)}
      style={fixedHeight ? undefined : { aspectRatio: ratio }}
    >
      <ResponsiveImage image={image} sizes="full" priority />
      {hasVideo && video && media?.url && (
        <HeroVideo
          sources={video.sources}
          mobileSources={video.mobileSources}
          poster={mediaSrc(media.url)}
        />
      )}
      {/* With a video, the link is a layer under the pause button: a button can't sit inside a link */}
      {hasVideo && href && (
        <Link
          href={href}
          aria-label={media?.alt || title}
          className={cn('absolute inset-0 z-[5]', !full && 'rounded-glass')}
          {...linkProps}
        />
      )}
    </div>
  )

  return (
    <section
      data-header-tone="light"
      data-analytics-location="hero"
      data-promo-banner
      className={cn(
        'relative isolate overflow-hidden pb-(--section-y-compact)',
        full
          ? 'pt-(--header-h)'
          : 'pt-[calc(var(--header-h)+24px)] lg:pt-[calc(var(--header-h)+40px)]',
      )}
    >
      <h1 className="sr-only">{title}</h1>
      {full ? (
        // Edge to edge: no frame, no margins
        href && !hasVideo ? (
          <Link href={href} className="media-zoom block" {...linkProps}>
            {frame}
          </Link>
        ) : (
          frame
        )
      ) : (
        <>
          <div aria-hidden className="dot-field" />
          <Container className="max-w-[calc(var(--container-header)+2*var(--gutter-x))]">
            <div className="relative isolate">
              <div aria-hidden className="glass-glows -inset-x-[8%] -inset-y-[20%]">
                <span />
                <span />
                <span />
              </div>
              <div className="glass-rim overflow-hidden rounded-glass p-[6px]">
                {href && !hasVideo ? (
                  <Link href={href} className="media-zoom block rounded-glass" {...linkProps}>
                    {frame}
                  </Link>
                ) : (
                  frame
                )}
              </div>
            </div>
          </Container>
        </>
      )}
      {showButtons !== false && actions && (
        <Container className="mt-32 flex flex-wrap justify-center gap-12">{actions}</Container>
      )}
    </section>
  )
}
