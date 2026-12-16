import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { LegalDocument } from '@/components/legal/LegalDocument'
import { getLegalPage, legalMetadata } from '@/lib/legal'

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata('privacy')
}

/** Privacy Policy ( /privacy ) — spec s6.10. Text lives in the CMS under Legal pages. */
export default async function PrivacyPolicyPage() {
  const page = await getLegalPage('privacy')
  if (!page) notFound()
  return <LegalDocument title={page.title} lastUpdated={page.lastUpdated} body={page.body as unknown as SerializedEditorState} />
}
