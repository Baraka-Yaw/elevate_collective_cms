import type { CollectionConfig } from 'payload'

import { anyone, isEditor } from '@/access/roles'
import { TAGS, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const People: CollectionConfig = {
  slug: 'people',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'role', 'type', 'order'],
    description: 'Team, speakers, members and authors. One record per person.',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [revalidateCollection(TAGS.people)],
    afterDelete: [revalidateCollectionDelete(TAGS.people)],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text' },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Portrait, 4:5 crop.' },
    },
    { name: 'bio', type: 'textarea', maxLength: 280 },
    { name: 'linkedinUrl', type: 'text', label: 'LinkedIn URL' },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'team',
      options: [
        { label: 'Team', value: 'team' },
        { label: 'Speaker', value: 'speaker' },
        { label: 'Member', value: 'member' },
        { label: 'Author', value: 'author' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
