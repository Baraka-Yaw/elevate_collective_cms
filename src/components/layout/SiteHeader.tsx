'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { ListIcon } from '@phosphor-icons/react/dist/ssr'

import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { Button } from '@/components/ui/Button'
import { isCurrentPath } from '@/lib/format'
import type { SiteContent } from '@/lib/site-content'

const COMPACT_AFTER_PX = 80
const HIDE_AFTER_PX = 160

// The menu's code loads when someone reaches for the button, not with every page (spec s12)
const loadMenu = () => import('@/components/layout/MenuOverlay').then((mod) => mod.MenuOverlay)
const MenuOverlay = dynamic(loadMenu)

/**
 * Site header (spec s5, s7; clean layout chosen 2026-12-10): a full-width bar with
 * the logo left, inline links centred (≥ 1024 px), and Apply on the right. The Menu
 * button shows on phones and tablets only (below 1024 px), where the links don't fit.
 * A hairline appears after 80 px of scroll; it hides on scroll down and returns on
 * scroll up.
 */
export function SiteHeader({ content }: { content: SiteContent }) {
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const [menuOrigin, setMenuOrigin] = useState({ x: 0, y: 0 })
  // Stays mounted after the first open, so closing can animate
  const [menuUsed, setMenuUsed] = useState(false)
  const menuOpen = menuPath === pathname

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      setCompact(y > COMPACT_AFTER_PX)
      if (Math.abs(y - lastY) > 4) {
        const scrollingDown = y > lastY
        setHidden(scrollingDown && y > HIDE_AFTER_PX && !header.matches(':focus-within'))
        lastY = y
      } else if (y <= HIDE_AFTER_PX) {
        setHidden(false)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  const openMenu = () => {
    const rect = menuButtonRef.current?.getBoundingClientRect()
    if (rect) setMenuOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    startTransition(() => {
      setMenuUsed(true)
      setMenuPath(pathname)
    })
  }

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuPath(null)
    if (restoreFocus) requestAnimationFrame(() => menuButtonRef.current?.focus())
  }, [])

  return (
    <>
      <header
        ref={headerRef}
        id="site-header"
        data-tone="light"
        data-hidden={hidden || undefined}
        data-compact={compact || undefined}
        data-menu-open={menuOpen || undefined}
        data-analytics-location="header"
        className="site-header fixed inset-x-0 top-0 z-40"
      >
        {/* Clean layout: logo left, links centred (≥ 1024 px), Apply right; Menu only below 1024 px; a hairline appears once scrolled */}
        <div
          data-header-pill
          className="mx-auto flex h-(--header-h) w-full max-w-[calc(var(--container-header)+2*var(--gutter-x))] items-center justify-between gap-16 px-(--gutter-x)"
        >
          {/* Narrow phones: the monogram alone, so the theme switch, Menu and Apply fit */}
          <Logo brand={content.brand} className="justify-start" wordmarkClassName="max-[459px]:hidden" />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-4 whitespace-nowrap">
              {content.headerLinks.map((link) => {
                const current = isCurrentPath(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={current ? 'page' : undefined}
                      className="inline-flex h-(--tap-min) items-center rounded-pill px-12 text-small text-ink-muted transition-colors duration-200 hover:text-espresso aria-[current=page]:font-medium aria-[current=page]:text-espresso"
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-8">
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={openMenu}
              onPointerEnter={loadMenu}
              onFocus={loadMenu}
              data-glass-interactive
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="btn-surface flex h-(--tap-min) items-center gap-8 rounded-pill px-12 text-button md:px-16 lg:hidden"
            >
              <ListIcon aria-hidden size={20} weight="bold" />
              <span className="sr-only md:not-sr-only">Menu</span>
            </button>
            <Button href="/apply">
              <span className="md:hidden">Apply</span>
              <span className="hidden md:inline">Apply to join</span>
            </Button>
          </div>
        </div>
      </header>

      {menuUsed && (
        <MenuOverlay
          open={menuOpen}
          onClose={closeMenu}
          origin={menuOrigin}
          content={content}
          pathname={pathname}
        />
      )}
    </>
  )
}
