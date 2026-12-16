import Link from 'next/link'
import type { ServerProps } from 'payload'

import { RefreshSiteButton } from './RefreshSiteButton'

/** Dashboard welcome: a greeting and the shortcuts each role uses most. */
export async function DashboardWelcome({ payload, user }: ServerProps) {
  const person = user as { name?: string | null; email?: string; role?: string } | undefined
  const role = person?.role ?? 'editor'
  const name = person?.name?.split(' ')[0] || person?.email?.split('@')[0] || 'there'
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Africa/Accra' }).format(new Date()))
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const site = process.env.NEXT_PUBLIC_SITE_URL || '/'

  const canEdit = role === 'admin' || role === 'editor'
  const canReview = role === 'admin' || role === 'reviewer'
  const waiting = canReview
    ? (await payload.count({ collection: 'applications', where: { status: { equals: 'new' } } })).totalDocs
    : 0

  const roleLine: Record<string, string> = {
    admin: 'You can edit everything, including users and settings.',
    editor: 'You can publish events, stories, people, FAQs, page copy and photos.',
    reviewer: 'You can review applications and event interest, and read contact messages.',
  }

  return (
    <section className="elevate-welcome" aria-labelledby="elevate-welcome-title">
      <p className="elevate-welcome__eyebrow">Elevate Collective CMS</p>
      <h1 id="elevate-welcome-title">
        {greeting}, {name}.
      </h1>
      <p>{roleLine[role] ?? roleLine.editor}</p>
      <nav className="elevate-welcome__actions" aria-label="Quick actions">
        {canReview && (
          <Link
            className={waiting ? 'elevate-welcome__primary' : undefined}
            href="/admin/collections/applications?where[status][equals]=new"
          >
            {waiting ? `Review ${waiting} new application${waiting === 1 ? '' : 's'}` : 'Applications'}
          </Link>
        )}
        {canEdit && (
          <>
            <Link className={!waiting ? 'elevate-welcome__primary' : undefined} href="/admin/collections/events/create">
              New event
            </Link>
            <Link href="/admin/collections/stories/create">New story</Link>
            <Link href="/admin/collections/media/create">Upload photos</Link>
            <RefreshSiteButton />
          </>
        )}
        <a href={site} target="_blank" rel="noopener">
          View the site ↗
        </a>
      </nav>
    </section>
  )
}
