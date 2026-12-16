import type { GroupField } from 'payload'

/** Per-page SEO overrides. Empty fields fall back to site settings (spec s12). */
export const seoField: GroupField = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: {
    description: 'Optional. Leave empty to use the title, excerpt and cover image.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: { description: 'Shown as "Title — Elevate Collective".' },
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: 160,
      admin: { description: 'Aim for 150–160 characters.' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Social sharing image, 1200 × 630. Generated automatically if empty.' },
    },
  ],
}
