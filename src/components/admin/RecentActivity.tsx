import Link from 'next/link'
import type { ServerProps } from 'payload'

const TIME = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' })

/** "5 minutes ago", "yesterday", "3 days ago" */
function ago(iso: string) {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return TIME.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

/** Dashboard: the latest changes across the CMS, for admins (the activity log). */
export async function RecentActivity({ payload, user }: ServerProps) {
  if ((user as { role?: string } | undefined)?.role !== 'admin') return null
  const { docs } = await payload.find({ collection: 'activityLog', limit: 8, sort: '-createdAt', depth: 0, overrideAccess: true })

  return (
    <section className="elevate-activity" aria-labelledby="elevate-activity-title">
      <div className="elevate-activity__head">
        <h2 id="elevate-activity-title">Recent activity</h2>
        <Link href="/admin/collections/activityLog">View the full activity log</Link>
      </div>
      {docs.length === 0 ? (
        <p className="elevate-activity__empty">Nothing yet. Changes in the CMS will appear here.</p>
      ) : (
        <ul>
          {docs.map((entry) => (
            <li key={entry.id}>
              <Link href={`/admin/collections/activityLog/${entry.id}`}>{entry.summary}</Link>
              <span>
                {entry.actor ?? 'System'} · <time dateTime={entry.createdAt}>{ago(entry.createdAt)}</time>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
