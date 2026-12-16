'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { CaretLeftIcon, CaretRightIcon, XIcon } from '@phosphor-icons/react/dist/ssr'

import { glassClassName } from '@/components/glass/Glass'
import { mediaSrc } from '@/components/media/ResponsiveImage'
import { cn } from '@/lib/cn'
import type { Media } from '@/payload-types'

const SWIPE_PX = 50

const iconButton = cn(
  glassClassName({ variant: 'regular', interactive: true }),
  'grid size-(--tap-min) place-items-center rounded-pill',
)

/**
 * Masonry grid with a lightbox: arrow keys, Esc and swipe (spec s7). The lightbox
 * is a native modal <dialog>, which traps focus and makes the page inert.
 */
export function Gallery({ images, label = 'Event photos' }: { images: Media[]; label?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const swipeStart = useRef<number | null>(null)
  const photos = images.filter((image) => image.url)

  const open = (i: number) => {
    setIndex(i)
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()
  const step = useCallback(
    (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length)),
    [photos.length],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onClose = () => setIndex(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    dialog.addEventListener('close', onClose)
    dialog.addEventListener('keydown', onKey)
    return () => {
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('keydown', onKey)
    }
  }, [step])

  // Lock page scroll while the lightbox is open
  const isOpen = index !== null
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = ''
    }
  }, [isOpen])

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return
    const delta = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(delta) > SWIPE_PX) step(delta < 0 ? 1 : -1)
  }

  const current = index === null ? null : photos[index]

  return (
    <>
      <ul aria-label={label} className="columns-1 gap-24 md:columns-2 lg:columns-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="mb-24 break-inside-avoid">
            <button
              type="button"
              onClick={() => open(i)}
              aria-label={`Open photo ${i + 1} of ${photos.length}: ${photo.alt}`}
              className="media-zoom block w-full overflow-hidden rounded-card"
            >
              <Image
                src={mediaSrc(photo.url!)}
                alt=""
                width={photo.width ?? 1200}
                height={photo.height ?? 800}
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                placeholder={photo.blurDataURL ? 'blur' : 'empty'}
                blurDataURL={photo.blurDataURL ?? undefined}
                className="h-auto w-full"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo viewer"
        className="site-menu glass glass-thick m-0 h-dvh max-h-none w-full max-w-none rounded-none border-0 p-0 backdrop:bg-transparent"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {current && (
          <div className="flex h-full flex-col gap-16 p-16 md:p-32">
            <div className="flex items-center justify-between">
              <p className="text-small" aria-live="polite">
                {index! + 1} of {photos.length}
              </p>
              <button type="button" onClick={close} aria-label="Close photo viewer" className={iconButton}>
                <XIcon aria-hidden size={20} weight="light" />
              </button>
            </div>
            <figure className="relative flex-1">
              <Image
                src={mediaSrc(current.url!)}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </figure>
            {(current.caption || current.credit) && (
              <p className="text-center text-small">
                {current.caption}
                {current.caption && current.credit && ' · '}
                {current.credit && `Photo: ${current.credit}`}
              </p>
            )}
            <div className="flex justify-center gap-16">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={iconButton}>
                <CaretLeftIcon aria-hidden size={20} weight="light" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className={iconButton}>
                <CaretRightIcon aria-hidden size={20} weight="light" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
