import type { ComponentPropsWithoutRef, ElementType } from 'react'

import { cn } from '@/lib/cn'

type ContainerProps = {
  /** content = 1280 px, reading = 680 px, full = 100%; all with the s4 side margins */
  width?: 'content' | 'reading' | 'full'
  as?: ElementType
} & ComponentPropsWithoutRef<'div'>

export function Container({ width = 'content', as: Tag = 'div', className, ...rest }: ContainerProps) {
  return <Tag className={cn(`container-${width}`, className)} {...rest} />
}
