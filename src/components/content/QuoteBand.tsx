import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import type { MediaValue } from '@/lib/media'

type QuoteBandProps = {
  quote: string
  attribution?: string
  /** Kept for the CMS field; the clean quote band is text only */
  background?: MediaValue
}

/** A large centred quote on a lighter band (spec s7; clean layout). */
export function QuoteBand({ quote, attribution }: QuoteBandProps) {
  return (
    <section data-header-tone="light" className="bg-surface py-(--section-y-compact)">
      <Container>
        <Reveal as="div" className="mx-auto max-w-manifesto text-center">
          <figure>
            <blockquote className="text-quote text-espresso">
              <p>“{quote}”</p>
            </blockquote>
            {attribution && <figcaption className="mt-24 text-small text-ink-muted">{attribution}</figcaption>}
          </figure>
        </Reveal>
      </Container>
    </section>
  )
}
