import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { PlusIcon } from '@phosphor-icons/react/dist/ssr'

import { RichText } from '@/components/content/RichText'
import { glassClassName } from '@/components/glass/Glass'
import { cn } from '@/lib/cn'

export type FAQItem = { id: number | string; question: string; answer: SerializedEditorState }

/**
 * Single-open accordion on native <details>: the shared `name` makes opening one
 * close the others, with no JavaScript (spec s7). Light glass questions on the
 * paper ambient field; answers stay short.
 */
export function FAQAccordion({ items, group = 'faq' }: { items: FAQItem[]; group?: string }) {
  return (
    <div className="flex flex-col gap-12">
      {items.map((item) => (
        <details key={item.id} name={group} className={cn(glassClassName({ variant: 'light' }), 'group rounded-card')}>
          <summary className="flex min-h-(--tap-min) cursor-pointer list-none items-center justify-between gap-24 rounded-card px-24 py-24 text-body-l text-plum [&::-webkit-details-marker]:hidden">
            {item.question}
            <PlusIcon
              aria-hidden
              size={20}
              weight="light"
              className="shrink-0 transition-transform duration-200 group-open:rotate-45"
            />
          </summary>
          <RichText data={item.answer} className="px-24 pb-24" />
        </details>
      ))}
    </div>
  )
}
