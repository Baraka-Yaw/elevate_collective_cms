import { HEADLINE_HINT, promoBannerFields, SUPPORTING_MAX, block, image, pageGlobal, text, textarea } from './fields'

/** Experiences ( /experiences ) — spec s6.4. */
export const ExperiencesPage = pageGlobal('experiencesPage', 'Experiences', [
  block('hero', 'Hero', [
    ...promoBannerFields('hero'),
    text('headline', { description: HEADLINE_HINT }),
    image('image', 'Full-bleed photo.'),
  ]),
  block('chapters', 'The Journey in depth', [
    {
      name: 'items',
      type: 'array',
      minRows: 5,
      maxRows: 5,
      admin: {
        description: 'One chapter per step, in order: Meet, Connect, Converse, Collaborate, Grow.',
      },
      fields: [
        text('title', { required: true }),
        textarea('text', { required: true, maxLength: 400, description: '2–3 sentences.' }),
        image('image', 'Landscape photo.'),
      ],
    },
  ]),
  block('formats', 'Formats', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
    {
      name: 'items',
      type: 'array',
      maxRows: 4,
      fields: [
        text('title', { required: true }),
        textarea('text', { required: true, maxLength: SUPPORTING_MAX }),
        image('image', 'Photo for the card.'),
        text('href', { description: 'For example /events?format=conversation' }),
      ],
    },
  ]),
  block('events', 'Upcoming events', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
  ]),
])
