import type { Metadata } from 'next'

import { NotFoundView } from '@/components/errors/NotFoundView'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

/** 404 for pages that exist but have no content at this address (unknown event or story). */
export default function NotFound() {
  return <NotFoundView />
}
