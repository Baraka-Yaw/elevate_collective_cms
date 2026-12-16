import type { CollectionConfig } from 'payload'

import { anyone, isEditor } from '@/access/roles'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    useAsTitle: 'question',
    group: 'Content',
    defaultColumns: ['question', 'category', 'order'],
  },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [revalidateCollection(TAGS.faqs)],
    afterDelete: [revalidateCollectionDelete(TAGS.faqs)],
  },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'richText', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Membership', value: 'membership' },
        { label: 'Events', value: 'events' },
        { label: 'Community', value: 'community' },
        { label: 'Privacy', value: 'privacy' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
