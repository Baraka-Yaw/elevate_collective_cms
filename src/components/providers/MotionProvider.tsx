'use client'

import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Loads only the animation features we use, and honours reduced motion. Each
 * component that animates with Motion wraps itself in this, so the library ships
 * only with the pages (or the lazily loaded menu) that need it (spec s12).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
