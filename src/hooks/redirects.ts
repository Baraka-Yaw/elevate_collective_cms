import type { CollectionAfterChangeHook } from 'payload'

/**
 * When a published page's slug changes, keep the old URL working with a 301
 * (spec s5 URL rules). Redirects are editable in the CMS under Redirects.
 */
export const redirectOnSlugChange =
  (basePath: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req, operation }) => {
    if (operation !== 'update') return doc
    if (!previousDoc?.slug || previousDoc.slug === doc.slug) return doc
    if (previousDoc._status !== 'published') return doc

    const from = `${basePath}/${previousDoc.slug}`
    const to = `${basePath}/${doc.slug}`

    // Point any redirect that targeted the old URL at the new one, so there are no chains.
    await req.payload.update({
      collection: 'redirects',
      where: { 'to.url': { equals: from } },
      data: { to: { type: 'custom', url: to } },
      req,
    })
    // Remove a redirect that would now loop back to the live page.
    await req.payload.delete({ collection: 'redirects', where: { from: { equals: to } }, req })
    await req.payload.create({
      collection: 'redirects',
      data: { from, to: { type: 'custom', url: to }, type: '301' },
      req,
    })
    return doc
  }
