import config from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { ContactForm } from '@/components/contact/ContactForm'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export const metadata: Metadata = pageMetadata({ title: 'Contact', description: DESCRIPTIONS.contact, path: '/contact' })

/** Contact ( /contact ) — spec s6.9: details on the left, the form on the right. */
export default async function ContactPage() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0, overrideAccess: false })
  const social = [
    ['Instagram', settings.social?.instagram],
    ['TikTok', settings.social?.tiktok],
    ['LinkedIn', settings.social?.linkedin],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]))

  return (
    <Section tone="paper" spacing="none" className="pt-160 pb-(--section-y)">
      <AmbientField tone="paper" intensity="low" />
      <Container className="grid gap-64 lg:grid-cols-12 lg:gap-24">
        <div className="lg:col-span-5">
          <Eyebrow>Contact</Eyebrow>
          <h1 className="mt-16 text-display-l text-plum">Let’s talk.</h1>
          <dl className="mt-48 flex flex-col gap-24 text-body">
            <div>
              <dt className="text-small text-mulberry">Email</dt>
              <dd className="mt-4">
                {settings.contactEmail ? (
                  <a href={`mailto:${settings.contactEmail}`} className="text-plum underline decoration-gold underline-offset-4">
                    {settings.contactEmail}
                  </a>
                ) : (
                  <span className="text-mulberry">[PLACEHOLDER] contact email (Site settings)</span>
                )}
              </dd>
            </div>
            {settings.city && (
              <div>
                <dt className="text-small text-mulberry">City</dt>
                <dd className="mt-4">{settings.city}</dd>
              </div>
            )}
            {social.length > 0 && (
              <div>
                <dt className="text-small text-mulberry">Elsewhere</dt>
                <dd className="mt-4 flex flex-wrap gap-x-24 gap-y-8">
                  {social.map(([label, href]) => (
                    <a key={label} href={href} className="text-plum underline decoration-gold underline-offset-4">
                      {label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
          <div className="mt-48 border-t border-mauve/40 pt-24">
            <p className="text-body">For membership, please apply instead.</p>
            <Button href="/apply" variant="link" tone="light" className="mt-8">
              Apply to join
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="sr-only">Send a message</h2>
          <ContactForm turnstileSiteKey={process.env.TURNSTILE_SITE_KEY} />
        </div>
      </Container>
    </Section>
  )
}
