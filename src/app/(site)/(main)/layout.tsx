import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { getSiteContent } from '@/lib/site-content'

/** Every public page except Apply: the floating header, the page, the footer. */
export default async function MainLayout({ children }: { children: ReactNode }) {
  const content = await getSiteContent()
  return (
    <>
      <SiteHeader content={content} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter content={content} />
    </>
  )
}
