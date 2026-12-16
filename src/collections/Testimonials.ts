import type { CollectionConfig } from 'payload'

import { isEditor } from '@/access/roles'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'role', 'showOn', 'published'],
    description:
      'Real member quotes only, with written permission and a real photo. The blocks stay hidden until 3 are published.',
  },
  access: {
    read: ({ req }) => (isEditor({ req }) ? true : { published: { equals: true } }),
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  hooks: {
    afterChange: [revalidateCollection(TAGS.testimonials)],
    afterDelete: [revalidateCollectionDelete(TAGS.testimonials)],
  },
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 280 },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
        { name: 'city', type: 'text' },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'showOn',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Home', value: 'home' },
        { label: 'Membership', value: 'membership' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'permissionConfirmed',
      type: 'checkbox',
      required: true,
      label: 'Member gave written permission',
      validate: (value: unknown) => value === true || 'Written permission is required.',
      admin: { position: 'sidebar' },
    },
    { name: 'published', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}
