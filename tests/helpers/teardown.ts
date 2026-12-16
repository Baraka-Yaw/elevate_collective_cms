import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

/**
 * Runs once after the end-to-end suite: removes the activity log entries the tests
 * themselves caused (their temporary accounts, test items, and saves they put back),
 * so the real log only shows real activity.
 */
export default async function teardown() {
  const payload = await getPayload({ config })
  const { totalDocs } = await payload.delete({
    collection: 'activityLog',
    overrideAccess: true,
    where: {
      or: [
        { actor: { like: 'cms-e2e-' } },
        { actor: { equals: 'dev@payloadcms.com' } },
        { item: { like: 'cms-e2e-' } },
        { item: { equals: 'dev@payloadcms.com' } },
        { item: { like: '[TEST]' } },
        { item: { like: '@example.com' } },
        { item: { like: 'e2e-test-loop' } },
        { item: { equals: 'upload-check.png' } },
      ],
    },
  }).then((result) => ({ totalDocs: result.docs.length }))
  payload.logger.info(`Removed ${totalDocs} activity log entries made by the tests`)
}
