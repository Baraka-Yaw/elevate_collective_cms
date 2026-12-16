import { Reveal } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'

type SectionHeadingProps = {
  eyebrow?: string | null
  title?: string | null
  /** The ground: dark ink heading on light, paper on dark */
  tone?: 'light' | 'dark'
  align?: 'start' | 'center'
  className?: string
}

/** Eyebrow label over a section heading (h2), revealed on scroll. */
export function SectionHeading({ eyebrow, title, tone = 'light', align = 'start', className }: SectionHeadingProps) {
  if (!eyebrow && !title) return null
  return (
    <Reveal className={cn('max-w-reading', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      {title && <h2 className={cn('text-h2', eyebrow && 'mt-12', tone === 'light' ? 'text-espresso' : 'text-paper')}>{title}</h2>}
    </Reveal>
  )
}
