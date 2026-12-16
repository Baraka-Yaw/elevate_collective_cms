import Link from 'next/link'

import { JsonLd } from '@/components/seo/JsonLd'
import { cn } from '@/lib/cn'
import { siteUrl } from '@/lib/seo'

export type Crumb = { label: string; href: string }

type BreadcrumbsProps = {
  /** The trail, ending with the current page */
  items: Crumb[]
  /** The ground: paper text on dark heroes, plum on light */
  tone?: 'dark' | 'light'
  className?: string
}

/** Detail pages only (spec s5). Also outputs BreadcrumbList structured data (spec s12). */
export function Breadcrumbs({ items, tone = 'light', className }: BreadcrumbsProps) {
  const site = siteUrl()
  const structuredData = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: `${site}${item.href}`,
    })),
  }

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={cn('flex flex-wrap items-center gap-8 text-small', tone === 'dark' ? 'text-paper' : 'text-plum')}>
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={item.href} className="flex items-center gap-8">
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <>
                  <Link href={item.href} className="underline decoration-gold underline-offset-4 hover:no-underline">
                    {item.label}
                  </Link>
                  <span aria-hidden>/</span>
                </>
              )}
            </li>
          )
        })}
      </ol>
      <JsonLd data={structuredData} />
    </nav>
  )
}
