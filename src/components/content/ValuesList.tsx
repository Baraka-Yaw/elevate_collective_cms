import { Reveal, RevealItem } from '@/components/motion/Reveal'

/** The seven values as a large numbered list, 2 columns on desktop (spec s6.2, s7). */
export function ValuesList({ values }: { values: { name: string; text: string }[] }) {
  return (
    <Reveal as="ol" stagger className="grid gap-x-24 gap-y-48 md:grid-cols-2">
      {values.map((value, index) => (
        <RevealItem as="li" key={value.name} className="grid grid-cols-[auto_1fr] gap-x-24">
          <span aria-hidden className="text-h3 text-mulberry tabular-nums">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div>
            <span aria-hidden className="rule-gold mb-16" />
            <h3 className="text-h3 text-espresso">{value.name}</h3>
            <p className="mt-8 text-body">{value.text}</p>
          </div>
        </RevealItem>
      ))}
    </Reveal>
  )
}
