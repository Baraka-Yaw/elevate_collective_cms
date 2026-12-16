import config from '@payload-config'
import { getPayload } from 'payload'

/**
 * The CMS redirect for a path that no longer exists, if any (spec s5: changed slugs
 * keep a 301). Detail pages call this before showing the 404.
 */
export async function findRedirect(path: string): Promise<{ to: string; permanent: boolean } | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'redirects',
    where: { from: { equals: path } },
    limit: 1,
    depth: 1,
  })
  const redirect = docs[0]
  if (!redirect) return null

  const { to } = redirect
  let target: string | null = null
  if (to?.type === 'custom') target = to.url ?? null
  else if (to?.reference && typeof to.reference.value === 'object') {
    const collection = to.reference.relationTo
    target = `/${collection}/${to.reference.value.slug}`
  }
  return target ? { to: target, permanent: redirect.type !== '302' } : null
}
