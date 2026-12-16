import Image from 'next/image'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/cn'
import { asMedia, focalPosition, type MediaValue } from '@/lib/media'

/** `sizes` presets per layout, so the browser downloads the right width. */
export const IMAGE_SIZES = {
  full: '100vw',
  wide: '(min-width: 1024px) 60vw, 100vw',
  half: '(min-width: 1024px) 50vw, 100vw',
  card: '(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw',
  feature: '(min-width: 1280px) 840px, 100vw',
  portrait: '(min-width: 1024px) 33vw, 100vw',
  thumb: '160px',
} as const

export type ImageRatio = '16/9' | '16/10' | '3/2' | '4/5' | '1/1'

type ResponsiveImageProps = {
  image: MediaValue
  sizes: keyof typeof IMAGE_SIZES
  /** Wraps the image in a frame of this aspect ratio. Without it, the parent sizes the image. */
  ratio?: ImageRatio
  priority?: boolean
  /** Override the CMS alt text; pass "" for a purely decorative image. */
  alt?: string
  className?: string
  imageClassName?: string
}

/**
 * next/image over a Payload media record: required alt text, blur placeholder,
 * focal-point crops and sized downloads (spec s7). Fills its frame.
 */
export function ResponsiveImage({
  image,
  sizes,
  ratio,
  priority,
  alt,
  className,
  imageClassName,
}: ResponsiveImageProps) {
  const media = asMedia(image)
  const frameStyle: CSSProperties | undefined = ratio ? { aspectRatio: ratio } : undefined
  const frameClass = cn('relative overflow-hidden', !ratio && 'h-full w-full', className)

  if (!media?.url) {
    return <MediaPlaceholder className={frameClass} style={frameStyle} />
  }

  return (
    <div className={frameClass} style={frameStyle}>
      <Image
        src={mediaSrc(media.url)}
        alt={alt ?? media.alt}
        fill
        sizes={IMAGE_SIZES[sizes]}
        priority={priority}
        placeholder={media.blurDataURL ? 'blur' : 'empty'}
        blurDataURL={media.blurDataURL ?? undefined}
        style={{ objectPosition: focalPosition(media) }}
        className={cn('object-cover', imageClassName)}
      />
    </div>
  )
}

/** Payload may return absolute URLs; next/image wants same-origin paths for local files. */
export function mediaSrc(url: string) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL
  return origin && url.startsWith(origin) ? url.slice(origin.length) : url
}

/** Shown where an image slot has no photo yet. Clearly marked so it can't ship unnoticed. */
export function MediaPlaceholder({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      role="img"
      aria-label="Photo to come"
      style={style}
      className={cn('grid place-items-center bg-mulberry text-small text-blush', className)}
    >
      [PLACEHOLDER] photo
    </div>
  )
}
