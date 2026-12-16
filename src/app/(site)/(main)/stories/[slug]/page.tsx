import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { StoryCard } from '@/components/cards/StoryCard'
import { ApplyBand } from '@/components/content/ApplyBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { SectionHeading } from '@/components/content/SectionHeading'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { ShareRow } from '@/components/stories/ShareRow'
import { StoryBody } from '@/components/stories/StoryBody'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { toStoryCard } from '@/lib/cards'
import { SITE_TIMEZONE } from '@/lib/format'
import { readingTime } from '@/lib/reading-time'
import { findRedirect } from '@/lib/redirects'
import { SITE_NAME, pageMetadata, siteUrl } from '@/lib/seo'
import { getStoryBySlug, getStorySlugs } from '@/lib/stories'
import { asMedia } from '@/lib/media'
import { STORY_CATEGORIES, labelFor } from '@/lib/taxonomy'

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  return (await getStorySlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const result = await getStoryBySlug(slug)
  if (!result) return {}
  const { story } = result
  return pageMetadata({
    title: story.title,
    description: story.standfirst,
    path: `/stories/${story.slug}`,
    seo: story.seo,
    image: story.coverImage,
    eyebrow: labelFor(STORY_CATEGORIES, story.category),
    type: 'article',
  })
}

/** Story detail ( /stories/[slug] ) — spec s6.6. */
export default async function StoryPage({ params }: { params: Params }) {
  const { slug } = await params
  const result = await getStoryBySlug(slug)
  if (!result) {
    // A changed slug keeps its old URL working (spec s5)
    const moved = await findRedirect(`/stories/${slug}`)
    if (moved) (moved.permanent ? permanentRedirect : redirect)(moved.to)
    notFound()
  }

  const { story, related } = result
  const author = typeof story.author === 'object' ? story.author : null
  const category = labelFor(STORY_CATEGORIES, story.category)
  const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: SITE_TIMEZONE }).format(
    new Date(story.publishedAt),
  )
  const minutes = readingTime(story.body as Parameters<typeof readingTime>[0])
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/stories/${story.slug}`

  const cover = asMedia(story.coverImage)
  const articleData = {
    '@type': 'Article',
    headline: story.title,
    description: story.standfirst,
    datePublished: story.publishedAt,
    dateModified: story.updatedAt,
    mainEntityOfPage: url,
    articleSection: category,
    ...(cover?.url ? { image: [cover.url.startsWith('http') ? cover.url : `${siteUrl()}${cover.url}`] } : {}),
    ...(author ? { author: { '@type': 'Person', name: author.name } } : {}),
    publisher: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
  }

  return (
    <>
      <JsonLd data={articleData} />
      <article>
        {/* 1 · Header: category, title, standfirst, author, date and reading time */}
        <Section tone="paper" spacing="none" className="pt-160 pb-48 lg:pb-64">
          <Container width="reading">
            <Breadcrumbs items={[{ label: 'Stories', href: '/stories' }, { label: story.title, href: `/stories/${story.slug}` }]} />
            <Eyebrow className="mt-48">{category}</Eyebrow>
            <h1 className="mt-16 text-h1 text-espresso">{story.title}</h1>
            <p className="mt-24 text-body-l">{story.standfirst}</p>
            <div className="mt-32 flex items-center gap-16">
              {author && (
                <ResponsiveImage image={author.photo} sizes="thumb" ratio="1/1" alt="" className="size-48 shrink-0 rounded-pill" />
              )}
              <p className="text-small">
                {author && <span className="block font-medium text-plum">{author.name}</span>}
                <time dateTime={story.publishedAt}>{date}</time> · {minutes} min read
              </p>
            </div>
          </Container>
        </Section>

        {/* 2 · Cover image, 16:10, full-bleed on mobile */}
        <div className="bg-canvas md:px-(--gutter-x)">
          <ResponsiveImage
            image={story.coverImage}
            sizes="full"
            ratio="16/10"
            priority
            className="mx-auto max-w-content md:rounded-card"
          />
        </div>

        {/* 3 · Body, 4 · share row */}
        <Section tone="paper" spacing="compact">
          <Container width="reading">
            <StoryBody data={story.body as unknown as SerializedEditorState} />
            <div className="mt-64 border-t border-mauve/40 pt-32">
              <ShareRow title={story.title} url={url} />
            </div>
          </Container>
        </Section>
      </article>

      {/* 5 · More stories from the same category */}
      {related.length > 0 && (
        <Section tone="beige" spacing="compact">
          <Container>
            <SectionHeading title="More stories" />
            <Reveal as="ul" stagger className="mt-48 grid gap-24 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <RevealItem as="li" key={item.id}>
                  <StoryCard story={toStoryCard(item)} />
                </RevealItem>
              ))}
            </Reveal>
          </Container>
        </Section>
      )}

      {/* 6 · Apply band */}
      <ApplyBand />
    </>
  )
}
