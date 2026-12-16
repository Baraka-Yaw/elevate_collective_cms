import config from '@payload-config'
import { revalidatePath, revalidateTag } from 'next/cache'
import { getPayload } from 'payload'

import { ALL_CONTENT_TAGS } from '@/hooks/revalidate'

/*
 * POST /api/revalidate — refreshes the whole public site (spec s9: api/revalidate).
 * Saves in the CMS already refresh what they change; this is for changes made
 * outside it (scripts, imports, database fixes) and the dashboard's safety-net
 * button. Allowed for signed-in admins and editors, or with REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET
  const bySecret = Boolean(secret) && request.headers.get('x-revalidate-secret') === secret

  if (!bySecret) {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: request.headers })
    const role = (user as { role?: string } | null)?.role
    if (role !== 'admin' && role !== 'editor') return Response.json({ ok: false }, { status: 401 })
  }

  for (const tag of ALL_CONTENT_TAGS) revalidateTag(tag, { expire: 0 })
  revalidatePath('/', 'layout')
  return Response.json({ ok: true, refreshedAt: new Date().toISOString() })
}
