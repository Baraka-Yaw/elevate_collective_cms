'use client'

import Link from 'next/link'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import {
  InstagramLogoIcon,
  LinkedinLogoIcon,
  TiktokLogoIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr'

import { Logo } from '@/components/brand/Logo'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/Button'
import { MotionProvider } from '@/components/providers/MotionProvider'
import { formatEventDate, isCurrentPath } from '@/lib/format'
import type { EventTeaser, SiteContent, SocialPlatform } from '@/lib/site-content'

const EASE = [0.22, 1, 0.36, 1] as const

const socialIcons: Record<SocialPlatform, typeof InstagramLogoIcon> = {
  instagram: InstagramLogoIcon,
  tiktok: TiktokLogoIcon,
  linkedin: LinkedinLogoIcon,
}

type MenuOverlayProps = {
  open: boolean
  onClose: (restoreFocus?: boolean) => void
  /** Centre of the Menu button: the panel grows out of it */
  origin: { x: number; y: number }
  content: SiteContent
  pathname: string
}

/**
 * Full-screen thick glass menu (spec s5, s7 MenuOverlay). Focus moves in and the
 * rest of the page is made inert; Esc closes; body scroll is locked.
 */
export function MenuOverlay({ open, onClose, origin, content, pathname }: MenuOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current

    const outside = Array.from(document.body.children).filter(
      (el) => el !== panel && !el.hasAttribute('inert'),
    )
    outside.forEach((el) => el.setAttribute('inert', ''))

    const root = document.documentElement
    const scrollbarWidth = window.innerWidth - root.clientWidth
    const previous = {
      overflow: root.style.overflow,
      paddingRight: document.body.style.paddingRight,
    }
    root.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbarWidth}px`

    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      outside.forEach((el) => el.removeAttribute('inert'))
      root.style.overflow = previous.overflow
      document.body.style.paddingRight = previous.paddingRight
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const radius =
    typeof window === 'undefined'
      ? 0
      : Math.hypot(
          Math.max(origin.x, window.innerWidth - origin.x),
          Math.max(origin.y, window.innerHeight - origin.y),
        )
  const clipClosed = `circle(0px at ${origin.x}px ${origin.y}px)`
  const clipOpen = `circle(${radius}px at ${origin.x}px ${origin.y}px)`
  const navigate = () => onClose(false)

  return (
    <MotionProvider>
      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id="site-menu"
            data-analytics-location="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 overflow-y-auto bg-canvas text-espresso"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: clipClosed }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, clipPath: clipOpen, transitionEnd: { clipPath: 'none' } }
            }
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: clipClosed }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: EASE }}
          >
            <div className="flex min-h-full flex-col">
              {/* Mirrors the header bar so Close sits exactly where Menu was */}
              <div className="border-b border-espresso/8">
                <div className="mx-auto flex h-(--header-h) w-full max-w-[calc(var(--container-header)+2*var(--gutter-x))] items-center justify-between gap-16 px-(--gutter-x)">
                  <Logo brand={content.brand} onClick={navigate} className="justify-start" />
                  <div className="flex items-center gap-8">
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => onClose()}
                      className="btn-surface flex h-(--tap-min) items-center gap-8 rounded-pill px-12 text-button md:px-16"
                    >
                      <XIcon aria-hidden size={20} weight="bold" />
                      <span className="sr-only md:not-sr-only">Close</span>
                    </button>
                    <Button href="/apply" onClick={navigate}>
                      <span className="md:hidden">Apply</span>
                      <span className="hidden md:inline">Apply to join</span>
                    </Button>
                  </div>
                </div>
              </div>

              <Container className="grid flex-1 content-center gap-64 py-64 lg:grid-cols-12 lg:items-end lg:gap-24">
                <nav aria-label="Site" className="lg:col-span-7">
                  <ul className="flex flex-col gap-4">
                    {content.menuLinks.map((link, index) => {
                      const current = isCurrentPath(pathname, link.href)
                      return (
                        <m.li
                          key={link.href}
                          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, ease: EASE, delay: 0.2 + index * 0.06 }}
                        >
                          <Link
                            href={link.href}
                            onClick={navigate}
                            aria-current={current ? 'page' : undefined}
                            className="inline-block py-4 text-h2 transition-colors duration-200 decoration-plum decoration-2 underline-offset-8 hover:text-plum aria-[current=page]:underline"
                          >
                            {link.label}
                          </Link>
                        </m.li>
                      )
                    })}
                  </ul>
                </nav>

                <m.div
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.35 }}
                  className="flex flex-col gap-32 lg:col-span-4 lg:col-start-9"
                >
                  <NextEventCard event={content.nextEvent} onNavigate={navigate} />

                  <ul className="-ml-12 flex">
                    {content.social.map((link) => {
                      const Icon = socialIcons[link.platform]
                      return (
                        <li key={link.platform}>
                          <a
                            href={link.href}
                            aria-label={`${link.label} ${link.handle}`}
                            className="inline-flex size-(--tap-min) items-center justify-center rounded-pill text-ink-muted transition-colors duration-200 hover:text-plum"
                          >
                            <Icon aria-hidden size={24} weight="light" />
                          </a>
                        </li>
                      )
                    })}
                  </ul>

                  <p className="text-h3 text-ink-muted">{content.tagline}</p>
                </m.div>
              </Container>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </MotionProvider>
  )
}

function NextEventCard({
  event,
  onNavigate,
}: {
  event: EventTeaser | null
  onNavigate: () => void
}) {
  return (
    <div className="card flex flex-col gap-12 p-24">
      {/* Labels on glass stay at 14 px or larger, so no eyebrow style here */}
      <p className="text-small font-medium text-plum">Next gathering</p>
      {event ? (
        <>
          <p className="text-h3">{event.title}</p>
          <p className="text-small">
            {formatEventDate(event.startDateTime)}
            <br />
            {event.venueName}, {event.city}
          </p>
          <Button href={event.href} variant="link" onClick={onNavigate} className="self-start">
            View event
          </Button>
        </>
      ) : (
        <>
          <p className="text-h3">Coming soon</p>
          <p className="text-small">
            Our next gathering is being planned. Join the newsletter to hear first.
          </p>
          <Button href="/events" variant="link" onClick={onNavigate} className="self-start">
            All events
          </Button>
        </>
      )}
    </div>
  )
}
