import type { CollectionConfig } from 'payload'

import { isAdmin, isReviewer } from '@/access/roles'

/**
 * Personal data: never readable anonymously (spec s10). Records are created by the
 * event-interest server action through the Local API, not the public API.
 */
export const EventInterest: CollectionConfig = {
  slug: 'eventInterest',
  labels: { singular: 'Event interest', plural: 'Event interest' },
  admin: {
    useAsTitle: 'name',
    group: 'People data',
    defaultColumns: ['name', 'email', 'event', 'isMember', 'createdAt'],
  },
  access: { read: isReviewer, update: isReviewer, create: isAdmin, delete: isAdmin },
  fields: [
    { name: 'event', type: 'relationship', relationTo: 'events', required: true, index: true },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'isMember', type: 'checkbox', label: 'Already a member', defaultValue: false },
  ],
}
