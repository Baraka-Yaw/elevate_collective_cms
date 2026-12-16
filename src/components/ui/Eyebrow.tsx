import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type EyebrowProps = {
  children: ReactNode
  /** The ground it sits on: gold on dark grounds, muted ink on light */
  tone?: 'dark' | 'light'
  as?: ElementType
  className?: string
}

/** Small section label in sentence case, above a heading (clean layout). */
export function Eyebrow({ children, tone = 'light', as: Tag = 'p', className }: EyebrowProps) {
  return (
    <Tag className={cn('text-eyebrow', tone === 'dark' ? 'text-gold' : 'text-ink-muted', className)}>
      {children}
    </Tag>
  )
}
