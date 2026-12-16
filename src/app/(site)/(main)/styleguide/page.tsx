import config from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'

import { EventCard } from '@/components/cards/EventCard'
import { StoryCard } from '@/components/cards/StoryCard'
import { ApplyBand } from '@/components/content/ApplyBand'
import { BenefitPanel } from '@/components/content/BenefitPanel'
import { ChannelTile } from '@/components/content/ChannelTile'
import { DifferenceList } from '@/components/content/DifferenceList'
import { FAQAccordion } from '@/components/content/FAQAccordion'
import { JourneySteps } from '@/components/content/JourneySteps'
import { PageHero } from '@/components/content/PageHero'
import { QuoteBand } from '@/components/content/QuoteBand'
import { SplitFeature } from '@/components/content/SplitFeature'
import { StatTile } from '@/components/content/StatTile'
import { Statement } from '@/components/content/Statement'
import { TeamCard } from '@/components/content/TeamCard'
import { Testimonials } from '@/components/content/Testimonials'
import { ValuesList } from '@/components/content/ValuesList'
import { AmbientField } from '@/components/glass/AmbientField'
import { Glass, type GlassVariant } from '@/components/glass/Glass'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Gallery } from '@/components/media/Gallery'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { readingTime } from '@/lib/reading-time'
import { asMedia } from '@/lib/media'
import { brand, richText } from '@/seed/content'

import { FormsDemo } from './FormsDemo'

export const metadata: Metadata = {
  title: 'Style guide',
  robots: { index: false, follow: false },
}

// Reads sample content from the CMS on each request; this page is for review only.
export const dynamic = 'force-dynamic'

const COLOURS = [
  ['plum', '#4A0E3A'],
  ['mulberry', '#6F1F4B'],
  ['mauve', '#A96A8A'],
  ['blush', '#D7B6B7'],
  ['gold', '#D4A85C'],
  ['beige', '#EADCC6'],
  ['white', '#FFFFFF'],
  ['espresso', '#2E1A20'],
  ['paper', '#FBF7F2'],
] as const

const TYPE = [
  // Full class names so Tailwind can find them
  ['display-xl', 'text-display-xl', 'People. Possibilities.'],
  ['display-l', 'text-display-l', 'Beyond the introduction.'],
  ['h1', 'text-h1', 'Section statement'],
  ['h2', 'text-h2', 'Section heading'],
  ['h3', 'text-h3', 'Card and sub-section title'],
  ['numeral', 'text-numeral', '01 02 03'],
  ['quote', 'text-quote', 'A place where meeting people can lead somewhere.'],
  ['body-l', 'text-body-l', 'Lead paragraph in Outfit Light.'],
  ['body', 'text-body', 'Body text for reading.'],
  ['small', 'text-small', 'Captions and meta'],
] as const

function Block({ title, children, tone = 'paper' }: { title: string; children: ReactNode; tone?: 'paper' | 'beige' }) {
  return (
    <Section tone={tone} spacing="compact">
      <Container>
        <Eyebrow as="h2">{title}</Eyebrow>
        <div className="mt-32">{children}</div>
      </Container>
    </Section>
  )
}

export default async function StyleguidePage() {
  const payload = await getPayload({ config })
  const [media, events, stories] = await Promise.all([
    payload.find({ collection: 'media', limit: 10, depth: 0 }),
    payload.find({ collection: 'events', limit: 3, depth: 1, sort: 'startDateTime', overrideAccess: false }),
    payload.find({ collection: 'stories', limit: 3, depth: 1, sort: '-featured', overrideAccess: false }),
  ])
  const byName = (name: string) => media.docs.find((doc) => doc.filename?.startsWith(`placeholder-${name}`)) ?? null
  const hero = byName('hero')
  const portrait = byName('portrait')
  const landscape = byName('landscape')

  const sampleQuote = (name: string) => ({
    id: name,
    quote: '[SAMPLE] A real member quote goes here, with written permission and a real photo.',
    name: `[SAMPLE] ${name}`,
    role: 'Role',
    city: 'Accra',
    photo: portrait,
  })

  return (
    <>
      <PageHero
        eyebrow="Style guide"
        pageName="Style guide"
        title="Components"
        subtitle="Every shared component from spec section 7, rendered with sample content. Not linked from the site."
        image={hero}
        height="short"
        actions={
          <>
            <Button href="/apply">Apply to join</Button>
            <Button href="#forms" variant="secondary">
              Forms
            </Button>
          </>
        }
      />

      <Block title="Colour tokens">
        <ul className="grid grid-cols-3 gap-16 md:grid-cols-9">
          {COLOURS.map(([name, hex]) => (
            <li key={name} className="text-small">
              <span className="block aspect-square rounded-card border border-field-border" style={{ background: hex }} />
              <span className="mt-8 block">{name}</span>
              <span className="block">{hex}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Type scale" tone="beige">
        <div className="flex flex-col gap-24">
          {TYPE.map(([token, className, sample]) => (
            <div key={token} className="grid gap-8 md:grid-cols-[160px_1fr] md:items-baseline">
              <span className="text-small text-mulberry">{token}</span>
              <span className={`${className} text-plum`}>{sample}</span>
            </div>
          ))}
        </div>
      </Block>

      <Section tone="plum" spacing="compact">
        <AmbientField tone="plum" />
        <Container>
          <Eyebrow as="h2" tone="dark">
            Buttons and glass on the plum field
          </Eyebrow>
          <div className="mt-32 flex flex-wrap items-center gap-16">
            <Button href="/apply" size="lg">
              Primary
            </Button>
            <Button variant="secondary" tone="dark">Secondary</Button>
            <Button variant="link" tone="dark">Link</Button>
            <Button disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </div>
          <div className="relative mt-48 overflow-hidden rounded-card">
            <ResponsiveImage image={landscape} sizes="full" ratio="16/9" alt="" />
            <div className="absolute inset-0 grid grid-cols-2 gap-16 p-16 md:grid-cols-4 md:p-32">
              {(['thin', 'regular', 'thick', 'light'] as GlassVariant[]).map((variant) => (
                <Glass
                  key={variant}
                  variant={variant}
                  refract
                  interactive
                  floating
                  className={`grid place-items-center rounded-glass p-24 text-button ${variant === 'thick' ? 'site-menu' : ''}`}
                >
                  {variant}
                </Glass>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Block title="Statement">
        <Statement text={`${brand.insight} We exist to change that.`}>
          <p className="text-body-l">{brand.description}</p>
        </Statement>
      </Block>

      <Block title="Split feature" tone="beige">
        <SplitFeature
          image={landscape}
          panelTone="beige"
          eyebrow="Membership"
          title="For the curious, the ambitious and the growth-minded."
          body="[SAMPLE] Two sentences on membership."
          action={<Button href="/membership">Explore membership</Button>}
        />
      </Block>

      <Block title="Difference list">
        <DifferenceList rows={brand.difference} />
      </Block>

      <Section tone="plum">
        <AmbientField tone="plum" />
        <Container>
          <Eyebrow as="h2" tone="dark">
            Journey steps and stat tiles
          </Eyebrow>
          <div className="mt-48">
            <JourneySteps steps={brand.journey.map((title) => ({ title, text: `[SAMPLE] One line about ${title.toLowerCase()}.` }))} />
          </div>
          <div className="mt-96 grid gap-24 md:grid-cols-3">
            <StatTile value="120" label="[SAMPLE] Members" href="/membership" />
            <StatTile value="36" label="[SAMPLE] Conversations hosted" href="/events" />
            <StatTile value="14" label="[SAMPLE] Collaborations started" href="/stories" />
          </div>
        </Container>
      </Section>

      <Block title="Values list">
        <ValuesList values={brand.values.slice(0, 4).map((name) => ({ name, text: '[SAMPLE] What it means in practice.' }))} />
      </Block>

      <Block title="Benefit panels" tone="beige">
        <div className="flex flex-col gap-96">
          <BenefitPanel image={landscape} eyebrow="01" title="The Living Room" body="The members’ WhatsApp community for daily conversation, prompts, games and shared opportunities." link={{ label: 'How it works', href: '/membership#how-it-works' }} />
          <BenefitPanel image={landscape} eyebrow="02" title="Curated Conversations" body="Small-format gatherings built for depth, not small talk." reverse />
        </div>
      </Block>

      <QuoteBand quote={brand.signatureQuote} background={hero} />

      <Section tone="paper" spacing="compact">
        <AmbientField tone="paper" intensity="low" />
        <Container>
          <Eyebrow as="h2">Testimonials, FAQ and team on the paper field</Eyebrow>
          <div className="mt-32">
            <Testimonials items={['Ama', 'Kwame', 'Efua', 'Kojo'].map(sampleQuote)} />
          </div>
          <div className="mt-64 grid gap-48 lg:grid-cols-2">
            <FAQAccordion
              items={[1, 2, 3].map((n) => ({
                id: n,
                question: `[SAMPLE] Question ${n}?`,
                answer: richText('[SAMPLE] A short answer from the CMS.') as never,
              }))}
            />
            <div className="grid grid-cols-2 gap-24">
              <TeamCard photo={portrait} name="[SAMPLE] Founder" role="Founder" bio="[SAMPLE] One-line bio." linkedin="https://www.linkedin.com" />
              <TeamCard photo={null} name="[SAMPLE] Team member" role="Community lead" bio="[SAMPLE] Card without a photo yet." />
            </div>
          </div>
        </Container>
      </Section>

      <Block title="Event cards" tone="beige">
        <div className="grid gap-24 md:grid-cols-2 lg:grid-cols-3">
          {events.docs.slice(0, 2).map((event) => (
            <EventCard
              key={event.id}
              event={{ ...event, href: `/events/${event.slug}`, coverImage: event.coverImage }}
            />
          ))}
          <EventCard variant="coming-soon" />
          {events.docs[2] && (
            <EventCard
              variant="compact"
              event={{ ...events.docs[2], href: `/events/${events.docs[2].slug}`, coverImage: events.docs[2].coverImage }}
            />
          )}
        </div>
      </Block>

      <Block title="Story cards">
        <div className="grid gap-24 lg:grid-cols-12">
          {stories.docs.map((story, index) => (
            <div key={story.id} className={index === 0 ? 'lg:col-span-8 lg:row-span-2' : 'lg:col-span-4'}>
              <StoryCard
                variant={index === 0 ? 'feature' : 'standard'}
                story={{
                  title: story.title,
                  href: `/stories/${story.slug}`,
                  category: story.category,
                  standfirst: story.standfirst,
                  publishedAt: story.publishedAt,
                  readingMinutes: readingTime(story.body as never),
                  coverImage: story.coverImage,
                  authorName: typeof story.author === 'object' ? story.author?.name : null,
                }}
              />
            </div>
          ))}
        </div>
      </Block>

      <Block title="Channel tiles" tone="beige">
        <div className="grid grid-cols-2 gap-24 lg:grid-cols-4">
          <ChannelTile platform="whatsapp" role="The living room" href="/apply" handle="Members join after acceptance" />
          <ChannelTile platform="instagram" role="The visual front door" href="https://www.instagram.com/elevate_collective26" handle="@elevate_collective26" />
          <ChannelTile platform="tiktok" role="The personality engine" href="https://www.tiktok.com/@elevate_collective26" handle="@elevate_collective26" />
          <ChannelTile platform="linkedin" role="The professional value layer" href="https://www.linkedin.com/company/elevatecollective26" handle="elevatecollective26" />
        </div>
      </Block>

      <Section tone="paper" spacing="compact" id="forms">
        <AmbientField tone="paper" />
        <Container>
          <Eyebrow as="h2">Forms</Eyebrow>
          <div className="mt-32">
            <FormsDemo />
          </div>
        </Container>
      </Section>

      <Block title="Breadcrumbs and gallery" tone="beige">
        <Breadcrumbs items={[{ label: 'Stories', href: '/stories' }, { label: '[SAMPLE] Story title', href: '/stories/sample' }]} />
        <div className="mt-32">
          <Gallery images={media.docs.map((doc) => asMedia(doc)).filter((doc) => doc !== null)} />
        </div>
      </Block>

      <ApplyBand withNewsletter />
    </>
  )
}
