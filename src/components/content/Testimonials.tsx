'use client'

import { useRef } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/dist/ssr'

import { Glass, glassClassName } from '@/components/glass/Glass'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import type { MediaValue } from '@/lib/media'

export type Testimonial = {
  id: number | string
  quote: string
  name: string
  role: string
  city?: string | null
  photo: MediaValue
}

/** Below this, the block stays hidden: only real quotes, and enough of them (spec s6.3). */
export const MIN_TESTIMONIALS = 3

const arrowButton = cn(
  glassClassName({ variant: 'light', interactive: true }),
  'grid size-(--tap-min) place-items-center rounded-pill text-plum',
)

/**
 * Member voices carousel (spec s7): swipe or arrows; 1 visible on mobile, 2 on
 * desktop. It never moves on its own, so nothing needs pausing (WCAG 2.2.2).
 * Light glass cards; place on the paper ambient field.
 */
export function Testimonials({ items, label = 'Member voices' }: { items: Testimonial[]; label?: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  if (items.length < MIN_TESTIMONIALS) return null

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current
    if (track) track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' })
  }

  return (
    <section aria-roledescription="carousel" aria-label={label}>
      {/* Focusable so keyboard users can scroll it with the arrow keys */}
      <div
        ref={trackRef}
        tabIndex={0}
        aria-label={`${label}, scrollable`}
        className="no-scrollbar flex snap-x snap-mandatory gap-24 overflow-x-auto scroll-smooth rounded-glass"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}`}
            className="w-full shrink-0 snap-start lg:w-[calc(50%-12px)]"
          >
            <Glass as="figure" variant="light" className="flex h-full flex-col justify-between gap-32 rounded-glass p-32">
              <blockquote className="text-quote text-plum">
                <p>“{item.quote}”</p>
              </blockquote>
              <figcaption className="flex items-center gap-16">
                <ResponsiveImage image={item.photo} sizes="thumb" ratio="1/1" alt="" className="size-64 rounded-pill" />
                <span className="text-small">
                  <span className="block font-medium">{item.name}</span>
                  {item.role}
                  {item.city && `, ${item.city}`}
                </span>
              </figcaption>
            </Glass>
          </div>
        ))}
      </div>
      <div className="mt-24 flex justify-end gap-12">
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous voices" className={arrowButton} data-glass-interactive>
          <CaretLeftIcon aria-hidden size={20} weight="light" />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Next voices" className={arrowButton} data-glass-interactive>
          <CaretRightIcon aria-hidden size={20} weight="light" />
        </button>
      </div>
    </section>
  )
}
