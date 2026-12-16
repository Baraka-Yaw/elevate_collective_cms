import type { Metadata } from 'next'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { ApplyBand } from '@/components/content/ApplyBand'
import { BenefitPanel } from '@/components/content/BenefitPanel'
import { FAQAccordion } from '@/components/content/FAQAccordion'
import { PageHero } from '@/components/content/PageHero'
import { SectionHeading } from '@/components/content/SectionHeading'
import { Statement } from '@/components/content/Statement'
import { Testimonials } from '@/components/content/Testimonials'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { toTestimonialCard } from '@/lib/cards'
import { getMembershipData } from '@/lib/pages'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getMembershipData()
  return pageMetadata({
    title: 'Membership',
    description: DESCRIPTIONS.membership,
    path: '/membership',
    seo: page.seo,
  })
}

/** Membership ( /membership ) — spec s6.3, modelled on Chief's membership page. */
export default async function MembershipPage() {
  const { page, testimonials, faqs } = await getMembershipData()
  const { hero, insight, benefits, audience, howItWorks, fee, faq } = page
  const voices = testimonials.map(toTestimonialCard)

  return (
    <>
      {/* 1 · Hero */}
      <PageHero
        promoBanner={hero.showPromoBanner}
        promoLink={hero.promoLink}
        promoWidth={hero.promoWidth}
        promoHeight={hero.promoHeight}
        promoShowButtons={hero.promoShowButtons}
        eyebrow={hero.eyebrow}
        title={hero.headline}
        pageName="Membership"
        subtitle={hero.subhead}
        image={hero.media}
        height="tall"
        actions={
          <>
            <Button href="/apply" size="lg">
              Apply to join
            </Button>
            <Button href="#how-it-works" variant="secondary" size="lg">
              How it works
            </Button>
          </>
        }
      />

      {/* 2 · The insight, then 3 · everything membership includes (panels alternate sides).
          One section: the insight sets up the benefits. */}
      <Section tone="paper" grain>
        <Container>
          <Reveal>
            <Statement text={insight.statement} as="h2">
              <p className="mx-auto max-w-reading text-body-l">{insight.body}</p>
            </Statement>
          </Reveal>
          <SectionHeading eyebrow={benefits.eyebrow} title={benefits.heading} className="mt-160" />
          <div className="mt-64 flex flex-col gap-96 lg:gap-128">
            {(benefits.panels ?? []).map((panel, index) => (
              <BenefitPanel
                key={panel.id ?? panel.title}
                id={`benefit-${index + 1}`}
                image={panel.image}
                eyebrow={panel.eyebrow}
                title={panel.title}
                body={panel.body}
                link={
                  panel.linkLabel && panel.linkHref
                    ? { label: panel.linkLabel, href: panel.linkHref }
                    : undefined
                }
                reverse={index % 2 === 1}
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* 4 · Who it's for */}
      <Section tone="beige" grain>
        <Container>
          <SectionHeading eyebrow={audience.eyebrow} title={audience.heading} />
          <Reveal as="ul" stagger className="mt-48 grid gap-24 md:grid-cols-2 lg:grid-cols-4">
            {(audience.segments ?? []).map((segment) => (
              <RevealItem as="li" key={segment.id ?? segment.title} className="card p-32">
                <h3 className="text-h3 text-espresso">{segment.title}</h3>
                <p className="mt-12 text-body">{segment.text}</p>
              </RevealItem>
            ))}
          </Reveal>
          <Reveal>
            <p className="mt-48 text-body-l text-plum">{audience.closingLine}</p>
          </Reveal>
        </Container>
      </Section>

      {/* 5 · How joining works */}
      <Section tone="paper" id="how-it-works" className="scroll-mt-(--header-clearance)">
        <Container>
          <SectionHeading eyebrow={howItWorks.eyebrow} title={howItWorks.heading} />
          <Reveal
            as="ol"
            stagger
            className="mt-64 grid gap-48 md:grid-cols-2 lg:grid-cols-4 lg:gap-24"
          >
            {(howItWorks.steps ?? []).map((step, index) => (
              <RevealItem
                as="li"
                key={step.id ?? step.title}
                className="border-t border-gold/50 pt-24"
              >
                <span aria-hidden className="text-numeral text-plum tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-16 text-h3 text-espresso">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-8 text-body">{step.text}</p>
              </RevealItem>
            ))}
          </Reveal>
          <div className="mt-64">
            <Button href="/apply" size="lg">
              Apply to join
            </Button>
          </div>
        </Container>
      </Section>

      {/* 6 · Member voices: hidden until 3 real quotes exist */}
      {voices.length > 0 && (
        <Section tone="paper" spacing="compact">
          <AmbientField tone="paper" intensity="low" />
          <Container>
            <Testimonials items={voices} />
          </Container>
        </Section>
      )}

      {/* 7 · Membership fee: hidden at launch, one quiet line if introduced */}
      {fee?.show && fee.line && (
        <Section tone="paper" spacing="compact">
          <Container>
            <p className="text-center text-body-l text-plum">{fee.line}</p>
          </Container>
        </Section>
      )}

      {/* 8 · FAQ (membership questions) */}
      <Section tone="beige">
        <AmbientField tone="paper" intensity="low" />
        <Container className="grid gap-48 lg:grid-cols-12 lg:gap-24">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow={faq.eyebrow} title={faq.heading} />
            <div className="mt-32">
              <Button href="/faq" variant="link" tone="light">
                All questions
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {faqs.length > 0 ? (
              <FAQAccordion
                group="membership-faq"
                items={faqs.map((item) => ({
                  id: item.id,
                  question: item.question,
                  answer: item.answer as unknown as SerializedEditorState,
                }))}
              />
            ) : (
              <p className="text-small text-mulberry">
                [PLACEHOLDER] Add FAQs in the CMS with the Membership category.
              </p>
            )}
          </div>
        </Container>
      </Section>

      {/* 9 · Apply band */}
      <ApplyBand />
    </>
  )
}
