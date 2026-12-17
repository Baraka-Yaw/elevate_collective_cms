'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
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

const saveDataOn = () =>
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)

/** The cut that suits this screen: the lighter one on phones or Save-Data, when there is one */
function pickCut(hasMobile: boolean): Exclude<Playback, 'none'> {
  const small = window.matchMedia(QUERIES[1]).matches
  return hasMobile && (small || saveDataOn()) ? 'mobile' : 'full'
}

/**
 * Which cut to autoplay. It always autoplays, also with reduced motion or data saver
 * (the project owner's decision, 2026-12-17, over spec s15); the pause button keeps
 * it accessible (WCAG 2.2.2). Data saver and phones get the lighter cut when there is one.
 */
function readPlayback(hasMobile: boolean): Playback {
  return pickCut(hasMobile)
}

const subscribeNothing = () => () => {}

function subscribe(onChange: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener('change', onChange))
  return () => lists.forEach((list) => list.removeEventListener('change', onChange))
}

/**
 * Looping background video that plays by itself on every device, muted, with sound
 * and pause buttons (WCAG 2.2.2, 1.4.2). If the browser refuses to autoplay (e.g.
 * iPhone Low Power Mode), a "Play video" button over the poster starts it. The
 * poster itself is rendered by the parent with next/image.
 */
export function HeroVideo({ sources, mobileSources, poster, className }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  // Starts muted (browsers only autoplay silent video); the visitor can turn sound on
  const [muted, setMuted] = useState(true)
  // The visitor pressed "Play video" (when it wasn't autoplaying)
  const [started, setStarted] = useState(false)
  // The browser refused to autoplay
  const [blocked, setBlocked] = useState(false)
  const hasMobile = Boolean(mobileSources?.length)
  // The server never renders the video; the browser decides after hydration
  const playback = useSyncExternalStore(
    subscribe,
    () => readPlayback(hasMobile),
    () => 'none' as const,
  )
  // False in the server HTML: the Play button only appears once we know it's needed
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false)
  const cut: Playback = playback !== 'none' ? playback : started ? pickCut(hasMobile) : 'none'

  // Find out whether autoplay actually started; if not, offer the play button
  useEffect(() => {
    const video = videoRef.current
    if (!video || cut === 'none') return
    video.play().then(
      () => setBlocked(false),
      () => {
        setBlocked(true)
        setPaused(true)
      },
    )
  }, [cut])

  const play = () => {
    const video = videoRef.current
    if (!video) {
      // Not loaded yet (reduced motion or data saver): load it, then it plays
      setStarted(true)
    } else {
      void video.play()
      setBlocked(false)
      setPaused(false)
    }
    // video_play counts plays the visitor starts, not autoplay (spec s11)
    track('video_play', { page: window.location.pathname })
  }

  const bigPlay = (
    <button
      type="button"
      onClick={play}
      className={cn(
        glassClassName({ variant: 'regular', interactive: true }),
        'absolute top-1/2 left-1/2 z-10 inline-flex h-(--button-h-lg) -translate-x-1/2 -translate-y-1/2 items-center gap-8 rounded-pill px-24 text-button',
      )}
      data-glass-interactive
    >
      <PlayIcon aria-hidden size={20} weight="fill" />
      Play video
    </button>
  )

  if (cut === 'none') return hydrated ? bigPlay : null
  const chosen = cut === 'mobile' && mobileSources ? mobileSources : sources

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void video.play()
      setPaused(false)
      setBlocked(false)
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
      setBlocked(false)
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
      {blocked && paused && bigPlay}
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
