import { slugify } from '@/fields/slug'

/* Reading Lexical rich text as plain data: text, word counts, headings. */

export type LexicalNode = { type?: string; tag?: string; text?: string; children?: LexicalNode[] }
export type LexicalDocument = { root?: LexicalNode } | null | undefined

export function nodeText(node: LexicalNode | undefined): string {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  return (node.children ?? []).map(nodeText).join(node.type === 'root' ? '\n' : '')
}

/** The whole document as plain text, e.g. for FAQPage structured data */
export function plainText(document: LexicalDocument): string {
  return (document?.root?.children ?? []).map(nodeText).join('\n').trim()
}

/** H2 headings, with the anchor ids the page gives them (contents list, spec s6.10) */
export function headingsOf(document: LexicalDocument, tag = 'h2'): { id: string; text: string }[] {
  return (document?.root?.children ?? [])
    .filter((node) => node.type === 'heading' && node.tag === tag)
    .map((node) => {
      const text = nodeText(node)
      return { id: slugify(text), text }
    })
}
