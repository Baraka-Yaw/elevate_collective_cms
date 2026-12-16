import type { FieldHook, TextField } from 'payload'

/** Lowercase, hyphenated, no dates or trailing slash (spec s5 URL rules). */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type SlugSource = (data: Record<string, unknown>) => string | undefined

/**
 * A unique slug, generated from other fields when left empty. Editors can
 * override it; changing it on a published page creates a 301 (see hooks/redirects).
 */
export function slugField(source: SlugSource): TextField {
  const formatSlug: FieldHook = ({ value, data }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const generated = data ? source(data) : undefined
    return generated ? slugify(generated) : value
  }

  return {
    name: 'slug',
    type: 'text',
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Leave empty to generate it. Lowercase words joined by hyphens.',
    },
    hooks: { beforeValidate: [formatSlug] },
  }
}
