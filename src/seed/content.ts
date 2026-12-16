/*
 * Seed copy. Approved wording from the brand one-pager (spec s2) is used verbatim.
 * Anything the brand team still has to supply is marked [PLACEHOLDER], so it can
 * never ship unnoticed (spec s16, rule 4).
 */

export const P = (what: string) => `[PLACEHOLDER] ${what}`

export const brand = {
  name: 'Elevate Collective',
  tagline: 'People. Possibilities. Elevated.',
  rallyingLine: 'Connect · Share · Grow · Elevate',
  description:
    'Elevate is a relationship-driven community where people connect beyond introductions, exchange ideas and experiences, discover opportunities, collaborate and grow together.',
  mission:
    'Create meaningful connections between people, ideas and opportunities — and build a community where members share, contribute, collaborate and grow.',
  vision:
    'A community where people do more than meet: they discover possibilities, build relationships and create meaningful outcomes together.',
  promise:
    'We give people a place to connect beyond introductions and turn relationships into possibilities.',
  discriminator: 'We turn introductions into relationships and relationships into possibilities.',
  insight: 'Many contacts do not equal meaningful relationships.',
  // Stored without quotation marks; the quote components add them
  signatureQuote:
    'Elevate isn’t just a place where people meet. It is a place where meeting people can lead somewhere.',
  values: ['Connection', 'Curiosity', 'Growth', 'Generosity', 'Collaboration', 'Authenticity', 'Possibility'],
  personality: ['Warm', 'Intelligent', 'Ambitious', 'Human', 'Polished', 'Curious', 'Energetic'],
  difference: [
    { from: 'introductions', to: 'relationships' },
    { from: 'contacts', to: 'knowing people' },
    { from: 'passive membership', to: 'participation' },
    { from: 'promotion', to: 'contribution' },
    { from: 'one-off events', to: 'ongoing community' },
  ],
  journey: ['Meet', 'Connect', 'Converse', 'Collaborate', 'Grow'],
}

export const social = {
  instagram: 'https://www.instagram.com/elevate_collective26',
  tiktok: 'https://www.tiktok.com/@elevate_collective26',
  // [PLACEHOLDER] confirm company page vs personal profile
  linkedin: 'https://www.linkedin.com/company/elevatecollective26',
}

/** Minimal Lexical rich text: one paragraph per string. */
export function richText(...paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      })),
    },
  }
}

// ── Rich-text building blocks for sample stories ──────────────────────────

const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const }
const textNode = (text: string) => ({ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })

export const paragraph = (text: string) => ({ ...base, type: 'paragraph', textFormat: 0, children: [textNode(text)] })
export const heading = (text: string, tag: 'h2' | 'h3' = 'h2') => ({ ...base, type: 'heading', tag, children: [textNode(text)] })
export const bulletList = (...items: string[]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((item, index) => ({ ...base, type: 'listitem', value: index + 1, children: [textNode(item)] })),
})
let blockCount = 0
export const block = (blockType: string, fields: Record<string, unknown>) => ({
  type: 'block',
  version: 2,
  format: '' as const,
  fields: { id: `seed-block-${++blockCount}`, blockName: '', blockType, ...fields },
})

/** A Lexical document from nodes */
export const document = (...children: unknown[]) => ({ root: { ...base, type: 'root', children } })
