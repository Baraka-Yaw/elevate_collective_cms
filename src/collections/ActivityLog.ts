import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access/roles'

export const ACTIVITY_ACTIONS = [
  { label: 'Created', value: 'created' },
  { label: 'Updated', value: 'updated' },
  { label: 'Published', value: 'published' },
  { label: 'Unpublished', value: 'unpublished' },
  { label: 'Deleted', value: 'deleted' },
  { label: 'Signed in', value: 'signed-in' },
  { label: 'Signed out', value: 'signed-out' },
] as const

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number]['value']

/**
 * The activity log: who changed what, and when, across the CMS. Written only by
 * the activity log plugin (src/plugins/activityLog.ts); admins can read it, and
 * nobody can edit or delete an entry, so it stays a faithful record.
 */
export const ActivityLog: CollectionConfig = {
  slug: 'activityLog',
  labels: { singular: 'Activity', plural: 'Activity log' },
  admin: {
    group: 'Admin',
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'actor', 'action', 'createdAt'],
    description:
      'Every change in the CMS: who did it, when, and which fields changed. Entries are permanent and cannot be edited.',
  },
  defaultSort: '-createdAt',
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'summary', type: 'text', required: true, admin: { readOnly: true } },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [...ACTIVITY_ACTIONS],
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        { name: 'section', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'item', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'itemId', type: 'text', label: 'Item ID', admin: { readOnly: true, width: '33%' } },
      ],
    },
    {
      name: 'changedFields',
      type: 'text',
      hasMany: true,
      label: 'Changed fields',
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'actor',
          type: 'text',
          label: 'By',
          admin: { readOnly: true, width: '50%', description: 'The person’s email, or Website for public forms.' },
        },
        // A plain id, not a link to the user: a link would make the entry wait on the
        // user's row while a sign-in or account edit has it locked (a deadlock)
        {
          name: 'userId',
          type: 'number',
          label: 'User ID',
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    { name: 'sectionSlug', type: 'text', admin: { hidden: true } },
  ],
}
