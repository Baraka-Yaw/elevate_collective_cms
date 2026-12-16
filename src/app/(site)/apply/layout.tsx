import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr'

import { Logo } from '@/components/brand/Logo'
import { Container } from '@/components/layout/Container'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { getSiteContent } from '@/lib/site-content'

/**
 * Focused layout for applying (spec s6.8): only the logo and "Back to site" in the
 * header, and no footer links, so nothing pulls the applicant away.
 */
export default async function ApplyLayout({ children }: { children: ReactNode }) {
  const { brand } = await getSiteContent()
  return (
    <>
      <header data-header-tone="light" data-logo-ground="light" className="relative z-10 bg-canvas">
        <Container className="flex h-(--header-h) items-center justify-between pt-16 text-plum">
          <Logo brand={brand} wordmarkClassName="hidden md:inline-flex" monogramClassName="md:hidden" />
          <div className="flex items-center gap-8">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex min-h-(--tap-min) items-center gap-8 rounded-pill px-12 text-button hover:text-mulberry"
            >
              <ArrowLeftIcon aria-hidden size={18} weight="light" />
              Back to site
            </Link>
          </div>
        </Container>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-canvas py-32">
        <Container>
          <p className="text-small text-espresso">© {new Date().getFullYear()} Elevate Collective</p>
        </Container>
      </footer>
    </>
  )
}
