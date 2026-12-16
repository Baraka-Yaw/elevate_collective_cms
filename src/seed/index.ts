/*
 * Seeds the CMS for local development: page copy, navigation, settings, and a few
 * clearly marked [SAMPLE] events and stories with placeholder images.
 *
 *   pnpm seed
 *
 * Only for an empty database. Once the CMS has content, editors own it: a re-run
 * changes nothing (it only adds legal pages that don't exist yet). To wipe page
 * copy and samples back to the seed on purpose, run SEED_RESET=1 pnpm seed.
 * It never creates users; the first account made at /admin becomes the admin.
 */
import { existsSync } from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import config from '@payload-config'

import { splitSharedMedia } from '@/lib/media-split'

import { P, block, brand, bulletList, document, heading, paragraph, richText, social } from './content'

const context = { disableRevalidate: true }
const SAMPLE = '[SAMPLE]'

async function main() {
  const payload = await getPayload({ config })
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed in production.')

  // Never overwrite content editors may have changed (it happened once: photos and copy lost)
  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  if (home.hero?.headline && process.env.SEED_RESET !== '1') {
    await seedLegalAndFaqs(payload, { faqs: false })
    payload.logger.info('Already seeded: content is managed in the CMS, nothing overwritten. SEED_RESET=1 forces a reset.')
    process.exit(0)
  }

  payload.logger.info('Seeding…')
  await clearSamples(payload)
  const images = await createPlaceholderImages(payload)
  await seedGlobals(payload, images)
  await seedSamples(payload, images)
  await seedLegalAndFaqs(payload)
  // Every image slot gets its own placeholder, so replacing one photo changes one page only
  await splitSharedMedia(payload, { apply: true })
  payload.logger.info('Seed complete. Create your admin account at /admin.')
  process.exit(0)
}

// ── Placeholder images ────────────────────────────────────────────────────

type Images = Record<'hero' | 'portrait' | 'landscape' | 'cover', number>

/** Plum frames labelled with what the real photo should be. Never stock imagery. */
async function placeholder(label: string, width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4A0E3A"/><stop offset="1" stop-color="#6F1F4B"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="#D4A85C" stroke-opacity=".5"/>
    <text x="50%" y="50%" fill="#FBF7F2" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(width / 32)}" text-anchor="middle">${label}</text>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer()
}

async function createPlaceholderImages(payload: Payload): Promise<Images> {
  const specs = {
    hero: ['PLACEHOLDER · hero photo · 16:9', 1920, 1080],
    portrait: ['PLACEHOLDER · portrait · 4:5', 1200, 1500],
    landscape: ['PLACEHOLDER · landscape · 3:2', 1800, 1200],
    cover: ['PLACEHOLDER · story or event cover · 16:10', 1920, 1200],
  } as const

  const ids = {} as Images
  for (const [key, [label, width, height]] of Object.entries(specs) as [keyof Images, (typeof specs)[keyof Images]][]) {
    // Reuse the image from an earlier run: page globals already point at it
    const existing = await payload.find({
      collection: 'media',
      // Payload may add a numeric suffix (placeholder-hero-1.jpg) when re-uploading
      where: { filename: { like: `placeholder-${key}` } },
      limit: 1,
    })
    const data = await placeholder(label, width, height)
    const file = { data, mimetype: 'image/jpeg', name: `placeholder-${key}.jpg`, size: data.length }
    const found = existing.docs[0]
    if (found) {
      ids[key] = found.id
      // Repair a record whose file is missing on disk, or that predates blur previews
      const missing = !existsSync(path.resolve(process.cwd(), 'media', found.filename ?? ''))
      if (missing || !found.blurDataURL) {
        await payload.update({ collection: 'media', id: found.id, context, data: {}, file })
      }
      continue
    }
    const doc = await payload.create({
      collection: 'media',
      context,
      data: { alt: `${P('photo')} ${label.replace('PLACEHOLDER · ', '')}` },
      file,
    })
    ids[key] = doc.id
  }
  return ids
}

async function clearSamples(payload: Payload) {
  for (const collection of ['events', 'stories'] as const) {
    await payload.delete({ collection, where: { title: { like: SAMPLE } }, context })
  }
  await payload.delete({ collection: 'people', where: { name: { like: SAMPLE } }, context })
}

// ── Globals ───────────────────────────────────────────────────────────────

async function seedGlobals(payload: Payload, img: Images) {
  await payload.updateGlobal({
    slug: 'siteSettings',
    context,
    data: {
      siteName: brand.name,
      tagline: brand.tagline,
      rallyingLine: brand.rallyingLine,
      applyBand: {
        heading: 'Give your connections somewhere to go.',
        // [CONFIRM CADENCE] in the spec; monthly is the documented default
        line: 'Membership is by application. We review applications every month.',
      },
      contactEmail: null,
      city: P('city'),
      social,
      applicationReviewCadence: 'every month',
      responseTimeDays: 14,
      industries: [
        'Technology',
        'Finance & banking',
        'Creative & media',
        'Health',
        'Education',
        'Law',
        'Energy',
        'Agriculture',
        'Public sector',
        'Non-profit',
        'Other',
      ].map((label) => ({ label })),
      announcement: { active: false },
      defaultSeo: { description: brand.description.slice(0, 160) },
    },
  })

  const footerColumns = [
    {
      title: 'Collective',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Membership', href: '/membership' },
        { label: 'Experiences', href: '/experiences' },
        { label: 'Events', href: '/events' },
        { label: 'Stories', href: '/stories' },
      ],
    },
    {
      title: 'Community',
      links: [
        { label: 'Instagram', href: social.instagram },
        { label: 'TikTok', href: social.tiktok },
        { label: 'LinkedIn', href: social.linkedin },
        { label: 'WhatsApp', href: '/community#whatsapp' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Contact', href: '/contact' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Code of Conduct', href: '/code-of-conduct' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy', href: '/privacy' },
        { label: 'Terms', href: '/terms' },
      ],
    },
  ]
  const main = ['About', 'Membership', 'Experiences', 'Events', 'Stories']
  const toLink = (label: string) => ({ label, href: `/${label.toLowerCase()}` })

  await payload.updateGlobal({
    slug: 'navigation',
    context,
    data: {
      headerLinks: main.map(toLink),
      menuLinks: [...main, 'Community', 'Contact'].map(toLink),
      footerColumns,
    },
  })

  await payload.updateGlobal({
    slug: 'homePage',
    context,
    data: {
      hero: {
        eyebrow: brand.rallyingLine,
        headline: brand.tagline,
        subhead: 'A community where meeting people can lead somewhere.',
        poster: img.hero,
        secondaryLabel: 'Discover Elevate',
      },
      manifesto: {
        statement: `${brand.insight} We exist to change that.`,
        line: brand.description,
        linkLabel: 'Our story',
      },
      difference: {
        eyebrow: 'The difference',
        heading: brand.discriminator,
        image: img.portrait,
        rows: brand.difference,
      },
      journey: {
        eyebrow: 'The journey',
        heading: 'Where meeting leads.',
        steps: brand.journey.map((title) => ({ title, text: P(`one line for ${title}`) })),
        linkLabel: 'How it works',
      },
      membership: {
        eyebrow: 'Membership',
        heading: 'For the curious, the ambitious and the growth-minded.',
        body: P('two sentences on membership'),
        benefitWords: ['Connections', 'Ideas', 'Opportunities', 'Growth'].map((word) => ({ word })),
        image: img.landscape,
        buttonLabel: 'Explore membership',
      },
      findYourPlace: {
        eyebrow: 'Find your place',
        heading: P('heading'),
        benefits: ['Connections', 'Growth', 'Opportunities'].map((title) => ({
          title,
          text: P(`one or two sentences on ${title.toLowerCase()}`),
        })),
      },
      events: { eyebrow: 'Upcoming events', heading: P('heading') },
      stories: { eyebrow: 'Stories', heading: P('heading') },
      numbers: { enabled: false, stats: [] },
      quote: { quote: brand.signatureQuote, image: img.hero },
      community: { eyebrow: 'Community', heading: P('heading') },
    },
  })

  await payload.updateGlobal({
    slug: 'aboutPage',
    context,
    data: {
      hero: { eyebrow: 'About Elevate', headline: 'Beyond the introduction.', image: img.hero },
      story: {
        openingLine:
          'Elevate began with a simple observation: most networking stops at the introduction.',
        body: richText(P('founder story, 3–5 short paragraphs, 300–500 words, from the brand team.')),
        image: img.portrait,
      },
      missionVision: {
        missionEyebrow: 'Mission',
        mission: brand.mission,
        visionEyebrow: 'Vision',
        vision: brand.vision,
      },
      promise: { statement: brand.promise },
      values: {
        eyebrow: 'Values',
        items: brand.values.map((name) => ({ name, text: P(`what ${name.toLowerCase()} means in practice`) })),
      },
      personality: { words: brand.personality.map((word) => ({ word })) },
      team: { eyebrow: 'Founders & team', heading: P('heading') },
    },
  })

  await payload.updateGlobal({
    slug: 'membershipPage',
    context,
    data: {
      hero: {
        eyebrow: 'Membership',
        headline: 'Find your people. Elevate your possibilities.',
        subhead: P('one sentence'),
        media: img.hero,
      },
      insight: { statement: brand.insight, body: P('two sentences on what Elevate does about it') },
      benefits: {
        eyebrow: 'Membership includes',
        heading: 'Everything membership includes',
        // [BRAND TEAM TO CONFIRM THE FINAL LIST] — descriptions are from spec s6.3
        panels: [
          ['The Living Room', 'The members’ WhatsApp community for daily conversation, prompts, games and shared opportunities.'],
          ['Curated Conversations', 'Small-format gatherings built for depth, not small talk.'],
          ['Collaborations', 'Projects and partnerships between members.'],
          ['Opportunities & Knowledge', 'Roles, introductions, insights and resources shared by members.'],
          ['Signature Events', 'Larger gatherings that bring the whole collective together.'],
        ].map(([title, body], index) => ({
          eyebrow: String(index + 1).padStart(2, '0'),
          title,
          body: `${body} ${P('second sentence')}`,
          image: img.landscape,
        })),
      },
      audience: {
        eyebrow: 'Who it’s for',
        heading: P('heading'),
        // [CONFIRM SEGMENTS] — the spec's documented defaults
        segments: ['Young professionals', 'Founders & builders', 'Creatives', 'Career changers'].map((title) => ({
          title,
          text: P('one line'),
        })),
        closingLine: 'What unites them: curiosity, ambition and a growth mindset.',
      },
      howItWorks: {
        eyebrow: 'How joining works',
        heading: P('heading'),
        steps: [
          { title: 'Apply online', text: 'About 5 minutes.' },
          { title: 'We review', text: 'Within 14 days.' },
          { title: 'A short welcome conversation', text: P('confirm this step') },
          {
            title: 'Welcome to the collective',
            text: 'You join the Living Room and receive your first event invite.',
          },
        ],
      },
      fee: { show: false },
      faq: { eyebrow: 'FAQ', heading: P('heading') },
    },
  })

  await payload.updateGlobal({
    slug: 'experiencesPage',
    context,
    data: {
      hero: { headline: 'Meet. Connect. Converse. Collaborate. Grow.', image: img.hero },
      chapters: {
        items: brand.journey.map((title) => ({
          title,
          text: P(`2–3 sentences on ${title.toLowerCase()}`),
          image: img.landscape,
        })),
      },
      formats: {
        eyebrow: 'Formats',
        heading: P('heading'),
        items: [
          ['The Living Room', '/community#whatsapp'],
          ['Conversations', '/events?format=conversation'],
          ['Collaborations', '/events?format=collaboration'],
          ['Signature Events', '/events?format=signature-event'],
        ].map(([title, href]) => ({ title, text: P('one line'), image: img.landscape, href })),
      },
      events: { eyebrow: 'Upcoming events', heading: P('heading') },
    },
  })

  await payload.updateGlobal({
    slug: 'eventsPage',
    context,
    data: {
      hero: { headline: 'Gatherings worth showing up for.', image: img.hero },
      emptyState: { line: 'Our next gathering is being planned. Join the newsletter to hear first.' },
    },
  })

  await payload.updateGlobal({
    slug: 'storiesPage',
    context,
    data: { hero: { headline: P('stories headline'), image: img.hero } },
  })

  await payload.updateGlobal({
    slug: 'communityPage',
    context,
    data: {
      hero: { headline: 'The conversation never stops.', image: img.hero },
      channels: {
        items: [
          {
            platform: 'whatsapp',
            role: 'The living room',
            description: `Conversation, games, prompts, opportunities. ${P('second sentence')}`,
            buttonLabel: 'Members join after acceptance',
          },
          {
            platform: 'instagram',
            role: 'The visual front door',
            description: `People, stories, events, brand. ${P('second sentence')}`,
            buttonLabel: 'Follow on Instagram',
          },
          {
            platform: 'tiktok',
            role: 'The personality engine',
            description: `Interviews, hot takes, discovery. ${P('second sentence')}`,
            buttonLabel: 'Follow on TikTok',
          },
          {
            platform: 'linkedin',
            role: 'The professional value layer',
            description: `Insights, achievements, opportunities. ${P('second sentence')}`,
            buttonLabel: 'Follow on LinkedIn',
          },
        ],
      },
      newsletter: { heading: P('heading') },
    },
  })
}

// ── Samples: clearly marked, local development only ──────────────────────

async function seedSamples(payload: Payload, img: Images) {
  const day = 24 * 60 * 60 * 1000
  const at = (daysFromNow: number, hourUtc: number) => {
    const date = new Date(Date.now() + daysFromNow * day)
    date.setUTCHours(hourUtc, 0, 0, 0)
    return date.toISOString()
  }

  const events = [
    { title: `${SAMPLE} Elevate Conversations`, format: 'conversation', start: at(21, 18) },
    { title: `${SAMPLE} Founders’ Collaboration Session`, format: 'collaboration', start: at(45, 17) },
    { title: `${SAMPLE} Signature Evening`, format: 'signature-event', start: at(-30, 18) },
  ] as const

  const speaker = await payload.create({
    collection: 'people',
    context,
    data: { name: `${SAMPLE} Speaker`, role: P('role'), type: 'speaker', photo: img.portrait, order: 0 },
  })

  for (const event of events) {
    const past = new Date(event.start) < new Date()
    await payload.create({
      collection: 'events',
      context,
      data: {
        _status: 'published',
        title: event.title,
        format: event.format,
        startDateTime: event.start,
        endDateTime: new Date(new Date(event.start).getTime() + 3 * 60 * 60 * 1000).toISOString(),
        venueName: P('venue'),
        address: P('street address'),
        city: 'Accra',
        coverImage: img.cover,
        excerpt: P('one or two sentences about this event'),
        body: richText(P('about this event'), P('a second paragraph')),
        speakers: [speaker.id],
        agenda: [
          { time: '6:00 pm', item: P('arrival and introductions') },
          { time: '6:30 pm', item: P('the conversation') },
          { time: '8:00 pm', item: P('open floor') },
        ],
        rsvpMode: 'interest',
        gallery: past ? [img.landscape, img.portrait, img.cover, img.hero].map((image) => ({ image })) : [],
      },
    })
  }

  const stories = [
    { title: `${SAMPLE} A conversation that led somewhere`, category: 'member-stories', featured: true },
    { title: `${SAMPLE} What we learned from our first gathering`, category: 'conversations', featured: false },
    { title: `${SAMPLE} Notes on building real relationships`, category: 'insights', featured: false },
  ] as const

  const author = await payload.create({
    collection: 'people',
    context,
    data: { name: `${SAMPLE} Author`, role: P('role'), type: 'author', photo: img.portrait, order: 0 },
  })

  // Every block a story body supports (spec s6.6), so the page can be reviewed
  const body = document(
    paragraph(P('opening paragraph of the story')),
    paragraph(P('second paragraph')),
    heading(P('a section heading')),
    paragraph(P('paragraph under the heading')),
    block('pullQuote', { quote: P('a line worth pulling out'), attribution: `${SAMPLE} Member, Accra` }),
    bulletList(P('first point'), P('second point'), P('third point')),
    block('storyImage', { image: img.landscape, caption: P('caption') }),
    heading(P('a smaller heading'), 'h3'),
    paragraph(P('closing paragraph')),
    block('imagePair', { first: img.portrait, second: img.portrait, caption: P('caption for the pair') }),
  )

  for (const [index, story] of stories.entries()) {
    await payload.create({
      collection: 'stories',
      context,
      data: {
        _status: 'published',
        title: story.title,
        category: story.category,
        featured: story.featured,
        standfirst: P('one-sentence standfirst'),
        coverImage: img.cover,
        author: author.id,
        publishedAt: new Date(Date.now() - (index + 1) * 7 * day).toISOString(),
        body: body as never,
      },
    })
  }
}

// ── Legal pages and FAQs ──────────────────────────────────────────────────

/**
 * Legal skeletons: section headings with placeholder text, created only when the
 * page doesn't exist yet, so real text is never overwritten. Not legal advice.
 */
async function seedLegalAndFaqs(payload: Payload, { faqs: withFaqs = true } = {}) {
  const legal = [
    {
      slug: 'code-of-conduct',
      title: 'Code of Conduct',
      sections: ['Our standards', 'In conversations and at events', 'In the Living Room', 'If something goes wrong'],
    },
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      // Topics a policy under Ghana's Data Protection Act, 2012 (Act 843) usually covers
      sections: [
        'Who we are',
        'What we collect',
        'Why we use it',
        'Who we share it with',
        'How long we keep it',
        'Your rights',
        'How we protect it',
        'Contact and complaints',
      ],
    },
    {
      slug: 'terms',
      title: 'Terms of Use',
      sections: ['About these terms', 'Using the site', 'Applications and events', 'Content and links', 'Changes'],
    },
  ] as const

  for (const page of legal) {
    const existing = await payload.count({ collection: 'legalPages', where: { slug: { equals: page.slug } } })
    if (existing.totalDocs > 0) continue
    await payload.create({
      collection: 'legalPages',
      context,
      data: {
        _status: 'published',
        title: page.title,
        slug: page.slug,
        lastUpdated: new Date().toISOString(),
        body: document(
          paragraph('[LEGAL REVIEW REQUIRED] This page is a placeholder outline, not legal text.'),
          ...page.sections.flatMap((section) => [heading(section), paragraph(P(`${section.toLowerCase()} — text from the brand team and legal review`))]),
        ) as never,
      },
    })
  }

  if (!withFaqs) return
  await payload.delete({ collection: 'faqs', where: { question: { like: SAMPLE } }, context })
  const faqs = [
    ['membership', 'How do I join Elevate Collective?'],
    ['events', 'Can non-members come to events?'],
    ['community', 'What happens in the WhatsApp community?'],
    ['privacy', 'What do you do with my application data?'],
  ] as const
  for (const [index, [category, question]] of faqs.entries()) {
    await payload.create({
      collection: 'faqs',
      context,
      data: { question: `${SAMPLE} ${question}`, answer: richText(P('a short answer')) as never, category, order: index },
    })
  }
}

// Top-level await: `payload run` exits as soon as this module finishes importing
try {
  await main()
} catch (error) {
  console.error(error)
  process.exit(1)
}
