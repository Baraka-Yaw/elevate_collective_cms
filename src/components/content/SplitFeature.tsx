import type { ReactNode } from 'react'

import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import type { MediaValue } from '@/lib/media'

type SplitFeatureProps = {
  image: MediaValue
  imageSide?: 'left' | 'right'
  /** Text panel overlaps the image edge by 80 px on desktop */
  overlap?: boolean
  eyebrow?: string
  title: string
  body?: ReactNode
  action?: ReactNode
  /** Matches the section ground so the overlapping panel reads as one surface */
  panelTone?: 'paper' | 'beige'
  titleAs?: 'h2' | 'h3'
}

/**
 * Asymmetric editorial split (spec s7): a large 3:2 image on 7 columns and text
 * on 5, overlapping the image edge on desktop. Image above text below 1024 px.
 */
export function SplitFeature({
  image,
  imageSide = 'left',
  overlap = true,
  eyebrow,
  title,
  body,
  action,
  panelTone = 'paper',
  titleAs: Title = 'h2',
}: SplitFeatureProps) {
  const left = imageSide === 'left'
  return (
    <div className="grid items-center lg:grid-cols-12">
      <ResponsiveImage
        image={image}
        sizes="wide"
        ratio="3/2"
        className={cn('rounded-glass lg:col-span-7 lg:row-start-1', left ? 'lg:col-start-1' : 'lg:col-start-6')}
      />
      <div
        className={cn(
          // Clean layout: the text sits on a light card that overlaps the photo on wide screens
          'relative flex flex-col gap-24 pt-32 lg:row-start-1 lg:col-span-5 lg:rounded-card lg:p-48 lg:shadow-[0_0_0_1px_rgb(46_26_32/0.04),0_24px_48px_-24px_rgb(46_26_32/0.25)]',
          panelTone === 'paper' ? 'lg:bg-surface' : 'lg:bg-canvas-deep',
          left ? 'lg:col-start-8' : 'lg:col-start-1',
          overlap && (left ? 'lg:-ml-(--split-overlap)' : 'lg:-mr-(--split-overlap)'),
        )}
      >
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Title className="text-h2 text-espresso">{title}</Title>
        {body && <div className="text-body-l">{body}</div>}
        {action && <div>{action}</div>}
      </div>
    </div>
  )
}
