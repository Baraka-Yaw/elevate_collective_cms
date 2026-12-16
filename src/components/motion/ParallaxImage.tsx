import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * A slow vertical drift on the image as its chapter scrolls past (spec s6.4).
 * A CSS scroll-driven animation (.parallax in components.css): desktop only, still
 * when reduced motion is set or the browser lacks scroll timelines, and no
 * JavaScript at all. The child fills the frame.
 */
export function ParallaxImage({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn('parallax relative overflow-hidden', className)} style={style}>
      <div className="parallax__layer absolute inset-0">{children}</div>
    </div>
  )
}
