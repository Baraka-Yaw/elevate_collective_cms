import { HEADLINE_HINT, promoBannerFields, block, image, pageGlobal, text, textarea } from './fields'

/** About ( /about ) — spec s6.2. Team cards come from People (type: Team). */
export const AboutPage = pageGlobal('aboutPage', 'About', [
  block('hero', 'Hero', [
    ...promoBannerFields('hero'),
    text('eyebrow', { required: true }),
    text('headline', { description: HEADLINE_HINT }),
    image('image', 'Full-bleed photo of founders or members.'),
  ]),
  block('story', 'Our story', [
    textarea('openingLine', { required: true }),
    {
      name: 'body',
      type: 'richText',
      admin: { description: '3–5 short paragraphs, 300–500 words.' },
    },
    image('image', 'Stays in place beside the text.'),
  ]),
  block('missionVision', 'Mission & vision', [
    text('missionEyebrow', { required: true }),
    textarea('mission', { required: true, description: 'Approved wording, used verbatim.' }),
    text('visionEyebrow', { required: true }),
    textarea('vision', { required: true, description: 'Approved wording, used verbatim.' }),
  ]),
  block('promise', 'Brand promise', [textarea('statement', { required: true })]),
  block('values', 'Values', [
    text('eyebrow', { required: true }),
    text('heading'),
    {
      name: 'items',
      type: 'array',
      minRows: 7,
      maxRows: 7,
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'text',
          type: 'text',
          required: true,
          admin: { description: 'What it means in practice, one line.' },
        },
      ],
    },
  ]),
  block('personality', 'Personality', [
    {
      name: 'words',
      type: 'array',
      minRows: 7,
      maxRows: 7,
      fields: [{ name: 'word', type: 'text', required: true }],
    },
  ]),
  block('team', 'Founders & team', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
  ]),
])
