import type { ComponentPropsWithoutRef, ElementType } from 'react'

import { GrainOverlay } from '@/components/glass/GrainOverlay'
import { cn } from '@/lib/cn'

export type SectionTone = 'paper' | 'beige' | 'plum' | 'espresso'

const toneClass: Record<SectionTone, string> = {
  // Clean layout: one canvas, with "beige" now just a shade deeper to set a section apart
  paper: 'bg-canvas text-espresso',
  beige: 'bg-canvas-deep text-espresso',
  plum: 'bg-plum text-paper',
  // A fixed dark ground: espresso becomes the light text colour in dark mode
  espresso: 'bg-[#2e1a20] text-paper',
}

type SectionProps = {
  tone?: SectionTone
  spacing?: 'default' | 'compact' | 'none'
  grain?: boolean
  as?: ElementType
} & ComponentPropsWithoutRef<'section'>

/**
 * Applies background, text colour and vertical padding (spec s7). Also tells the
 * floating header which glass to use over it, via data-header-tone.
 */
export function Section({
  tone = 'paper',
  spacing = 'default',
  grain = false,
  as: Tag = 'section',
  className,
  children,
  ...rest
}: SectionProps) {
  const dark = tone === 'plum' || tone === 'espresso'
  return (
    <Tag
      data-header-tone={dark ? 'dark' : 'light'}
      className={cn(
        'relative isolate',
        toneClass[tone],
        spacing === 'default' && 'py-(--section-y)',
        spacing === 'compact' && 'py-(--section-y-compact)',
        className,
      )}
      {...rest}
    >
      {/* Grain only on dark grounds: light sections stay plain */}
      {grain && dark && <GrainOverlay strength="strong" />}
      {children}
    </Tag>
  )
}
