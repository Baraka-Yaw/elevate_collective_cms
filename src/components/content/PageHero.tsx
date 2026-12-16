import type { ReactNode } from 'react'

import { AmbientField } from '@/components/glass/AmbientField'
import { PromoBanner } from '@/components/home/PromoBanner'
import { Container } from '@/components/layout/Container'
import { HeroVideo, type VideoSource } from '@/components/media/HeroVideo'
import { ResponsiveImage, mediaSrc } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import { splitHeadline } from '@/lib/headline'
import { asMedia, type MediaValue } from '@/lib/media'

// The framed photo under the text: wide on larger screens, taller on phones
const FRAMES = {
  full: 'aspect-[4/5] md:aspect-[16/9]',
  tall: 'aspect-[4/5] md:aspect-[16/9]',
  short: 'aspect-[4/3] md:aspect-[21/9]',
} as const

type PageHeroProps = {
  eyebrow?: string
  /** The CMS headline. Optional: when empty, pageName becomes a hidden h1 */
  title?: string | null
  /** Page name for screen readers and search when there is no headline (spec s12: one h1 per page) */
  pageName: string
  /** Optional in the CMS: when empty, only the buttons show */
  subtitle?: string | null
  /** Photo, and the poster when there is a video */
  image: MediaValue
  /** "Show the promo banner" in the page's Hero settings: the photo becomes a full-width banner */
  promoBanner?: boolean | null
  /** Optional link for the banner */
  promoLink?: string | null
  /** Banner layout from the CMS: width, height and whether buttons show */
  promoWidth?: 'framed' | 'full' | null
  promoHeight?: 'natural' | 'short' | 'medium' | 'tall' | null
  promoShowButtons?: boolean | null
  video?: { sources: VideoSource[]; mobileSources?: VideoSource[] }
  height?: keyof typeof FRAMES
  /** display-xl is for the Home hero only (spec s4) */
  titleSize?: 'display-xl' | 'display-l'
  actions?: ReactNode
  /** Kept for the pages that pass it; the clean hero has no scroll cue */
  scrollCueTarget?: string
}

/**
 * Page hero (spec s7; clean layout chosen 2026-12-10). Text first, centred on the
 * dotted canvas: a small pill label, a bold headline whose last sentence is in
 * plum, a muted lead and the buttons. The photo or video follows in a large
 * rounded frame.
 */
export function PageHero({
  eyebrow,
  title,
  pageName,
  subtitle,
  image,
  video,
  height = 'tall',
  titleSize = 'display-l',
  actions,
  promoBanner,
  promoLink,
  promoWidth,
  promoHeight,
  promoShowButtons,
}: PageHeroProps) {
  // Switched on in the CMS: the photo as a full-width banner instead of this hero
  if (promoBanner && asMedia(image)?.url) {
    return (
      <PromoBanner
        image={image}
        video={video}
        href={promoLink}
        width={promoWidth}
        height={promoHeight}
        showButtons={promoShowButtons}
        title={title?.trim() || pageName}
        actions={actions}
      />
    )
  }
  const poster = asMedia(image)
  const [lead, accent] = title?.trim() ? splitHeadline(title) : ['', null]

  return (
    <section
      data-header-tone="light"
      data-analytics-location="hero"
      className="relative isolate overflow-hidden pt-[calc(var(--header-h)+64px)] pb-(--section-y-compact) lg:pt-[calc(var(--header-h)+96px)]"
    >
      <AmbientField tone="paper" />
      <Container className="flex flex-col items-center text-center">
        {eyebrow && (
          <p className="glass glass-clear inline-flex items-center gap-8 rounded-pill py-4 pr-16 pl-8 text-small text-ink-muted">
            <span
              aria-hidden
              className="rounded-pill bg-plum px-8 py-[2px] text-[12px] font-semibold text-paper"
            >
              Elevate
            </span>
            {eyebrow}
          </p>
        )}
        {lead ? (
          <h1
            className={cn(
              'max-w-manifesto text-espresso',
              eyebrow && 'mt-24',
              titleSize === 'display-xl' ? 'text-display-xl' : 'text-display-l',
            )}
          >
            {lead}
            {accent && <span className="block text-plum">{accent}</span>}
          </h1>
        ) : (
          <h1 className="sr-only">{pageName}</h1>
        )}
        {subtitle && <p className="mt-24 max-w-reading text-body-l text-ink-muted">{subtitle}</p>}
        {actions && <div className="mt-32 flex flex-wrap justify-center gap-12">{actions}</div>}
      </Container>

      <Container className="mt-64 lg:mt-96">
        <div className="relative isolate">
          {/* Colour glows around the frame, and a bright glass rim on it */}
          <div aria-hidden className="glass-glows -inset-x-[10%] -inset-y-[14%]">
            <span />
            <span />
            <span />
          </div>
          <div
            className={cn(
              'relative overflow-hidden rounded-glass bg-canvas-deep p-[6px] shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_1px_rgb(255_255_255/0.7),0_32px_64px_-32px_rgb(46_26_32/0.45)]',
              FRAMES[height],
            )}
          >
            <ResponsiveImage
              image={image}
              sizes="full"
              priority
              alt=""
              className="absolute inset-0"
            />
            {video && poster?.url && (
              <HeroVideo
                sources={video.sources}
                mobileSources={video.mobileSources}
                poster={mediaSrc(poster.url)}
              />
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}
