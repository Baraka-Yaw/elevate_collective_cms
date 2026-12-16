import { HEADLINE_HINT, promoBannerFields, block, image, pageGlobal, text, textarea } from './fields'

/** Community ( /community ) — spec s6.7. Handles and links come from Site settings. */
export const CommunityPage = pageGlobal('communityPage', 'Community', [
  block('hero', 'Hero', [
    ...promoBannerFields('hero'),
    text('headline', { description: HEADLINE_HINT }),
    image('image', 'Full-bleed photo.'),
  ]),
  block(
    'channels',
    'Channels',
    [
      {
        name: 'items',
        type: 'array',
        minRows: 4,
        maxRows: 4,
        fields: [
          {
            name: 'platform',
            type: 'select',
            required: true,
            options: [
              { label: 'WhatsApp', value: 'whatsapp' },
              { label: 'Instagram', value: 'instagram' },
              { label: 'TikTok', value: 'tiktok' },
              { label: 'LinkedIn', value: 'linkedin' },
            ],
          },
          text('role', { required: true, description: 'For example "The living room".' }),
          textarea('description', { required: true, maxLength: 280, description: '2 sentences.' }),
          text('buttonLabel', { required: true }),
        ],
      },
    ],
    'WhatsApp is members only: its button always goes to /apply, never to the invite link.',
  ),
  block('newsletter', 'Newsletter', [text('heading', { required: true }), text('line')]),
])
