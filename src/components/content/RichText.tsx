import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { cn } from '@/lib/cn'

/**
 * Renders CMS rich text in the long-form style: solid paper, never on glass, at
 * most 680 px wide (spec s4). Story blocks (pull quotes, images, embeds) get
 * their converters with the story pages in step (g).
 */
export function RichText({ data, className }: { data: SerializedEditorState | null | undefined; className?: string }) {
  if (!data) return null
  return <LexicalRichText data={data} className={cn('prose', className)} disableContainer={false} />
}
