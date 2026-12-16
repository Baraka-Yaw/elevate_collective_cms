import type { Metadata } from 'next'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { ApplyBand } from '@/components/content/ApplyBand'
import { PageHero } from '@/components/content/PageHero'
import { RichText } from '@/components/content/RichText'
import { SectionHeading } from '@/components/content/SectionHeading'
import { Statement } from '@/components/content/Statement'
import { TeamCard } from '@/components/content/TeamCard'
import { ValuesList } from '@/components/content/ValuesList'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { getAboutData } from '@/lib/pages'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getAboutData()
  return pageMetadata({
    title: 'About',
    description: DESCRIPTIONS.about,
    path: '/about',
    seo: page.seo,
  })
}

/** About ( /about ) — spec s6.2. */
export default async function AboutPage() {
  const { page, team } = await getAboutData()
  const { hero, story, missionVision, promise, values, personality } = page
  const words = personality?.words ?? []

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
        pageName="About"
        image={hero.image}
        height="tall"
      />

      {/* 2 · Our story: 680 px text column beside a sticky image */}
      <Section tone="paper" grain>
        <Container className="grid gap-48 lg:grid-cols-12 lg:gap-24">
          <div className="lg:col-span-6">
            <Reveal>
              <Eyebrow>Our story</Eyebrow>
              <p className="mt-24 text-h3 text-espresso">{story.openingLine}</p>
            </Reveal>
            <RichText
              data={story.body as SerializedEditorState | null}
              className="mt-32 max-w-reading"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="lg:sticky lg:top-(--header-clearance)">
              <ResponsiveImage
                image={story.image}
                sizes="portrait"
                ratio="4/5"
                className="rounded-glass"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* 3 · Mission & Vision: approved wording, verbatim */}
      <Section tone="beige" grain>
        <Container>
          <Reveal as="div" stagger className="grid gap-64 lg:grid-cols-2 lg:gap-96">
            {[
              [missionVision.missionEyebrow, missionVision.mission],
              [missionVision.visionEyebrow, missionVision.vision],
            ].map(([eyebrow, text]) => (
              <RevealItem key={eyebrow}>
                <Eyebrow as="h2">{eyebrow}</Eyebrow>
                <span aria-hidden className="rule-gold mt-24" />
                <p className="mt-32 text-quote text-plum">{text}</p>
              </RevealItem>
            ))}
          </Reveal>
        </Container>
      </Section>

      {/* 4 · Brand promise on the paper ambient field */}
      <Section tone="paper">
        <AmbientField tone="paper" />
        <Container>
          <Reveal>
            <Statement text={promise.statement} />
          </Reveal>
        </Container>
      </Section>

      {/* 5 · Values: numbered, 2 columns on desktop */}
      <Section tone="paper" spacing="compact">
        <Container>
          <SectionHeading eyebrow={values.eyebrow} title={values.heading} />
          <div className="mt-64">
            <ValuesList values={values.items ?? []} />
          </div>
        </Container>
      </Section>

      {/* 6 · Personality: one line, gold middots */}
      {words.length > 0 && (
        <Section tone="beige" spacing="compact">
          <Container>
            <h2 className="sr-only">Our personality</h2>
            <Reveal>
              <p className="text-center text-h2 text-espresso">
                {words.map((item, index) => (
                  <span key={item.id ?? item.word} className="inline-block">
                    {index > 0 && (
                      <span aria-hidden className="mx-12 text-gold-deep">
                        ·
                      </span>
                    )}
                    {item.word}
                  </span>
                ))}
              </p>
            </Reveal>
          </Container>
        </Section>
      )}

      {/* 7 · Founders & team (People, type Team) on the paper field for the glass cards */}
      <Section tone="paper">
        <AmbientField tone="paper" intensity="low" />
        <Container>
          <SectionHeading eyebrow={page.team.eyebrow} title={page.team.heading} />
          {team.length > 0 ? (
            <Reveal
              as="ul"
              stagger
              className="mt-48 grid grid-cols-1 gap-24 md:grid-cols-2 lg:grid-cols-4"
            >
              {team.map((person) => (
                <RevealItem as="li" key={person.id}>
                  <TeamCard
                    photo={person.photo}
                    name={person.name}
                    role={person.role}
                    bio={person.bio}
                    linkedin={person.linkedinUrl}
                  />
                </RevealItem>
              ))}
            </Reveal>
          ) : (
            <p className="mt-48 text-small text-mulberry">
              [PLACEHOLDER] Add team members in the CMS under People, with type Team.
            </p>
          )}
        </Container>
      </Section>

      {/* 8 · Apply band */}
      <ApplyBand />
    </>
  )
}
