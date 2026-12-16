import config from '@payload-config'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { ApplyBand } from '@/components/content/ApplyBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { FAQAccordion } from '@/components/content/FAQAccordion'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TAGS } from '@/hooks/revalidate'
import { plainText, type LexicalDocument } from '@/lib/rich-text'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export const metadata: Metadata = pageMetadata({ title: 'FAQ', description: DESCRIPTIONS.faq, path: '/faq' })

const CATEGORIES = [
  { label: 'Membership', value: 'membership' },
  { label: 'Events', value: 'events' },
  { label: 'Community', value: 'community' },
  { label: 'Privacy', value: 'privacy' },
] as const

const getFaqs = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'faqs', overrideAccess: false, depth: 0, pagination: false, sort: 'order' })
    return docs
  },
  ['faqs-all'],
  { tags: [TAGS.faqs] },
)

/** FAQ ( /faq ) — spec s6.10: every question, grouped by category, with FAQPage data. */
export default async function FaqPage() {
  const faqs = await getFaqs()
  const groups = CATEGORIES.map((category) => ({
    ...category,
    items: faqs.filter((faq) => faq.category === category.value),
  })).filter((group) => group.items.length > 0)

  const structuredData = {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: plainText(faq.answer as unknown as LexicalDocument) },
    })),
  }

  return (
    <>
      <Section tone="paper" spacing="none" className="pt-160 pb-(--section-y)">
        <AmbientField tone="paper" intensity="low" />
        <Container className="grid gap-64 lg:grid-cols-12 lg:gap-24">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-(--header-clearance)">
              <Eyebrow>FAQ</Eyebrow>
              <h1 className="mt-16 text-h1 text-espresso">Questions, answered.</h1>
              {groups.length > 1 && (
                <nav aria-label="FAQ categories" className="mt-32">
                  <ul className="flex flex-wrap gap-x-24 gap-y-8 lg:flex-col">
                    {groups.map((group) => (
                      <li key={group.value}>
                        <a href={`#${group.value}`} className="text-body text-plum underline decoration-gold underline-offset-4">
                          {group.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              <div className="mt-32 flex flex-col items-start gap-8">
                <p className="text-body">Still wondering?</p>
                <Button href="/contact" variant="link" tone="light">
                  Contact us
                </Button>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-64 lg:col-span-7 lg:col-start-6">
            {groups.length === 0 && (
              <p className="text-small text-mulberry">[PLACEHOLDER] Add FAQs in the CMS. They appear here, grouped by category.</p>
            )}
            {groups.map((group) => (
              <Reveal key={group.value}>
                <h2 id={group.value} className="scroll-mt-(--header-clearance) text-h2 text-espresso">
                  {group.label}
                </h2>
                <div className="mt-24">
                  <FAQAccordion
                    group={`faq-${group.value}`}
                    items={group.items.map((faq) => ({
                      id: faq.id,
                      question: faq.question,
                      answer: faq.answer as unknown as SerializedEditorState,
                    }))}
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
      {faqs.length > 0 && <JsonLd data={structuredData} />}
      <ApplyBand />
    </>
  )
}
