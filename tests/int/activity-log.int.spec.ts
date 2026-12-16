import 'dotenv/config'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload
let editor: User
const context = { disableRevalidate: true }
const EMAIL = 'activity-log-test@test.local'
const TEST = '[TEST] Activity log'

const entriesFor = async (itemId: string | number) =>
  (
    await payload.find({
      collection: 'activityLog',
      where: { itemId: { equals: String(itemId) } },
      sort: 'createdAt',
      overrideAccess: true,
      limit: 50,
    })
  ).docs

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
  editor = (await payload.create({
    collection: 'users',
    data: { email: EMAIL, password: 'activity-Log-123', role: 'editor' },
    context: { skipActivityLog: true },
  })) as User
})

afterAll(async () => {
  await payload.delete({ collection: 'faqs', where: { question: { like: TEST } }, context })
  await payload.delete({ collection: 'events', where: { title: { like: TEST } }, context })
  await payload.delete({
    collection: 'activityLog',
    where: { item: { like: TEST } },
    overrideAccess: true,
  })
  await payload.delete({
    collection: 'activityLog',
    where: { actor: { equals: EMAIL } },
    overrideAccess: true,
  })
  await payload.delete({
    collection: 'users',
    where: { email: { equals: EMAIL } },
    context: { skipActivityLog: true },
  })
})

describe('activity log', () => {
  it('records who created, changed and deleted an item, and which fields changed', async () => {
    const faq = await payload.create({
      collection: 'faqs',
      data: {
        question: `${TEST}: first?`,
        answer: {
          root: {
            type: 'root',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            children: [
              {
                type: 'paragraph',
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                textFormat: 0,
                children: [
                  {
                    type: 'text',
                    text: 'A test answer.',
                    detail: 0,
                    format: 0,
                    mode: 'normal',
                    style: '',
                    version: 1,
                  },
                ],
              },
            ],
          },
        },
        category: 'membership',
      } as never,
      user: editor,
      context,
    })
    await payload.update({
      collection: 'faqs',
      id: faq.id,
      data: { question: `${TEST}: second?` },
      user: editor,
      context,
    })
    // A save that changes nothing is not an entry
    await payload.update({
      collection: 'faqs',
      id: faq.id,
      data: { question: `${TEST}: second?` },
      user: editor,
      context,
    })
    await payload.delete({ collection: 'faqs', id: faq.id, user: editor, context })

    const entries = await entriesFor(faq.id)
    expect(entries.map((entry) => entry.action)).toEqual(['created', 'updated', 'deleted'])
    expect(entries.every((entry) => entry.actor === EMAIL)).toBe(true)
    expect(entries[1].changedFields).toEqual(['question'])
    expect(entries[1].summary).toBe(`Updated FAQ “${TEST}: second?”`)
  })

  it('records publishing, but not the draft autosaves made while typing', async () => {
    const start = new Date(Date.now() + 7 * 864e5).toISOString()
    const end = new Date(Date.now() + 7 * 864e5 + 2 * 36e5).toISOString()
    const event = await payload.create({
      collection: 'events',
      draft: true,
      data: {
        title: `${TEST} event`,
        _status: 'draft',
        startDateTime: start,
        endDateTime: end,
      } as never,
      user: editor,
      context,
    })
    // What the admin sends every 2 s while someone types
    await payload.update({
      collection: 'events',
      id: event.id,
      draft: true,
      data: { title: `${TEST} event (typing)` },
      user: editor,
      req: { query: { autosave: 'true' } } as unknown as PayloadRequest,
      context,
    })
    const actions = (await entriesFor(event.id)).map((entry) => entry.action)
    expect(actions).toEqual(['created'])
  })

  it('cannot be edited or deleted by anyone, and only admins can read it', async () => {
    const [entry] = (
      await payload.find({ collection: 'activityLog', limit: 1, overrideAccess: true })
    ).docs
    expect(entry).toBeDefined()
    const admin = {
      id: -1,
      role: 'admin',
      email: 'admin@test.local',
      collection: 'users',
    } as unknown as User
    await expect(
      payload.update({
        collection: 'activityLog',
        id: entry.id,
        data: { summary: 'changed' },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({
        collection: 'activityLog',
        id: entry.id,
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'activityLog', user: editor, overrideAccess: false }),
    ).rejects.toThrow()
    const asAdmin = await payload.find({
      collection: 'activityLog',
      user: admin,
      overrideAccess: false,
      limit: 1,
    })
    expect(asAdmin.totalDocs).toBeGreaterThan(0)
  })
})
