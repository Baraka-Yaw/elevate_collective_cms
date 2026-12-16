import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { isAdmin, isReviewer } from '@/access/roles'
import {
  applicationAccepted,
  applicationDeclined,
  applicationReceived,
  applicationWaitlisted,
  newApplicationForTeam,
} from '@/emails/templates'
import { sendTemplate } from '@/lib/email'
import { labelFor } from '@/lib/taxonomy'
import { AGE_RANGES, HEARD_FROM, INTERESTS } from '@/lib/application-options'
import type { Application } from '@/payload-types'

export const APPLICATION_STATUSES = [
  { label: 'New', value: 'new' },
  { label: 'In review', value: 'in-review' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Waitlisted', value: 'waitlisted' },
  { label: 'Declined', value: 'declined' },
]

/** Every status change is logged with who made it and when (spec s8). */
const logStatusChange: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  const previous = operation === 'create' ? undefined : originalDoc?.status
  if (data.status && data.status !== previous) {
    data.statusHistory = [
      ...(originalDoc?.statusHistory ?? []),
      { status: data.status, changedBy: req.user?.id ?? null, changedAt: new Date().toISOString() },
    ]
  }
  return data
}

/**
 * Automatic emails (spec s8): received + team notification on submit; one email
 * per decision. Pass context.disableEmails to skip (seed, tests).
 */
const sendApplicationEmails: CollectionAfterChangeHook<Application> = async ({
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  if (context.disableEmails) return doc
  const { payload } = req
  const decided = operation === 'update' && previousDoc?.status !== doc.status
  if (operation !== 'create' && !decided) return doc

  // Local API, so admin-only fields (the WhatsApp link) are readable here, on the server only
  const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0, req })
  const firstName = doc.firstName

  if (operation === 'create') {
    await sendTemplate(
      payload,
      doc.email,
      applicationReceived({
        firstName,
        cadence: settings.applicationReviewCadence || 'every month',
        days: settings.responseTimeDays ?? 14,
      }),
    )
    const team = process.env.TEAM_NOTIFY_EMAIL
    if (team) {
      await sendTemplate(
        payload,
        team,
        newApplicationForTeam({
          name: `${doc.firstName} ${doc.lastName}`,
          email: doc.email,
          city: doc.city,
          occupation: doc.occupation,
          industry: doc.industry,
          heardFrom: labelFor(HEARD_FROM, doc.heardFrom),
          adminUrl: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/collections/applications/${doc.id}`,
        }),
      )
    }
    return doc
  }

  if (doc.status === 'accepted') {
    if (!settings.whatsappInviteUrl) payload.logger.warn('Accepted email sent without a WhatsApp link: set it in Site settings')
    await sendTemplate(payload, doc.email, applicationAccepted({ firstName, whatsappUrl: settings.whatsappInviteUrl ?? null }))
  } else if (doc.status === 'waitlisted') {
    await sendTemplate(payload, doc.email, applicationWaitlisted({ firstName }))
  } else if (doc.status === 'declined') {
    await sendTemplate(payload, doc.email, applicationDeclined({ firstName, instagramUrl: settings.social?.instagram ?? null }))
  }
  return doc
}

const lengthBetween = (min: number, max: number) => (value: unknown) => {
  const length = typeof value === 'string' ? value.trim().length : 0
  return length >= min && length <= max ? true : `Write between ${min} and ${max} characters.`
}

/**
 * Membership applications (spec s8). Personal data: never readable anonymously.
 * Created by the apply server action through the Local API. Status-change emails
 * are added with the apply flow in step (h).
 */
export const Applications: CollectionConfig = {
  slug: 'applications',
  admin: {
    useAsTitle: 'email',
    group: 'People data',
    defaultColumns: ['firstName', 'lastName', 'email', 'city', 'status', 'createdAt'],
    listSearchableFields: ['firstName', 'lastName', 'email', 'occupation'],
  },
  access: { read: isReviewer, update: isReviewer, create: isAdmin, delete: isAdmin },
  hooks: { beforeChange: [logStatusChange], afterChange: [sendApplicationEmails] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '1 · About you',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'firstName', type: 'text', required: true, maxLength: 50 },
                { name: 'lastName', type: 'text', required: true, maxLength: 50 },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', required: true, index: true },
                { name: 'phone', type: 'text', required: true, label: 'Phone (WhatsApp)' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'city', type: 'text', required: true },
                {
                  name: 'ageRange',
                  type: 'select',
                  required: true,
                  options: AGE_RANGES.map((range) => ({ label: range, value: range })),
                },
              ],
            },
          ],
        },
        {
          label: '2 · Your world',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'occupation', type: 'text', required: true, label: 'Occupation / role' },
                { name: 'organisation', type: 'text', label: 'Organisation or business' },
              ],
            },
            {
              name: 'industry',
              type: 'text',
              required: true,
              admin: { description: 'Chosen from the list in Site settings.' },
            },
            { name: 'profileUrl', type: 'text', label: 'LinkedIn or Instagram profile' },
            {
              type: 'row',
              fields: [
                { name: 'heardFrom', type: 'select', required: true, options: [...HEARD_FROM] },
                { name: 'referredBy', type: 'text', label: 'Referred by a member' },
              ],
            },
          ],
        },
        {
          label: '3 · Why Elevate',
          fields: [
            {
              name: 'hopeToGain',
              type: 'textarea',
              required: true,
              label: 'What do you hope to gain from Elevate?',
              validate: lengthBetween(50, 600),
            },
            {
              name: 'canContribute',
              type: 'textarea',
              required: true,
              label: 'What can you contribute to the community?',
              validate: lengthBetween(50, 600),
            },
            {
              name: 'interests',
              type: 'select',
              hasMany: true,
              required: true,
              options: [...INTERESTS],
            },
            {
              type: 'row',
              fields: [
                { name: 'agreedToCodeOfConduct', type: 'checkbox', required: true },
                { name: 'consentToDataProcessing', type: 'checkbox', required: true },
                { name: 'subscribeToNewsletter', type: 'checkbox', defaultValue: false },
              ],
            },
          ],
        },
        {
          label: 'Source',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'utmSource', type: 'text', admin: { readOnly: true } },
                { name: 'utmMedium', type: 'text', admin: { readOnly: true } },
                { name: 'utmCampaign', type: 'text', admin: { readOnly: true } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: APPLICATION_STATUSES,
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewer',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Only reviewers and admins see this.' },
    },
    {
      name: 'statusHistory',
      type: 'array',
      admin: { readOnly: true, initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'status', type: 'select', options: APPLICATION_STATUSES },
            { name: 'changedBy', type: 'relationship', relationTo: 'users' },
            { name: 'changedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
          ],
        },
      ],
    },
  ],
}
