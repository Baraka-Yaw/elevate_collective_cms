import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type StatementProps = {
  text: ReactNode
  align?: 'center' | 'start'
  /** The ground: plum text on light, paper on dark */
  tone?: 'light' | 'dark'
  as?: ElementType
  children?: ReactNode
  className?: string
}

/** A large Outfit Light sentence with a gold rule (spec s7). Children render under the rule. */
export function Statement({ text, align = 'center', tone = 'light', as: Tag = 'p', children, className }: StatementProps) {
  const centred = align === 'center'
  return (
    <div className={cn('max-w-manifesto', centred && 'mx-auto text-center', className)}>
      <Tag className={cn('text-h1', tone === 'light' ? 'text-espresso' : 'text-paper')}>{text}</Tag>
      {children && <div className="mt-32">{children}</div>}
    </div>
  )
}
