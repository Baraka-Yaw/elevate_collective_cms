'use client'

import { useEffect } from 'react'

const MAX_SHIFT_PX = 12

/**
 * Moves the specular highlight of interactive glass towards the pointer, by up to
 * 12 px (spec s4). One delegated listener for the whole page; desktop pointers
 * only, and off when reduced motion is set.
 */
export function GlassPointer() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    let active: HTMLElement | null = null
    let frame = 0

    const reset = (el: HTMLElement) => {
      el.style.removeProperty('--glass-hl-x')
      el.style.removeProperty('--glass-hl-y')
    }

    const onMove = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-glass-interactive]')
          : null

      if (active && active !== target) reset(active)
      active = target
      if (!target) return

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2 * MAX_SHIFT_PX
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2 * MAX_SHIFT_PX
        target.style.setProperty('--glass-hl-x', `${x.toFixed(1)}px`)
        target.style.setProperty('--glass-hl-y', `${y.toFixed(1)}px`)
      })
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
      if (active) reset(active)
    }
  }, [])

  return null
}
