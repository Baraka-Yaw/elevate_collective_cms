'use client'

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'

// Section reveal (spec s4 Motion): fade in and move up 24 px when 20% visible,
// 700 ms, children staggered by 80 ms. Plain CSS transitions (see [data-reveal]
// in components.css), so no animation library ships with every page (spec s12).
// Content is hidden only once scripts run (html.js), and reduced motion shows
// everything at once.

type As = 'div' | 'ul' | 'ol' | 'li' | 'section'

type RevealProps = {
  children: ReactNode
  as?: As
  className?: string
  /** Stagger direct RevealItem children instead of revealing as one block */
  stagger?: boolean
}

/** Marks an element data-shown the first time enough of it is on screen. */
export function useRevealOnView<T extends HTMLElement>(amount = 0.2) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      el.dataset.shown = ''
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.shown = ''
          observer.disconnect()
        }
      },
      { threshold: amount },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [amount])
  return ref
}

export function Reveal({ children, as = 'div', className, stagger = false }: RevealProps) {
  const ref = useRevealOnView<HTMLElement>()
  const Component = as as ElementType
  return (
    <Component
      ref={ref}
      data-reveal={stagger ? undefined : ''}
      data-reveal-group={stagger ? '' : undefined}
      className={className}
    >
      {children}
    </Component>
  )
}

/** A child of <Reveal stagger>, revealed in sequence. */
export function RevealItem({
  children,
  as = 'div',
  className,
  glassInteractive,
}: Omit<RevealProps, 'stagger'> & {
  /** Glass whose sheen follows the pointer (GlassPointer) */
  glassInteractive?: boolean
}) {
  const Component = as as ElementType
  return (
    <Component
      data-reveal=""
      data-glass-interactive={glassInteractive || undefined}
      className={className}
    >
      {children}
    </Component>
  )
}
