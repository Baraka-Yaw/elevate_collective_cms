import type { CollectionConfig } from 'payload'

import { isAdmin, isReviewer } from '@/access/roles'
import { ENQUIRY_TYPES } from '@/lib/validation/contact'

/** Personal data: created by the contact server action; never readable anonymously. */
export const ContactMessages: CollectionConfig = {
  slug: 'contactMessages',
  labels: { singular: 'Contact message', plural: 'Contact messages' },
  admin: {
    useAsTitle: 'name',
    group: 'People data',
    defaultColumns: ['name', 'enquiryType', 'status', 'createdAt'],
  },
  access: { read: isReviewer, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
      ],
    },
    { name: 'enquiryType', type: 'select', required: true, options: [...ENQUIRY_TYPES] },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
