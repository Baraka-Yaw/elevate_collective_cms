import type { Access, FieldAccess, PayloadRequest } from 'payload'

/*
 * Roles and permissions — spec section 10.
 *   Admin:    everything, including users and settings
 *   Editor:   publishes events, stories, people, testimonials, FAQs, page copy, media
 *   Reviewer: reads and updates applications and event interest; reads contact messages
 * Personal data is never readable anonymously.
 */

export const ROLES = ['admin', 'editor', 'reviewer'] as const
export type Role = (typeof ROLES)[number]

type WithUser = { req: PayloadRequest }

const hasRole =
  (...roles: Role[]) =>
  ({ req }: WithUser) =>
    Boolean(req.user && 'role' in req.user && roles.includes(req.user.role as Role))

export const isAdmin = hasRole('admin')
export const isEditor = hasRole('admin', 'editor')
export const isReviewer = hasRole('admin', 'reviewer')
export const isLoggedIn = ({ req }: WithUser) => Boolean(req.user)

export const adminFieldOnly: FieldAccess = ({ req }) => isAdmin({ req })

export const anyone: Access = () => true

/** Editors see drafts; everyone else sees published documents only. */
export const publishedOrEditor: Access = ({ req }) => {
  if (isEditor({ req })) return true
  return { _status: { equals: 'published' } }
}
