import type { Media } from '@/payload-types'

/** An upload field as Payload returns it: populated, an id (depth 0), or empty. */
export type MediaValue = Media | number | null | undefined

export function asMedia(value: MediaValue): Media | null {
  return value && typeof value === 'object' ? value : null
}

/** CSS object-position from the editor's focal point, so crops keep faces in frame. */
export function focalPosition(media: Media): string {
  const x = media.focalX ?? 50
  const y = media.focalY ?? 50
  return `${x}% ${y}%`
}

export const isVideo = (media: Media) => Boolean(media.mimeType?.startsWith('video/'))
