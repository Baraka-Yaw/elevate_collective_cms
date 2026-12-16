import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import type { MediaValue } from '@/lib/media'

type BenefitPanelProps = {
  image: MediaValue
  eyebrow: string
  title: string
  body: string
  link?: { label: string; href: string }
  /** Image on the right; alternate panels to build the editorial rhythm */
  reverse?: boolean
  id?: string
}

/** One "Everything membership includes" panel (spec s6.3, s7). */
export function BenefitPanel({ image, eyebrow, title, body, link, reverse = false, id }: BenefitPanelProps) {
  return (
    <Reveal className="grid items-center gap-32 lg:grid-cols-12 lg:gap-24">
      <ResponsiveImage
        image={image}
        sizes="half"
        ratio="3/2"
        className={cn('rounded-glass lg:col-span-6 lg:row-start-1', reverse ? 'lg:col-start-7' : 'lg:col-start-1')}
      />
      <div
        id={id}
        className={cn(
          'flex flex-col gap-16 lg:col-span-5 lg:row-start-1',
          reverse ? 'lg:col-start-1' : 'lg:col-start-8',
        )}
      >
        <Eyebrow>{eyebrow}</Eyebrow>
        <h3 className="text-h3 text-espresso">{title}</h3>
        <p className="text-body-l">{body}</p>
        {link && (
          <Button href={link.href} variant="link" tone="light" className="self-start">
            {link.label}
          </Button>
        )}
      </div>
    </Reveal>
  )
}
