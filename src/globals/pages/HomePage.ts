import {
  HEADLINE_HINT,
  promoBannerFields,
  SUPPORTING_MAX,
  block,
  image,
  pageGlobal,
  text,
  textarea,
} from './fields'

/** Home ( / ) — spec s6.1, top to bottom. */
export const HomePage = pageGlobal('homePage', 'Home', [
  block('hero', 'Hero', [
    ...promoBannerFields('Poster', { withVideo: true }),
    text('eyebrow', { required: true }),
    text('headline', { description: HEADLINE_HINT }),
    text('subhead', { description: 'Optional. One line.' }),
    image(
      'video',
      'Optional. Plays in the promo banner (muted, looping, with a pause button). 10–15 s, MP4 or WebM, under 4 MB; best the same shape as the Poster.',
    ),
    image(
      'videoMobile',
      'Optional lighter cut of the video for phones and data saver: 720p, 2.5 MB or less.',
    ),
    image(
      'poster',
      'The promo banner when "Show the promo banner" is on (use a wide image; it shows uncropped). With a video, it shows while the video loads and instead of it for visitors who prefer reduced motion. Under 150 KB where possible.',
      true,
    ),
    text('secondaryLabel', { required: true, label: 'Secondary button label' }),
  ]),
  block('manifesto', 'Manifesto', [
    textarea('statement', { required: true }),
    textarea('line', { required: true, maxLength: SUPPORTING_MAX }),
    text('linkLabel', { required: true }),
  ]),
  block('difference', 'The Difference', [
    text('eyebrow', { required: true }),
    textarea('heading', { required: true }),
    image('image', 'Tall 4:5 portrait that stays in place while the rows scroll.'),
    {
      name: 'rows',
      type: 'array',
      minRows: 5,
      maxRows: 5,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'from', type: 'text', required: true },
            { name: 'to', type: 'text', required: true },
          ],
        },
      ],
    },
  ]),
  block('journey', 'The Journey', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
    {
      name: 'steps',
      type: 'array',
      minRows: 5,
      maxRows: 5,
      admin: { description: 'Meet → Connect → Converse → Collaborate → Grow, in this order.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'text', required: true, admin: { description: 'One line.' } },
      ],
    },
    text('linkLabel', { required: true }),
  ]),
  block('membership', 'Membership preview', [
    text('eyebrow', { required: true }),
    textarea('heading', { required: true }),
    textarea('body', { required: true, maxLength: SUPPORTING_MAX }),
    {
      name: 'benefitWords',
      type: 'array',
      maxRows: 5,
      admin: {
        description:
          'The spec shows 4 (Connections · Ideas · Opportunities · Growth); the brand one-pager adds Knowledge.',
      },
      fields: [{ name: 'word', type: 'text', required: true }],
    },
    image('image', 'Large landscape photo, 3:2.'),
    text('buttonLabel', { required: true }),
  ]),
  block(
    'findYourPlace',
    'Find your place',
    [
      text('eyebrow', { required: true }),
      text('heading', { required: true }),
      {
        name: 'benefits',
        type: 'array',
        maxRows: 3,
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'text', type: 'textarea', required: true, maxLength: SUPPORTING_MAX },
        ],
      },
    ],
    'Member voices come from Testimonials and appear once 3 are published.',
  ),
  block('events', 'Upcoming events', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
  ]),
  block('stories', 'Stories', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
  ]),
  block('numbers', 'Elevate in numbers', [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      label: 'Show this band',
      admin: { description: 'Only real, current numbers (spec s3). Stays hidden until turned on.' },
    },
    {
      name: 'stats',
      type: 'array',
      maxRows: 3,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true },
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', label: 'Links to' },
          ],
        },
      ],
    },
  ]),
  block('quote', 'Signature quote', [
    textarea('quote', { required: true }),
    image('image', 'Full-bleed photo, shown in the plum duotone.'),
  ]),
  block(
    'community',
    'Community strip',
    [text('eyebrow', { required: true }), text('heading', { required: true })],
    'Channel tiles come from the Community page.',
  ),
])
