import type { Metadata } from 'next'

import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Button } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'You’re subscribed', robots: { index: false, follow: false } }

/** Where Brevo sends people after they confirm their newsletter subscription. */
export default function NewsletterConfirmedPage() {
  return (
    <Section tone="paper" spacing="none" className="min-h-[70svh] pt-160 pb-(--section-y)">
      <AmbientField tone="paper" />
      <Container width="reading">
        <h1 className="text-h1 text-espresso">You’re subscribed.</h1>
        <p className="mt-24 text-body-l">Thank you for confirming. You’ll hear about new gatherings and stories first.</p>
        <div className="mt-48 flex flex-wrap gap-16">
          <Button href="/events">See upcoming events</Button>
          <Button href="/stories" variant="link" tone="light">
            Read stories
          </Button>
        </div>
      </Container>
    </Section>
  )
}
