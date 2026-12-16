import Link from 'next/link'

import { glassClassName } from '@/components/glass/Glass'
import { cn } from '@/lib/cn'

/** Filter chip and tab style (spec s7): light glass over the paper field; the current choice is solid plum. */
export const chipClassName = (active: boolean) =>
  cn(
    'inline-flex min-h-(--tap-min) items-center rounded-pill px-16 text-button transition-colors duration-200',
    active ? 'bg-plum text-paper' : cn(glassClassName({ variant: 'light', interactive: true }), 'text-plum'),
  )

const chip = chipClassName

/** "Page 2 of 3" with Previous and Next links. */
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
}) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-16">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={chip(false)} data-glass-interactive>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-small" aria-current="page">
        Page {page} of {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={chip(false)} data-glass-interactive>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
