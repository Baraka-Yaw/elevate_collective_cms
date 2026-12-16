import type { Metadata } from 'next'
import Link from 'next/link'

import { StoryCard } from '@/components/cards/StoryCard'
import { ApplyBand } from '@/components/content/ApplyBand'
import { PageHero } from '@/components/content/PageHero'
import { AmbientField } from '@/components/glass/AmbientField'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Pagination, chipClassName } from '@/components/ui/Filters'
import { toStoryCard } from '@/lib/cards'
import { getStoriesListing, getStoriesPage, parseCategory, storiesHref } from '@/lib/stories'
import { STORY_CATEGORIES, labelFor } from '@/lib/taxonomy'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStoriesPage()
  return pageMetadata({
    title: 'Stories',
    description: DESCRIPTIONS.stories,
    path: '/stories',
    seo: page.seo,
  })
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const FILTERS = [
  { label: 'All', value: null },
  ...STORY_CATEGORIES.map(({ label, value }) => ({ label, value })),
]

/** Stories ( /stories ) — spec s6.6: featured story, then a grid, filtered by category. */
export default async function StoriesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const category = parseCategory(params.category)
  const page = Math.max(1, Number.parseInt(String(params.page ?? '1'), 10) || 1)
  const [content, { featured, grid }] = await Promise.all([
    getStoriesPage(),
    getStoriesListing(category, page),
  ])
  const categoryLabel = category ? labelFor(STORY_CATEGORIES, category) : null

  return (
    <>
      <PageHero
        promoBanner={content.hero?.showPromoBanner}
        promoLink={content.hero?.promoLink}
        promoWidth={content.hero?.promoWidth}
        promoHeight={content.hero?.promoHeight}
        promoShowButtons={content.hero?.promoShowButtons}
        title={content.hero?.headline}
        pageName="Stories"
        image={content.hero?.image}
        height="short"
      />

      <Section tone="paper" spacing="compact">
        <AmbientField tone="paper" intensity="low" />
        <Container>
          <h2 className="sr-only">{categoryLabel ?? 'All stories'}</h2>
          <nav aria-label="Filter by category">
            <ul className="no-scrollbar -mx-(--gutter-x) flex gap-8 overflow-x-auto px-(--gutter-x) md:mx-0 md:px-0">
              {FILTERS.map((filter) => {
                const active = filter.value === category
                return (
                  <li key={filter.label} className="shrink-0">
                    <Link
                      href={storiesHref(filter.value)}
                      aria-current={active ? 'true' : undefined}
                      className={chipClassName(active)}
                      data-glass-interactive={active ? undefined : true}
                    >
                      {filter.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {!featured ? (
            <p className="mt-64 text-body-l text-plum">
              No {categoryLabel ? `${categoryLabel.toLowerCase()} ` : ''}stories yet.
            </p>
          ) : (
            <>
              {/* Featured story, full width */}
              <Reveal className="mt-48">
                <StoryCard story={toStoryCard(featured)} variant="feature" priority />
              </Reveal>

              {grid.docs.length > 0 && (
                <Reveal as="ul" stagger className="mt-48 grid gap-24 md:grid-cols-2 lg:grid-cols-3">
                  {grid.docs.map((story) => (
                    <RevealItem as="li" key={story.id}>
                      <StoryCard story={toStoryCard(story)} inGrid />
                    </RevealItem>
                  ))}
                </Reveal>
              )}

              <div className="mt-64">
                <Pagination
                  page={grid.page ?? 1}
                  totalPages={grid.totalPages}
                  hrefFor={(target) => storiesHref(category, target)}
                />
              </div>
            </>
          )}
        </Container>
      </Section>

      <ApplyBand />
    </>
  )
}
