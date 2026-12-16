/*
 * Gives every image slot its own media record (see src/lib/media-split.ts).
 *
 *   pnpm payload run src/scripts/split-shared-media.ts           # dry run: prints the plan
 *   APPLY=1 pnpm payload run src/scripts/split-shared-media.ts   # makes the changes
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { splitSharedMedia } from '@/lib/media-split'

const apply = process.env.APPLY === '1'
const payload = await getPayload({ config })
const changes = await splitSharedMedia(payload, { apply, log: console.log })
// The script runs outside the web server, so ask it to refresh the site
if (apply && changes > 0) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
      method: 'POST',
      headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET ?? '' },
    })
    console.log(response.ok ? 'Site refreshed.' : 'Could not refresh the site: use "Refresh the whole site" on the dashboard.')
  } catch {
    console.log('Site not running: it will show the changes once it starts and pages refresh.')
  }
}
console.log(`\n${changes} slot${changes === 1 ? '' : 's'} ${apply ? 'now have their own placeholder.' : 'would get their own placeholder. Run with APPLY=1 to make the changes.'}`)
process.exit(0)
