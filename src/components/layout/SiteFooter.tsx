import Link from 'next/link'

import { Logo } from '@/components/brand/Logo'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { Container } from '@/components/layout/Container'
import type { SiteContent } from '@/lib/site-content'

/**
 * Site footer (spec s7; clean layout): light and quiet. Logo, tagline and the
 * newsletter on the left, link columns on the right, a hairline and the small print.
 */
export function SiteFooter({ content }: { content: SiteContent }) {
  const year = new Date().getFullYear()

  return (
    <footer
      id="site-footer"
      data-analytics-location="footer"
      data-header-tone="light"
      className="border-t border-espresso/8 bg-canvas pt-(--section-y-compact) pb-48 text-espresso"
    >
      <Container>
        <div className="grid gap-48 lg:grid-cols-12 lg:gap-24">
          <div className="flex flex-col gap-16 lg:col-span-5">
            <Logo brand={content.brand} className="self-start" />
            <p className="max-w-[360px] text-body text-ink-muted">{content.tagline}</p>
            <div className="mt-8 max-w-[420px]">
              <NewsletterForm tone="light" source="footer" turnstileSiteKey={process.env.TURNSTILE_SITE_KEY} />
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-32 md:grid-cols-4 md:gap-24 lg:col-span-7">
            {content.footerColumns.map((column) => (
              <div key={column.title}>
                <h2 className="text-small font-semibold">{column.title}</h2>
                <ul className="mt-8">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-(--tap-min) items-center text-small text-ink-muted transition-colors duration-200 hover:text-espresso"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-64 flex flex-col gap-8 border-t border-espresso/8 pt-24 text-small text-ink-muted md:flex-row md:justify-between">
          <p>© {year} Elevate Collective. All rights reserved.</p>
          <p>{content.rallyingLine}</p>
        </div>
      </Container>
    </footer>
  )
}
