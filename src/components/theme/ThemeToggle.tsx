'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { MoonIcon, SunIcon } from '@phosphor-icons/react/dist/ssr'

import { cn } from '@/lib/cn'

/** Where the visitor's choice is kept. Read before paint by the script in the site layout. */
export const THEME_KEY = 'elevate-theme'

type Theme = 'light' | 'dark'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

/**
 * Light / dark switch. The first visit follows the system setting (and keeps
 * following it); once the visitor picks, their choice is remembered.
 */
export function ThemeToggle({ className }: { className?: string }) {
  // Server render: light, then the real theme once mounted (no hydration mismatch)
  const theme = useSyncExternalStore(subscribe, currentTheme, () => 'light' as Theme)
  const dark = theme === 'dark'

  // Follow system changes until the visitor makes their own choice
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const onChange = () => {
      if (!storedTheme()) document.documentElement.dataset.theme = query.matches ? 'dark' : 'light'
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next: Theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Private browsing: the switch still works for this visit
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark mode"
      data-glass-interactive
      className={cn('btn-surface grid size-(--tap-min) shrink-0 place-items-center rounded-pill', className)}
    >
      <MoonIcon aria-hidden size={20} weight="bold" className="theme-icon-moon" />
      <SunIcon aria-hidden size={20} weight="bold" className="theme-icon-sun" />
    </button>
  )
}
