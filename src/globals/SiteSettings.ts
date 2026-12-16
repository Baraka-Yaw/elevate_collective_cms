import type { GlobalConfig } from 'payload'

import { adminFieldOnly, anyone, isAdmin } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  label: 'Site settings',
  admin: { group: 'Admin' },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'Elevate Collective' },
            { name: 'tagline', type: 'text', required: true },
            { name: 'rallyingLine', type: 'text', required: true },
            {
              name: 'applyBand',
              type: 'group',
              admin: { description: 'Default copy for the Apply band that closes every page.' },
              fields: [
                { name: 'heading', type: 'text', required: true },
                { name: 'line', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Brand files',
          description: 'The site uses these as soon as they are uploaded; until then it shows a placeholder mark.',
          fields: [
            {
              name: 'logoMonogram',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'The "E" monogram on its own. SVG, gold or white, transparent background.' },
            },
            {
              name: 'logoLockup',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'The full "Elevate Collective" lockup for dark grounds (plum header, menu, footer). SVG in white, paper or gold.',
              },
            },
            {
              name: 'logoLockupLight',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'The same lockup for light grounds (the header over paper sections, the Apply page). SVG in plum.',
              },
            },
            {
              name: 'favicon',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Browser tab icon. A square PNG, 512 × 512.' },
            },
          ],
        },
        {
          label: 'Contact & social',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'contactEmail', type: 'email' },
                { name: 'city', type: 'text' },
              ],
            },
            {
              name: 'social',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'instagram', type: 'text' },
                    { name: 'tiktok', type: 'text', label: 'TikTok' },
                    { name: 'linkedin', type: 'text', label: 'LinkedIn' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Applications',
          fields: [
            {
              name: 'applicationReviewCadence',
              type: 'text',
              admin: { description: 'For example "every month". Used on the Apply band and thank-you page.' },
            },
            {
              name: 'responseTimeDays',
              type: 'number',
              min: 1,
              admin: { description: 'How many days applicants wait to hear back.' },
            },
            {
              name: 'industries',
              type: 'array',
              admin: { description: 'Options for the Industry question on the application.' },
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              name: 'whatsappInviteUrl',
              type: 'text',
              label: 'WhatsApp community invite link',
              // Never published on the site or sent to the browser: admins only (spec s8, s16 rule 7)
              access: { read: adminFieldOnly, update: adminFieldOnly },
              admin: {
                description:
                  'Sent only in the acceptance email. Never shown on the site. Visible to admins only.',
              },
            },
          ],
        },
        {
          label: 'Announcement',
          fields: [
            {
              name: 'announcement',
              type: 'group',
              fields: [
                { name: 'active', type: 'checkbox', defaultValue: false },
                { name: 'text', type: 'text' },
                { name: 'link', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'defaultSeo',
              type: 'group',
              label: 'Default SEO',
              fields: [
                { name: 'description', type: 'textarea', maxLength: 160 },
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Open Graph image' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
