import type { CollectionConfig } from 'payload'

import { isEditor, publishedOrEditor } from '@/access/roles'
import { seoField } from '@/fields/seo'
import { slugField } from '@/fields/slug'
import { redirectOnSlugChange } from '@/hooks/redirects'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { SITE_TIMEZONE } from '@/lib/format'
import { EVENT_FORMATS } from '@/lib/taxonomy'

/** Slug format event-name-month-year, e.g. elevate-conversations-march-2027 (spec s5) */
function eventSlugSource(data: Record<string, unknown>) {
  if (typeof data.title !== 'string') return undefined
  if (typeof data.startDateTime !== 'string') return data.title
  const monthYear = new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: SITE_TIMEZONE,
  }).format(new Date(data.startDateTime))
  return `${data.title} ${monthYear}`
}

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    // "Preview" opens the live page (published version)
    preview: (doc) => (doc.slug ? `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/events/${doc.slug}` : null),
    defaultColumns: ['title', 'startDateTime', 'format', 'city', '_status'],
  },
  defaultSort: '-startDateTime',
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 25 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [revalidateCollection(TAGS.events), redirectOnSlugChange('/events')],
    afterDelete: [revalidateCollectionDelete(TAGS.events)],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(eventSlugSource),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'format', type: 'select', required: true, options: [...EVENT_FORMATS] },
                {
                  name: 'timezone',
                  type: 'text',
                  defaultValue: SITE_TIMEZONE,
                  admin: { readOnly: true, description: 'All times are Ghana time.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'startDateTime',
                  type: 'date',
                  required: true,
                  index: true,
                  admin: { date: { pickerAppearance: 'dayAndTime' } },
                },
                {
                  name: 'endDateTime',
                  type: 'date',
                  required: true,
                  index: true,
                  admin: {
                    date: { pickerAppearance: 'dayAndTime' },
                    description: 'The event moves from Upcoming to Past after this time.',
                  },
                  validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
                    if (!value || !siblingData.startDateTime) return true
                    return new Date(value as string) > new Date(siblingData.startDateTime as string)
                      ? true
                      : 'The end must be after the start.'
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'venueName', type: 'text', required: true },
                { name: 'city', type: 'text', required: true },
              ],
            },
            { name: 'address', type: 'textarea' },
            {
              name: 'mapsUrl',
              type: 'text',
              label: 'Google Maps link',
              admin: { description: 'Used for "Get directions". No map is embedded.' },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: { description: '16:9 landscape photo of a real Elevate gathering.' },
            },
            {
              name: 'excerpt',
              type: 'textarea',
              required: true,
              maxLength: 200,
              admin: { description: 'One or two sentences for cards and search results.' },
            },
            { name: 'body', type: 'richText', label: 'About this event' },
          ],
        },
        {
          label: 'Programme',
          fields: [
            {
              name: 'speakers',
              type: 'relationship',
              relationTo: 'people',
              hasMany: true,
              label: 'Speakers and hosts',
            },
            {
              name: 'agenda',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'time', type: 'text', required: true, admin: { width: '25%' } },
                    { name: 'item', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'RSVP',
          fields: [
            {
              name: 'rsvpMode',
              type: 'select',
              required: true,
              defaultValue: 'interest',
              label: 'RSVP',
              options: [
                { label: 'Register interest form', value: 'interest' },
                { label: 'External RSVP link', value: 'external' },
                { label: 'Closed', value: 'closed' },
              ],
            },
            {
              name: 'externalRsvpUrl',
              type: 'text',
              label: 'External RSVP URL',
              admin: { condition: (_, sibling) => sibling.rsvpMode === 'external' },
              validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
                siblingData.rsvpMode !== 'external' || (typeof value === 'string' && /^https:\/\//.test(value))
                  ? true
                  : 'Add the https:// link people should use to RSVP.',
            },
            { name: 'capacity', type: 'number', min: 1 },
            { name: 'membersOnly', type: 'checkbox', defaultValue: false },
          ],
        },
        {
          label: 'Gallery',
          description: 'Shown after the event. Up to 30 photos.',
          fields: [
            {
              name: 'gallery',
              type: 'array',
              maxRows: 30,
              fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Gets the gold edge on listings.' },
    },
  ],
}
