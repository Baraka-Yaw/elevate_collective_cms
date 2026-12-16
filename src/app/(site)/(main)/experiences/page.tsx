import type { Metadata } from 'next'
import Link from 'next/link'

import { ApplyBand } from '@/components/content/ApplyBand'
import { EventRow } from '@/components/content/EventRow'
import { PageHero } from '@/components/content/PageHero'
import { SectionHeading } from '@/components/content/SectionHeading'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { ParallaxImage } from '@/components/motion/ParallaxImage'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { getExperiencesData } from '@/lib/pages'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getExperiencesData()
  return pageMetadata({
    title: 'Experiences',
    description: DESCRIPTIONS.experiences,
    path: '/experiences',
    seo: page.seo,
  })
}

// Lists upcoming events. A literal for Next.js; matches EVENTS_REFRESH_SECONDS in lib/pages.ts.
export const revalidate = 300

/** Experiences ( /experiences ) — spec s6.4. */
export default async function ExperiencesPage() {
  const { page, events } = await getExperiencesData()
  const { hero, chapters, formats } = page

  return (
    <>
      {/* 1 · Hero */}
      <PageHero
        promoBanner={hero?.showPromoBanner}
        promoLink={hero?.promoLink}
        promoWidth={hero?.promoWidth}
        promoHeight={hero?.promoHeight}
        promoShowButtons={hero?.promoShowButtons}
        title={hero?.headline}
        pageName="Experiences"
        image={hero?.image}
        height="tall"
        actions={
          <Button href="/events" size="lg">
            See upcoming events
          </Button>
        }
      />

      {/* 2 · The Journey in depth: five chapters, alternating sides */}
      <Section tone="paper" grain>
        <Container className="flex flex-col gap-96 lg:gap-160">
          <h2 className="sr-only">The journey</h2>
          {(chapters?.items ?? []).map((chapter, index) => {
            const reverse = index % 2 === 1
            return (
              <Reveal
                key={chapter.id ?? chapter.title}
                className="grid items-center gap-32 lg:grid-cols-12 lg:gap-24"
              >
                <ParallaxImage
                  className={cn(
                    'rounded-glass lg:col-span-7 lg:row-start-1',
                    reverse ? 'lg:col-start-6' : 'lg:col-start-1',
                  )}
                  style={{ aspectRatio: '3/2' }}
                >
                  <ResponsiveImage image={chapter.image} sizes="wide" />
                </ParallaxImage>
                <div
                  className={cn(
                    'lg:col-span-4 lg:row-start-1',
                    reverse ? 'lg:col-start-1' : 'lg:col-start-9',
                  )}
                >
                  <span aria-hidden className="text-numeral text-plum tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-16 text-h2 text-espresso">{chapter.title}</h3>
                  <p className="mt-24 text-body-l">{chapter.text}</p>
                </div>
              </Reveal>
            )
          })}
        </Container>
      </Section>

      {/* 3 · Formats: named, photographed, one line each */}
      <Section tone="beige" grain>
        <Container>
          <SectionHeading eyebrow={formats.eyebrow} title={formats.heading} />
          <Reveal as="ul" stagger className="mt-48 grid gap-24 md:grid-cols-2 lg:grid-cols-4">
            {(formats.items ?? []).map((format) => {
              const body = (
                <>
                  <ResponsiveImage
                    image={format.image}
                    sizes="card"
                    ratio="4/5"
                    className="media-zoom rounded-card"
                  />
                  <h3 className="mt-24 text-h3 text-espresso">{format.title}</h3>
                  <p className="mt-8 text-body">{format.text}</p>
                </>
              )
              return (
                <RevealItem as="li" key={format.id ?? format.title}>
                  {format.href ? (
                    <Link href={format.href} className="group block">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </RevealItem>
              )
            })}
          </Reveal>
        </Container>
      </Section>

      {/* 4 · Upcoming events */}
      <Section tone="paper">
        <Container>
          <SectionHeading eyebrow={page.events.eyebrow} title={page.events.heading} />
          <div className="mt-48">
            <EventRow events={events} comingSoonHref="/events" />
          </div>
          <div className="mt-48">
            <Button href="/events" variant="link" tone="light">
              All events
            </Button>
          </div>
        </Container>
      </Section>

      {/* 5 · Apply band */}
      <ApplyBand />
    </>
  )
}
