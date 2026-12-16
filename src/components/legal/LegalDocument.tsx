import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { SITE_TIMEZONE } from '@/lib/format'
import { headingsOf, nodeText, type LexicalDocument, type LexicalNode } from '@/lib/rich-text'
import { slugify } from '@/fields/slug'

// H2s get the same ids as the contents list, so its links land on them
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag
    const id = node.tag === 'h2' ? slugify(nodeText(node as unknown as LexicalNode)) : undefined
    return (
      <Tag id={id} className="scroll-mt-(--header-clearance)">
        {nodesToJSX({ nodes: node.children })}
      </Tag>
    )
  },
})

type LegalDocumentProps = {
  title: string
  lastUpdated: string
  body: SerializedEditorState
}

/**
 * Long-form template for Code of Conduct, Privacy and Terms (spec s6.10): a 680 px
 * column on solid paper, a "last updated" date and an on-page contents list.
 */
export function LegalDocument({ title, lastUpdated, body }: LegalDocumentProps) {
  const contents = headingsOf(body as unknown as LexicalDocument)
  const updated = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: SITE_TIMEZONE }).format(
    new Date(lastUpdated),
  )

  return (
    <Section tone="paper" spacing="none" className="pt-160 pb-(--section-y)">
      <Container width="reading">
        <h1 className="text-h1 text-espresso">{title}</h1>
        <p className="mt-16 text-small">
          Last updated <time dateTime={lastUpdated}>{updated}</time>
        </p>

        {contents.length > 1 && (
          <nav aria-labelledby="contents-heading" className="mt-48 border-y border-mauve/40 py-24">
            <h2 id="contents-heading" className="text-eyebrow uppercase text-mulberry">
              Contents
            </h2>
            <ol className="mt-16 flex list-decimal flex-col gap-8 pl-24 text-body marker:text-mauve">
              {contents.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`} className="text-plum underline decoration-gold underline-offset-4 hover:text-mulberry">
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mt-48">
          <RichText data={body} converters={converters} className="prose" disableContainer={false} />
        </div>
      </Container>
    </Section>
  )
}
