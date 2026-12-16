import 'dotenv/config'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'

const INVITE = 'https://chat.whatsapp.com/test-invite'
let payload: Payload
let sent: { to: string; subject: string; html: string }[] = []

const applicant = {
  firstName: 'Kojo',
  lastName: '[EMAIL TEST]',
  email: `email.test+${Date.now()}@example.com`,
  phone: '+233201234567',
  city: 'Accra',
  ageRange: '25–34',
  occupation: 'Engineer',
  industry: 'Technology',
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
  vi.spyOn(payload, 'sendEmail').mockImplementation(async (message) => {
    const { to, subject, html } = message as { to: string; subject: string; html: string }
    sent.push({ to, subject, html })
    return {}
  })
  await payload.updateGlobal({ slug: 'siteSettings', data: { whatsappInviteUrl: INVITE }, context: { disableRevalidate: true } })
})

beforeEach(() => {
  sent = []
})

afterAll(async () => {
  await payload.delete({ collection: 'applications', where: { lastName: { equals: '[EMAIL TEST]' } }, context: { disableEmails: true } })
  await payload.updateGlobal({ slug: 'siteSettings', data: { whatsappInviteUrl: null }, context: { disableRevalidate: true } })
  vi.restoreAllMocks()
})

describe('application emails (spec s8)', () => {
  it('sends "received" to the applicant and a notification to the team on submit', async () => {
    await payload.create({ collection: 'applications', data: { ...applicant, email: `a.${applicant.email}` } })
    expect(sent.map((email) => email.subject)).toEqual(['We’ve received your application', 'New application: Kojo [EMAIL TEST]'])
    expect(sent[1].to).toBe(process.env.TEAM_NOTIFY_EMAIL)
    // The WhatsApp link never goes out before acceptance
    expect(sent.some((email) => email.html.includes(INVITE))).toBe(false)
  })

  it('sends one email per decision, and only Accepted carries the WhatsApp link', async () => {
    const outcomes = [
      ['accepted', 'Welcome to Elevate Collective', true],
      ['waitlisted', 'Your application to Elevate Collective', false],
      ['declined', 'Your application to Elevate Collective', false],
    ] as const

    for (const [status, subject, hasInvite] of outcomes) {
      const created = await payload.create({
        collection: 'applications',
        data: { ...applicant, email: `${status}.${applicant.email}` },
        context: { disableEmails: true },
      })
      sent = []
      await payload.update({ collection: 'applications', id: created.id, data: { status: 'in-review' } })
      expect(sent).toHaveLength(0) // "In review" sends nothing

      await payload.update({ collection: 'applications', id: created.id, data: { status } })
      expect(sent).toHaveLength(1)
      expect(sent[0].subject).toBe(subject)
      expect(sent[0].html.includes(INVITE)).toBe(hasInvite)
    }
  })
})
