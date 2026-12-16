import { HEADLINE_HINT, promoBannerFields, SUPPORTING_MAX, block, image, pageGlobal, text, textarea } from './fields'

/** Membership ( /membership ) — spec s6.3. FAQs and member voices come from their collections. */
export const MembershipPage = pageGlobal('membershipPage', 'Membership', [
  block('hero', 'Hero', [
    ...promoBannerFields('Media'),
    text('eyebrow', { required: true }),
    text('headline', { description: HEADLINE_HINT }),
    text('subhead', { description: 'Optional. One sentence.' }),
    image('media', 'Photo or short muted video.'),
  ]),
  block('insight', 'The insight', [
    textarea('statement', { required: true }),
    textarea('body', { required: true, maxLength: SUPPORTING_MAX }),
  ]),
  block('benefits', 'Everything membership includes', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
    {
      name: 'panels',
      type: 'array',
      maxRows: 6,
      fields: [
        text('eyebrow', { required: true }),
        text('title', { required: true }),
        textarea('body', { required: true, maxLength: SUPPORTING_MAX }),
        image('image', '3:2 landscape photo.'),
        {
          type: 'row',
          fields: [
            { name: 'linkLabel', type: 'text' },
            { name: 'linkHref', type: 'text' },
          ],
        },
      ],
    },
  ]),
  block('audience', "Who it's for", [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
    {
      name: 'segments',
      type: 'array',
      minRows: 3,
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'text', required: true },
      ],
    },
    text('closingLine', { required: true }),
  ]),
  block('howItWorks', 'How joining works', [
    text('eyebrow', { required: true }),
    text('heading', { required: true }),
    {
      name: 'steps',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'text', required: true },
      ],
    },
  ]),
  block('fee', 'Membership fee', [
    {
      name: 'show',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Hidden at launch. If a fee is introduced, show one quiet line.' },
    },
    text('line', { description: 'For example "Membership is GHS 200 per year".' }),
  ]),
  block(
    'faq',
    'FAQ',
    [text('eyebrow', { required: true }), text('heading', { required: true })],
    'Questions come from FAQs tagged Membership.',
  ),
])
