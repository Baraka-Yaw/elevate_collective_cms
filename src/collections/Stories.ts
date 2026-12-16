import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { Block, CollectionConfig } from 'payload'

import { isEditor, publishedOrEditor } from '@/access/roles'
import { seoField } from '@/fields/seo'
import { slugField } from '@/fields/slug'
import { redirectOnSlugChange } from '@/hooks/redirects'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { STORY_CATEGORIES } from '@/lib/taxonomy'

// Rich text blocks for story bodies (spec s6.6)
const PullQuote: Block = {
  slug: 'pullQuote',
  labels: { singular: 'Pull quote', plural: 'Pull quotes' },
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 280 },
    { name: 'attribution', type: 'text' },
  ],
}

const StoryImage: Block = {
  slug: 'storyImage',
  labels: { singular: 'Image', plural: 'Images' },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', type: 'text' },
  ],
}

const ImagePair: Block = {
  slug: 'imagePair',
  labels: { singular: 'Image pair', plural: 'Image pairs' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'first', type: 'upload', relationTo: 'media', required: true },
        { name: 'second', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    { name: 'caption', type: 'text' },
  ],
}

const Embed: Block = {
  slug: 'embed',
  labels: { singular: 'YouTube or Instagram embed', plural: 'Embeds' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        typeof value === 'string' &&
        /^https:\/\/(www\.)?(youtube\.com|youtu\.be|instagram\.com)\//.test(value)
          ? true
          : 'Paste a YouTube or Instagram link starting with https://',
    },
  ],
}

export const Stories: CollectionConfig = {
  slug: 'stories',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    // "Preview" opens the live page (published version)
    preview: (doc) => (doc.slug ? `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/stories/${doc.slug}` : null),
    defaultColumns: ['title', 'category', 'publishedAt', 'featured', '_status'],
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 25 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [revalidateCollection(TAGS.stories), redirectOnSlugChange('/stories')],
    afterDelete: [revalidateCollectionDelete(TAGS.stories)],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField((data) => (typeof data.title === 'string' ? data.title : undefined)),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Story',
          fields: [
            {
              name: 'standfirst',
              type: 'textarea',
              required: true,
              maxLength: 220,
              admin: { description: 'One sentence under the title.' },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: { description: '16:10 landscape photo.' },
            },
            {
              name: 'body',
              type: 'richText',
              required: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures,
                  BlocksFeature({ blocks: [PullQuote, StoryImage, ImagePair, Embed] }),
                ],
              }),
            },
          ],
        },
        {
          label: 'Related',
          fields: [
            {
              name: 'relatedStories',
              type: 'relationship',
              relationTo: 'stories',
              hasMany: true,
              maxRows: 3,
              filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
              admin: { description: 'Leave empty to show the latest 3 from the same category.' },
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [...STORY_CATEGORIES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'people',
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Takes the large slot on Home and Stories.' },
    },
  ],
}
