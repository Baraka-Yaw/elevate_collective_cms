import type { Metadata } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'

import { AppliedEmail } from '@/components/apply/AppliedEmail'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Button } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Application received',
  robots: { index: false, follow: false },
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Application received ( /apply/thank-you ) — spec s6.8. */
export default async function ThankYouPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const firstName = typeof params.name === 'string' ? params.name.trim().slice(0, 50) : ''

  const payload = await getPayload({ config })
  const [settings, membership] = await Promise.all([
    payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: false }),
    payload.findGlobal({ slug: 'membershipPage', depth: 0, overrideAccess: false }),
  ])
  const cadence = settings.applicationReviewCadence || 'every month'
  const days = settings.responseTimeDays ?? 14
  // "What happens next": the joining steps after "Apply online" (Membership page)
  const next = (membership.howItWorks.steps ?? []).slice(1, 4)

  return (
    <Section tone="paper" className="min-h-[calc(100svh-var(--header-h))]">
      <AmbientField tone="paper" />
      <Container width="reading">
        <h1 className="text-h1 text-espresso">{firstName ? `Thank you, ${firstName}.` : 'Thank you.'}</h1>
        <p className="mt-24 text-body-l">
          We review applications {cadence}. You’ll hear from us at <AppliedEmail /> within {days} days.
        </p>

        {next.length > 0 && (
          <>
            <h2 className="mt-64 text-h3 text-espresso">What happens next</h2>
            <ol className="mt-24 flex flex-col gap-24">
              {next.map((step, index) => (
                <li key={step.id ?? step.title} className="grid grid-cols-[48px_1fr] gap-16 border-t border-gold/50 pt-24">
                  <span aria-hidden className="text-h3 text-mulberry tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-body-l text-plum">{step.title}</h3>
                    <p className="mt-4 text-body">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        <div className="mt-64 flex flex-wrap items-center gap-16">
          {settings.social?.instagram && (
            <Button href={settings.social.instagram} size="lg">
              Follow on Instagram
            </Button>
          )}
          <Button href="/stories" variant="link" tone="light">
            Read stories
          </Button>
        </div>
      </Container>
    </Section>
  )
}
