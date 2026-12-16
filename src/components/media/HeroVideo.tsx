'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import {
  PauseIcon,
  PlayIcon,
  SpeakerSimpleHighIcon,
  SpeakerSimpleSlashIcon,
} from '@phosphor-icons/react/dist/ssr'

import { glassClassName } from '@/components/glass/Glass'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'

export type VideoSource = { src: string; type: string }

type HeroVideoProps = {
  sources: VideoSource[]
  /** Lighter cut for phones (< 768 px) and Save-Data (spec s12: 720p, 2.5 MB or less) */
  mobileSources?: VideoSource[]
  /** Poster URL, the same image rendered underneath as the LCP element */
  poster: string
  className?: string
}

type Playback = 'none' | 'full' | 'mobile'

const QUERIES = ['(prefers-reduced-motion: reduce)', '(max-width: 767px)']

/** Which cut to play, if any: none with reduced motion, the mobile cut on small screens or Save-Data. */
function readPlayback(hasMobile: boolean): Playback {
  if (window.matchMedia(QUERIES[0]).matches) return 'none'
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  const saveData = Boolean(connection?.saveData)
  const small = window.matchMedia(QUERIES[1]).matches
  if (saveData) return hasMobile ? 'mobile' : 'none'
  return small && hasMobile ? 'mobile' : 'full'
}

function subscribe(onChange: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener('change', onChange))
  return () => lists.forEach((list) => list.removeEventListener('change', onChange))
}

/**
 * Looping background video that starts muted, with sound and pause buttons
 * (WCAG 2.2.2, 1.4.2). Shows only the
 * poster when reduced motion or data saver is on (spec s7). The poster itself is
 * rendered by the parent with next/image, so this adds nothing to first paint.
 */
export function HeroVideo({ sources, mobileSources, poster, className }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  // Starts muted (browsers only autoplay silent video); the visitor can turn sound on
  const [muted, setMuted] = useState(true)
  const hasMobile = Boolean(mobileSources?.length)
  // The server never renders the video; the browser decides after hydration
  const playback = useSyncExternalStore(
    subscribe,
    () => readPlayback(hasMobile),
    () => 'none' as const,
  )

  if (playback === 'none') return null
  const chosen = playback === 'mobile' && mobileSources ? mobileSources : sources

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void video.play()
      setPaused(false)
      // video_play counts plays the visitor starts, not autoplay (spec s11)
      track('video_play', { page: window.location.pathname })
    } else {
      video.pause()
      setPaused(true)
    }
  }

  const toggleSound = () => {
    const video = videoRef.current
    if (!video) return
    const next = !muted
    video.muted = next
    // Sound needs the video playing: unmuting a paused video starts it
    if (!next && video.paused) {
      void video.play()
      setPaused(false)
    }
    setMuted(next)
  }

  const control = cn(
    glassClassName({ variant: 'regular', interactive: true }),
    'grid size-(--tap-min) place-items-center rounded-pill',
  )

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
        aria-hidden
        className={cn('absolute inset-0 h-full w-full object-cover', className)}
      >
        {chosen.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>
      {/* Sound and pause, bottom right */}
      <div className="absolute right-16 bottom-16 z-10 flex gap-8 lg:right-32 lg:bottom-32">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          aria-pressed={!muted}
          className={control}
          data-glass-interactive
        >
          {muted ? (
            <SpeakerSimpleSlashIcon aria-hidden size={18} weight="light" />
          ) : (
            <SpeakerSimpleHighIcon aria-hidden size={18} weight="light" />
          )}
        </button>
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? 'Play background video' : 'Pause background video'}
          className={control}
          data-glass-interactive
        >
          {paused ? (
            <PlayIcon aria-hidden size={18} weight="light" />
          ) : (
            <PauseIcon aria-hidden size={18} weight="light" />
          )}
        </button>
      </div>
    </>
  )
}
