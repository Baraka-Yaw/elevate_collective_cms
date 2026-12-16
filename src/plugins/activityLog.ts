import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  GlobalAfterChangeHook,
  GlobalConfig,
  Plugin,
  PayloadRequest,
} from 'payload'

import { ActivityLog, type ActivityAction } from '@/collections/ActivityLog'

/*
 * Activity log plugin: records who created, changed, published, unpublished or
 * deleted what in every collection and global (including those added by other
 * plugins, so list it last), plus admin sign-ins and sign-outs. Entries go into
 * the read-only activityLog collection; a failed entry is logged and never blocks
 * the change itself.
 *
 * Skipped on purpose: draft autosaves (events and stories save every 2 s while
 * typing), saves that change nothing, and Payload's own internal collections.
 */

const SKIP_COLLECTIONS = new Set(['activityLog'])
const isInternal = (slug: string) => slug.startsWith('payload-') || SKIP_COLLECTIONS.has(slug)

// Bookkeeping fields that change on their own and say nothing about the edit
const IGNORED_FIELDS = new Set([
  'id',
  'createdAt',
  'updatedAt',
  '_status',
  'sizes',
  'url',
  'thumbnailURL',
  'blurDataURL',
  'prefix',
  '_objectkey',
  'filesize',
  'hash',
  'salt',
  'sessions',
  'loginAttempts',
  'lockUntil',
  'resetPasswordToken',
  'resetPasswordExpiration',
])

/** Collections whose new entries come from the public website, not a signed-in person */
const PUBLIC_FORMS = new Set(['applications', 'contactMessages', 'eventInterest'])

type Doc = Record<string, unknown>

/** Compare values without being fooled by populated relationships (objects vs ids) */
function normalise(value: unknown): string {
  return JSON.stringify(value ?? null, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v) && 'id' in v && 'createdAt' in v ? (v as Doc).id : v,
  )
}

function changedFields(doc: Doc, previous: Doc | undefined): string[] {
  if (!previous) return []
  const keys = new Set([...Object.keys(doc), ...Object.keys(previous)])
  return [...keys].filter((key) => !IGNORED_FIELDS.has(key) && normalise(doc[key]) !== normalise(previous[key])).sort()
}

function labelOf(label: unknown, fallback: string): string {
  return typeof label === 'string' ? label : fallback
}

function titleOf(doc: Doc, useAsTitle: string | undefined): string {
  const value = (useAsTitle && doc[useAsTitle]) || doc.title || doc.name || doc.filename || doc.email
  return typeof value === 'string' && value.trim() ? value.trim() : `#${String(doc.id ?? '')}`
}

function actorOf(req: PayloadRequest, collectionSlug?: string, action?: ActivityAction) {
  const user = req.user as { id?: number | string; email?: string } | null | undefined
  if (user?.email) return { actor: user.email, user: user.id }
  if (collectionSlug && action === 'created' && PUBLIC_FORMS.has(collectionSlug)) return { actor: 'Website', user: undefined }
  return { actor: 'System', user: undefined }
}

const VERBS: Record<ActivityAction, string> = {
  created: 'Created',
  updated: 'Updated',
  published: 'Published',
  unpublished: 'Unpublished',
  deleted: 'Deleted',
  'signed-in': 'Signed in',
  'signed-out': 'Signed out',
}

async function record(
  req: PayloadRequest,
  entry: {
    action: ActivityAction
    section: string
    sectionSlug: string
    item?: string
    itemId?: string
    changedFields?: string[]
    actor: string
    user?: number | string
  },
) {
  const { user, ...fields } = entry
  const what = entry.item ? `${entry.section} “${entry.item}”` : entry.section
  const summary =
    entry.action === 'signed-in' || entry.action === 'signed-out' ? `${VERBS[entry.action]}` : `${VERBS[entry.action]} ${what}`
  try {
    // Written on its own connection, not inside the save's transaction: if an entry
    // ever failed, it must not roll back the editor's change with it
    await req.payload.create({
      collection: 'activityLog',
      data: { ...fields, summary, userId: typeof user === 'number' && user > 0 ? user : undefined },
      overrideAccess: true,
      context: { skipActivityLog: true },
    })
  } catch (error) {
    // A failed log entry must never fail the editor's save
    req.payload.logger.error({ msg: 'Could not write the activity log', error })
  }
}

const isAutosave = (req: PayloadRequest) => {
  const autosave = (req.query as Doc | undefined)?.autosave
  return autosave === true || autosave === 'true'
}

function collectionHooks(collection: CollectionConfig) {
  const section = labelOf(collection.labels?.singular, collection.slug)
  const useAsTitle = collection.admin?.useAsTitle

  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req, context }) => {
    if (context?.skipActivityLog || isAutosave(req)) return doc
    let action: ActivityAction = operation === 'create' ? 'created' : 'updated'
    const fields = operation === 'update' ? changedFields(doc, previousDoc) : []
    if (operation === 'update') {
      const before = (previousDoc as Doc | undefined)?._status
      const after = (doc as Doc)._status
      if (before !== after && after === 'published') action = 'published'
      else if (before === 'published' && after === 'draft') action = 'unpublished'
      else if (fields.length === 0) return doc // nothing actually changed
    }
    await record(req, {
      action,
      section,
      sectionSlug: collection.slug,
      item: titleOf(doc, useAsTitle),
      itemId: String(doc.id),
      changedFields: fields,
      ...actorOf(req, collection.slug, action),
    })
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook = async ({ doc, req, context }) => {
    if (context?.skipActivityLog) return doc
    await record(req, {
      action: 'deleted',
      section,
      sectionSlug: collection.slug,
      item: titleOf(doc, useAsTitle),
      itemId: String(doc.id),
      ...actorOf(req),
    })
    return doc
  }

  return { afterChange, afterDelete }
}

function globalHook(global: GlobalConfig): GlobalAfterChangeHook {
  const section = labelOf(global.label, global.slug)
  return async ({ doc, previousDoc, req, context }) => {
    if (context?.skipActivityLog || isAutosave(req)) return doc
    const fields = changedFields(doc, previousDoc)
    if (fields.length === 0) return doc
    await record(req, { action: 'updated', section, sectionSlug: global.slug, changedFields: fields, ...actorOf(req) })
    return doc
  }
}

export const activityLogPlugin =
  (): Plugin =>
  (config) => ({
    ...config,
    collections: [
      ...(config.collections ?? []).map((collection) => {
        if (isInternal(collection.slug)) return collection
        const { afterChange, afterDelete } = collectionHooks(collection)
        const hooks = { ...collection.hooks }
        hooks.afterChange = [...(hooks.afterChange ?? []), afterChange]
        hooks.afterDelete = [...(hooks.afterDelete ?? []), afterDelete]
        // Admin sign-ins and sign-outs
        if (collection.auth) {
          hooks.afterLogin = [
            ...(hooks.afterLogin ?? []),
            async ({ req, user }) => {
              const person = user as { id: number; email: string }
              await record(req, {
                action: 'signed-in',
                section: 'Admin',
                sectionSlug: collection.slug,
                actor: person.email,
                user: person.id,
              })
              return user
            },
          ]
          hooks.afterLogout = [
            ...(hooks.afterLogout ?? []),
            async ({ req }) => {
              await record(req, { action: 'signed-out', section: 'Admin', sectionSlug: collection.slug, ...actorOf(req) })
            },
          ]
        }
        return { ...collection, hooks }
      }),
      ActivityLog,
    ],
    globals: (config.globals ?? []).map((global) => ({
      ...global,
      hooks: { ...global.hooks, afterChange: [...(global.hooks?.afterChange ?? []), globalHook(global)] },
    })),
  })
