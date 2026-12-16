import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'

import { Reveal, RevealItem } from '@/components/motion/Reveal'

/**
 * "From ___ → to ___" rows, revealed in sequence (spec s7), each a clear glass
 * strip whose sheen follows the pointer. Stacked on mobile, one line per row from
 * 768 px.
 */
export function DifferenceList({ rows }: { rows: { from: string; to: string }[] }) {
  return (
    <Reveal as="ul" stagger className="flex flex-col gap-8">
      {rows.map((row) => (
        <RevealItem
          as="li"
          key={row.from}
          glassInteractive
          className="glass glass-clear glass-interactive grid gap-8 rounded-card px-24 py-16 md:grid-cols-[minmax(0,2fr)_auto_minmax(0,3fr)] md:items-baseline md:gap-24"
        >
          <span className="text-body">From {row.from}</span>
          <ArrowRightIcon aria-hidden size={20} weight="light" className="hidden text-mulberry md:block" />
          <span className="text-h2 text-plum">
            <span className="sr-only">to </span>
            <span aria-hidden className="text-body md:hidden">to </span>
            {row.to}
          </span>
        </RevealItem>
      ))}
    </Reveal>
  )
}
