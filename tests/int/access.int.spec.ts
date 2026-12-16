import 'dotenv/config'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload

const as = (role: User['role']) => ({ id: -1, role, email: `${role}@test.local`, collection: 'users' }) as unknown as User
const context = { disableRevalidate: true }
const TEST = '[TEST]'

const applicationData = {
  firstName: 'Ama',
  lastName: 'Test',
  email: 'ama.test@example.com',
  phone: '+233200000000',
  city: 'Accra',
  ageRange: '25–34',
  occupation: 'Designer',
  industry: 'Creative & media',
  heardFrom: 'instagram',
  hopeToGain: 'x'.repeat(60),
  canContribute: 'y'.repeat(60),
  interests: ['conversations'],
  agreedToCodeOfConduct: true,
  consentToDataProcessing: true,
  status: 'new',
} satisfies RequiredDataFromCollectionSlug<'applications'>

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

afterAll(async () => {
  await payload.delete({ collection: 'applications', where: { lastName: { equals: 'Test' } }, context })
  await payload.delete({ collection: 'events', where: { title: { like: TEST } }, context })
})

describe('personal data (spec s10)', () => {
  for (const collection of ['applications', 'eventInterest', 'contactMessages'] as const) {
    it(`${collection} cannot be read anonymously or by editors`, async () => {
      await expect(payload.find({ collection, overrideAccess: false })).rejects.toThrow()
      await expect(payload.find({ collection, overrideAccess: false, user: as('editor') })).rejects.toThrow()
    })

    it(`${collection} can be read by reviewers`, async () => {
      await expect(payload.find({ collection, overrideAccess: false, user: as('reviewer') })).resolves.toBeDefined()
    })
  }
})

describe('WhatsApp invite link (spec s16 rule 7)', () => {
  it('is never returned to anonymous readers, editors or reviewers', async () => {
    await payload.updateGlobal({ slug: 'siteSettings', data: { whatsappInviteUrl: 'https://chat.whatsapp.com/test' }, context })
    try {
      for (const user of [undefined, as('editor'), as('reviewer')]) {
        const settings = await payload.findGlobal({ slug: 'siteSettings', overrideAccess: false, user })
        expect(settings.whatsappInviteUrl).toBeUndefined()
      }
      const asAdmin = await payload.findGlobal({ slug: 'siteSettings', overrideAccess: false, user: as('admin') })
      expect(asAdmin.whatsappInviteUrl).toBe('https://chat.whatsapp.com/test')
    } finally {
      await payload.updateGlobal({ slug: 'siteSettings', data: { whatsappInviteUrl: null }, context })
    }
  })
})

describe('roles (spec s10)', () => {
  it('reviewers cannot create content; editors can read drafts', async () => {
    const emptyAnswer = { root: { type: 'root', children: [], direction: null, format: '' as const, indent: 0, version: 1 } }
    await expect(
      payload.create({
        collection: 'faqs',
        overrideAccess: false,
        user: as('reviewer'),
        data: { question: TEST, answer: emptyAnswer, category: 'membership' },
      }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'events', overrideAccess: false, user: as('editor'), draft: true })).resolves.toBeDefined()
  })

  it('editors cannot change site settings', async () => {
    await expect(
      payload.updateGlobal({ slug: 'siteSettings', overrideAccess: false, user: as('editor'), data: { tagline: 'x' } }),
    ).rejects.toThrow()
  })
})

describe('drafts', () => {
  it('anonymous visitors only see published events', async () => {
    const media = await payload.find({ collection: 'media', limit: 1 })
    await payload.create({
      collection: 'events',
      context,
      draft: true,
      data: {
        _status: 'draft',
        title: `${TEST} Draft event`,
        format: 'conversation',
        startDateTime: '2030-01-01T18:00:00.000Z',
        endDateTime: '2030-01-01T21:00:00.000Z',
        venueName: 'Test venue',
        city: 'Accra',
        coverImage: media.docs[0].id,
        excerpt: 'x',
        rsvpMode: 'interest',
      },
    })
    const visible = await payload.find({ collection: 'events', overrideAccess: false, where: { title: { like: TEST } } })
    expect(visible.totalDocs).toBe(0)
  })

  it('generates event slugs as event-name-month-year', async () => {
    const media = await payload.find({ collection: 'media', limit: 1 })
    const event = await payload.create({
      collection: 'events',
      context,
      data: {
        _status: 'published',
        title: `${TEST} Elevate Conversations`,
        format: 'conversation',
        startDateTime: '2027-03-13T18:00:00.000Z',
        endDateTime: '2027-03-13T21:00:00.000Z',
        venueName: 'Test venue',
        city: 'Accra',
        coverImage: media.docs[0].id,
        excerpt: 'x',
        rsvpMode: 'interest',
      },
    })
    expect(event.slug).toBe('test-elevate-conversations-march-2027')
  })
})

describe('applications', () => {
  it('logs every status change with time and reviewer', async () => {
    const created = await payload.create({ collection: 'applications', context, data: applicationData })
    expect(created.status).toBe('new')
    expect(created.statusHistory).toHaveLength(1)

    const updated = await payload.update({
      collection: 'applications',
      id: created.id,
      context,
      data: { status: 'in-review' },
    })
    expect(updated.statusHistory?.map((entry) => entry.status)).toEqual(['new', 'in-review'])
    expect(updated.statusHistory?.[1]?.changedAt).toBeTruthy()
  })

  it('rejects answers shorter than 50 characters', async () => {
    await expect(
      payload.create({ collection: 'applications', context, data: { ...applicationData, hopeToGain: 'too short' } }),
    ).rejects.toThrow()
  })
})
