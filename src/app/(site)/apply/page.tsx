import type { Metadata } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'

import { ApplyForm } from '@/components/apply/ApplyForm'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export const metadata: Metadata = pageMetadata({ title: 'Apply to join', description: DESCRIPTIONS.apply, path: '/apply' })

/** Apply ( /apply ) — spec s6.8 and s8: the three-step application on the paper field. */
export default async function ApplyPage() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: false })
  const industries = (settings.industries ?? []).map((item) => item.label)

  return (
    <Section tone="paper" spacing="compact" className="min-h-[calc(100svh-var(--header-h))]">
      <AmbientField tone="paper" />
      <Container width="reading">
        <Eyebrow>Membership application</Eyebrow>
        <h1 className="mt-16 text-h1 text-espresso">Apply to join</h1>
        <p className="mt-24 text-body-l">
          {settings.applyBand.line} It takes about five minutes.
        </p>
        <div className="mt-48">
          <ApplyForm industries={industries} turnstileSiteKey={process.env.TURNSTILE_SITE_KEY} />
        </div>
      </Container>
    </Section>
  )
}
