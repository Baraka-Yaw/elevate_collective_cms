import type { Metadata } from 'next'

import { BrandDefs, Logo } from '@/components/brand/Logo'
import { NotFoundView } from '@/components/errors/NotFoundView'
import { getSiteContent } from '@/lib/site-content'
import '@/styles/globals.css'

import { outfit } from './fonts'

export const metadata: Metadata = {
  title: 'Page not found — Elevate Collective',
  robots: { index: false },
}

/**
 * 404 for any URL that matches no route (spec s6.10). The site has two root
 * layouts (site and admin), so this page brings its own document, styles and font.
 */
export default async function GlobalNotFound() {
  const { brand } = await getSiteContent()
  return (
    <html lang="en-GB" className={outfit.variable}>
      <body>
        <BrandDefs />
        <header className="absolute inset-x-0 top-0 z-10 flex justify-center pt-24 text-paper">
          <Logo brand={brand} />
        </header>
        <main id="main">
          <NotFoundView />
        </main>
      </body>
    </html>
  )
}
