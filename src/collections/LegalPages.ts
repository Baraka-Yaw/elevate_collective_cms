import type { CollectionConfig } from 'payload'

import { isEditor, publishedOrEditor } from '@/access/roles'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const LEGAL_SLUGS = [
  { label: 'Code of Conduct', value: 'code-of-conduct' },
  { label: 'Privacy Policy', value: 'privacy' },
  { label: 'Terms of Use', value: 'terms' },
] as const

export type LegalSlug = (typeof LEGAL_SLUGS)[number]['value']

/**
 * Code of Conduct, Privacy Policy and Terms (spec s6.10). Long-form text on solid
 * paper; the contents list is built from the H2 headings. The Privacy Policy must
 * cover Ghana's Data Protection Act, 2012 (Act 843) and needs legal review.
 */
export const LegalPages: CollectionConfig = {
  slug: 'legalPages',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: {
    useAsTitle: 'title',
    group: 'Pages',
    preview: (doc) => (doc.slug ? `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/${doc.slug}` : null),
    defaultColumns: ['title', 'slug', 'lastUpdated', '_status'],
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [revalidateCollection(TAGS.site)],
    afterDelete: [revalidateCollectionDelete(TAGS.site)],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      options: [...LEGAL_SLUGS],
      admin: { position: 'sidebar', description: 'Which page this is. Each can exist once.' },
    },
    {
      name: 'lastUpdated',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      admin: { description: 'Use Heading 2 for each section: they become the contents list.' },
    },
  ],
}
