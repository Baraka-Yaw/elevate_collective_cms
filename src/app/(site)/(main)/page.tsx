import { StoryCard } from '@/components/cards/StoryCard'
import { ApplyBand } from '@/components/content/ApplyBand'
import { ChannelTile, type ChannelPlatform } from '@/components/content/ChannelTile'
import { DifferenceList } from '@/components/content/DifferenceList'
import { EventRow } from '@/components/content/EventRow'
import { JourneySteps } from '@/components/content/JourneySteps'
import { QuoteBand } from '@/components/content/QuoteBand'
import { SectionHeading } from '@/components/content/SectionHeading'
import { SplitFeature } from '@/components/content/SplitFeature'
import { StatTile } from '@/components/content/StatTile'
import { Statement } from '@/components/content/Statement'
import { Testimonials } from '@/components/content/Testimonials'
import { AmbientField } from '@/components/glass/AmbientField'
import { HomeHero } from '@/components/home/HomeHero'
import { PromoBanner } from '@/components/home/PromoBanner'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import type { VideoSource } from '@/components/media/HeroVideo'
import { ResponsiveImage, mediaSrc } from '@/components/media/ResponsiveImage'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { toStoryCard, toTestimonialCard } from '@/lib/cards'
import { asMedia, type MediaValue } from '@/lib/media'
import type { Metadata } from 'next'

import { getHomeData } from '@/lib/home'
import { SITE_TAGLINE, pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

// Upcoming events roll over to past on their own schedule. Must be a literal for
// Next.js; keep it in step with HOME_REFRESH_SECONDS in lib/home.ts.
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const { home } = await getHomeData()
  return {
    ...pageMetadata({
      title: home.hero.headline || SITE_TAGLINE,
      description: DESCRIPTIONS.home,
      path: '/',
      seo: home.seo,
    }),
    // The home title stands alone, without the " — Elevate Collective" suffix
    title: {
      absolute: home.seo?.title || `Elevate Collective — ${home.hero.headline || SITE_TAGLINE}`,
    },
  }
}

/** A video upload as <source> entries; nothing for a photo or an empty field */
function videoSources(value: MediaValue): VideoSource[] {
  const media = asMedia(value)
  return media?.url && media.mimeType?.startsWith('video/')
    ? [{ src: mediaSrc(media.url), type: media.mimeType }]
    : []
}

/** One quiet link or button closes each major section (spec s3, Rotary). */
function SectionLink({
  href,
  children,
  tone = 'light',
}: {
  href: string
  children: string
  tone?: 'light' | 'dark'
}) {
  return (
    <div className="mt-48">
      <Button href={href} variant="link" tone={tone}>
        {children}
      </Button>
    </div>
  )
}

/** Home ( / ) — spec s6.1: a cinematic introduction that previews each area and links out. */
export default async function HomePage() {
  const { home, channels, social, events, stories, testimonials } = await getHomeData()
  const {
    hero,
    manifesto,
    difference,
    journey,
    membership,
    findYourPlace,
    numbers,
    quote,
    community,
  } = home

  const voices = testimonials.map(toTestimonialCard)
  const stats = numbers?.enabled ? (numbers.stats ?? []) : []
  const channelHref: Record<ChannelPlatform, string> = {
    // Members only: never the invite link (spec s6.7)
    whatsapp: '/apply',
    instagram: social.instagram ?? '/community',
    tiktok: social.tiktok ?? '/community',
    linkedin: social.linkedin ?? '/community',
  }

  // The promo banner can play the hero's Video (a lighter Mobile video on phones)
  const heroVideo = {
    sources: videoSources(hero.video),
    mobileSources: videoSources(hero.videoMobile),
  }

  // Never both: the banner shows the Poster only, the video plays the Video over it
  const heroMode = hero.heroMode ?? 'standard'

  const heroActions = (
    <>
      <Button href="/apply" size="lg">
        Apply to join
      </Button>
      <Button href="/about" variant="secondary" size="lg">
        {hero.secondaryLabel}
      </Button>
    </>
  )

  return (
    <>
      {/* 1 · Hero: Home › Hero › "Hero" picks the usual hero, the promo banner, or the promo video */}
      {heroMode !== 'standard' && hero.poster ? (
        <PromoBanner
          image={hero.poster}
          video={heroMode === 'video' && heroVideo.sources.length ? heroVideo : undefined}
          href={hero.promoLink}
          width={hero.promoWidth}
          height={hero.promoHeight}
          showButtons={hero.promoShowButtons}
          title={hero.headline || SITE_TAGLINE}
          actions={heroActions}
        />
      ) : (
        <HomeHero
          eyebrow={hero.eyebrow}
          title={hero.headline}
          fallbackTitle={SITE_TAGLINE}
          subtitle={hero.subhead}
          steps={(journey.steps ?? []).map((step) => step.title)}
          benefits={(membership.benefitWords ?? []).map((item) => item.word)}
          nextEvent={
            events[0]
              ? {
                  title: events[0].title,
                  startDateTime: events[0].startDateTime,
                  city: events[0].city,
                }
              : null
          }
          whatsappRole={channels.find((channel) => channel.platform === 'whatsapp')?.role}
          actions={heroActions}
        />
      )}

      {/* 2 · Manifesto */}
      <Section tone="paper" grain id="manifesto" className="scroll-mt-(--header-clearance)">
        <Container>
          <Reveal>
            <Statement text={manifesto.statement} as="h2">
              <p className="mx-auto max-w-reading text-body-l">{manifesto.line}</p>
              <SectionLink href="/about">{manifesto.linkLabel}</SectionLink>
            </Statement>
          </Reveal>
        </Container>
      </Section>

      {/* 3 · The Difference: portrait stays in place while the rows scroll */}
      <Section tone="beige" className="overflow-hidden">
        {/* Wider than the usual column: the portrait lines up with the header's logo */}
        <Container className="relative isolate grid max-w-[calc(var(--container-header)+2*var(--gutter-x))] gap-48 lg:grid-cols-12 lg:gap-24">
          {/* Colour glows under the glass frame and rows */}
          <div aria-hidden className="glass-glows -inset-y-[10%]">
            <span />
            <span />
            <span />
          </div>
          {/* The portrait takes half the width, leaving a little air before the rows */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-(--header-clearance)">
              {/* A bright glass rim around the photo */}
              <div className="glass-rim rounded-glass p-[6px]">
                <ResponsiveImage
                  image={difference.image}
                  sizes="portrait"
                  ratio="4/5"
                  className="rounded-[22px]"
                />
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pl-32">
            <Reveal>
              <Eyebrow>{difference.eyebrow}</Eyebrow>
              <h2 className="mt-12 text-h2 text-espresso">{difference.heading}</h2>
            </Reveal>
            <div className="mt-48">
              <DifferenceList rows={difference.rows ?? []} />
            </div>
          </div>
        </Container>
      </Section>

      {/* 4 · The Journey */}
      <Section tone="paper" className="overflow-hidden">
        <Container>
          <SectionHeading eyebrow={journey.eyebrow} title={journey.heading} />
          <div className="mt-48">
            <JourneySteps steps={journey.steps ?? []} />
          </div>
          <SectionLink href="/experiences">{journey.linkLabel}</SectionLink>
        </Container>
      </Section>

      {/* 5 · Membership preview: header width, like The Difference */}
      <Section tone="paper">
        <Container className="max-w-[calc(var(--container-header)+2*var(--gutter-x))]">
          <Reveal>
            <SplitFeature
              image={membership.image}
              eyebrow={membership.eyebrow}
              title={membership.heading}
              body={
                <>
                  <p>{membership.body}</p>
                  {membership.benefitWords?.length ? (
                    <p className="mt-24 text-body text-plum">
                      {membership.benefitWords.map((item, index) => (
                        <span key={item.id ?? item.word}>
                          {index > 0 && (
                            <span aria-hidden className="mx-8 text-gold-deep">
                              ·
                            </span>
                          )}
                          {item.word}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </>
              }
              action={<Button href="/membership">{membership.buttonLabel}</Button>}
            />
          </Reveal>
        </Container>
      </Section>

      {/* 5b · Find your place (Rotary): 3 benefits, then member voices once 3 real quotes exist */}
      <Section tone="paper" spacing="compact">
        {/* The paper field sits behind the glass testimonial cards, so only when they show */}
        {voices.length > 0 && <AmbientField tone="paper" intensity="low" />}
        <Container>
          <SectionHeading eyebrow={findYourPlace.eyebrow} title={findYourPlace.heading} />
          <Reveal as="ul" stagger className="mt-48 grid gap-12 md:grid-cols-3">
            {(findYourPlace.benefits ?? []).map((benefit) => (
              <RevealItem as="li" key={benefit.id ?? benefit.title} className="card p-24 md:p-32">
                <h3 className="text-h3 text-espresso">{benefit.title}</h3>
                <p className="mt-12 text-body text-ink-muted">{benefit.text}</p>
              </RevealItem>
            ))}
          </Reveal>
          {voices.length > 0 && (
            <div className="mt-96">
              <Testimonials items={voices} />
            </div>
          )}
          <SectionLink href="/membership">Explore membership</SectionLink>
        </Container>
      </Section>

      {/* 6 · Upcoming events: snap-scrolling row on mobile, "Coming soon" when nothing is scheduled */}
      <Section tone="paper" spacing="compact">
        <Container>
          <SectionHeading eyebrow={home.events.eyebrow} title={home.events.heading} />
          <div className="mt-48">
            <EventRow events={events} />
          </div>
          <SectionLink href="/events">All events</SectionLink>
        </Container>
      </Section>

      {/* 7 · Stories: editorial mosaic, the featured story takes the large slot */}
      {stories.feature && (
        <Section tone="beige">
          <Container>
            <SectionHeading eyebrow={home.stories.eyebrow} title={home.stories.heading} />
            <Reveal className="mt-48 grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <StoryCard story={toStoryCard(stories.feature)} variant="feature" />
              </div>
              {stories.others.length > 0 && (
                <div className="flex flex-col gap-12 lg:col-span-4">
                  {stories.others.map((story) => (
                    <StoryCard key={story.id} story={toStoryCard(story)} />
                  ))}
                </div>
              )}
            </Reveal>
            <SectionLink href="/stories">Read more stories</SectionLink>
          </Container>
        </Section>
      )}

      {/* 7b · Elevate in numbers (Rotary): hidden until the brand team supplies real figures */}
      {stats.length > 0 && (
        <Section tone="beige" spacing="compact">
          <Container>
            <h2 className="sr-only">Elevate in numbers</h2>
            <Reveal as="ul" stagger className="grid gap-24 md:grid-cols-3">
              {stats.map((stat) => (
                <RevealItem as="li" key={stat.id ?? stat.label}>
                  <StatTile value={stat.value} label={stat.label} href={stat.href} />
                </RevealItem>
              ))}
            </Reveal>
          </Container>
        </Section>
      )}

      {/* 8 · Signature quote */}
      <QuoteBand quote={quote.quote} background={quote.image} />

      {/* 9 · Community strip */}
      <Section tone="paper">
        <Container>
          <SectionHeading eyebrow={community.eyebrow} title={community.heading} />
          <Reveal as="ul" stagger className="mt-48 grid grid-cols-2 gap-12 lg:grid-cols-4">
            {channels.map((channel) => (
              <RevealItem as="li" key={channel.platform}>
                <ChannelTile
                  platform={channel.platform}
                  role={channel.role}
                  href={channelHref[channel.platform]}
                />
              </RevealItem>
            ))}
          </Reveal>
          <SectionLink href="/community">Join the conversation</SectionLink>
        </Container>
      </Section>

      {/* 10 · Apply band, with newsletter sign-up as the secondary option */}
      <ApplyBand withNewsletter />
    </>
  )
}
