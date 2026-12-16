import Link from 'next/link'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'

type StatTileProps = { value: string; label: string; href?: string | null }

/**
 * One "Elevate in numbers" stat (spec s3, s6.1; clean layout): a big bold figure
 * on a light card. Only real, current numbers.
 */
export function StatTile({ value, label, href }: StatTileProps) {
  const body = (
    <>
      <span className="text-numeral text-espresso tabular-nums">{value}</span>
      <span className="text-body-l text-ink-muted">{label}</span>
      {href && (
        <span className="mt-auto inline-flex items-center gap-8 text-button text-plum">
          Explore
          <ArrowRightIcon
            aria-hidden
            size={18}
            className="transition-transform duration-200 group-hover:translate-x-4"
          />
        </span>
      )}
    </>
  )
  const className = 'group card flex h-full flex-col gap-12 p-32'
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}
