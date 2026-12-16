/*
 * Gives every image slot its own media record, so replacing the photo in one
 * place (e.g. the About hero) no longer changes other pages (e.g. the Home hero).
 *
 * Run by the seed on a fresh database, and by src/scripts/split-shared-media.ts.
 *
 * Only genuine placeholder files (placeholder-*.jpg) used by more than one slot
 * are split, plus record 8, which the editor asked to keep on the About hero.
 * Real photos, even ones used twice on purpose, are left as they are.
 */
import type { GlobalSlug, Payload } from 'payload'
import sharp from 'sharp'

const context = {}

// Which slot keeps a shared record. The About hero keeps the photo uploaded to it
// on 7 December (IMG_1849-1.JPG); otherwise the first slot found keeps it.
const OWNERS: Record<number, string> = { 8: 'aboutPage › hero.image' }

type Slot = {
  label: string
  mediaId: number
  apply: (newId: number) => Promise<void>
}

const GLOBAL_PATHS: { slug: GlobalSlug; name: string; paths: string[] }[] = [
  { slug: 'homePage', name: 'Home', paths: ['hero.poster', 'difference.image', 'membership.image', 'quote.image'] },
  { slug: 'aboutPage', name: 'About', paths: ['hero.image', 'story.image'] },
  { slug: 'membershipPage', name: 'Membership', paths: ['hero.media', 'benefits.panels[].image'] },
  { slug: 'experiencesPage', name: 'Experiences', paths: ['hero.image', 'chapters.items[].image', 'formats.items[].image'] },
  { slug: 'communityPage', name: 'Community', paths: ['hero.image'] },
  { slug: 'eventsPage', name: 'Events page', paths: ['hero.image'] },
  { slug: 'storiesPage', name: 'Stories page', paths: ['hero.image'] },
]

/** Expand "a.b[].c" into concrete paths like ["a","b",2,"c"] that exist in the doc */
function expand(doc: unknown, path: string): (string | number)[][] {
  const [head, ...rest] = path.split('.')
  if (!head) return [[]]
  const isArray = head.endsWith('[]')
  const key = head.replace('[]', '')
  const value = (doc as Record<string, unknown> | null)?.[key]
  if (isArray) {
    if (!Array.isArray(value)) return []
    return value.flatMap((item, index) => expand(item, rest.join('.')).map((tail) => [key, index, ...tail]))
  }
  if (!rest.length) return [[key]]
  return expand(value, rest.join('.')).map((tail) => [key, ...tail])
}

const getAt = (doc: unknown, path: (string | number)[]) =>
  path.reduce<unknown>((node, key) => (node as Record<string | number, unknown> | null)?.[key], doc)

function setAt(doc: Record<string, unknown>, path: (string | number)[], value: unknown) {
  let node: Record<string | number, unknown> = doc
  for (const key of path.slice(0, -1)) node = node[key] as Record<string | number, unknown>
  node[path[path.length - 1]] = value
}

async function placeholderFile(label: string, ratio: string) {
  const [w, h] = ratio === '4:5' ? [1200, 1500] : ratio === '3:2' ? [1800, 1200] : ratio === '16:10' ? [1920, 1200] : [1920, 1080]
  const safe = label.replace(/[<>&]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A0E3A"/><stop offset="1" stop-color="#6F1F4B"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#D4A85C" stroke-opacity=".5"/>
    <text x="50%" y="50%" fill="#FBF7F2" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(w / 34)}" text-anchor="middle">PLACEHOLDER · ${safe} · ${ratio}</text>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer()
}

const ratioOf = (alt: string) => alt.match(/(\d+:\d+)/)?.[1] ?? '16:9'

/** Returns how many slots got (or, as a dry run, would get) their own placeholder. */
export async function splitSharedMedia(
  payload: Payload,
  { apply, log = () => {} }: { apply: boolean; log?: (message: string) => void },
): Promise<number> {
  const slots: Slot[] = []

  // Page globals
  for (const global of GLOBAL_PATHS) {
    const doc = (await payload.findGlobal({ slug: global.slug, depth: 0 })) as unknown as Record<string, unknown>
    for (const pattern of global.paths) {
      for (const path of expand(doc, pattern)) {
        const id = getAt(doc, path)
        if (typeof id !== 'number') continue
        slots.push({
          label: `${global.slug} › ${path.join('.').replace(/\.(\d+)\./g, (_m, i) => `[${i}].`)}`,
          mediaId: id,
          apply: async (newId) => {
            const fresh = (await payload.findGlobal({ slug: global.slug, depth: 0 })) as unknown as Record<string, unknown>
            setAt(fresh, path, newId)
            await payload.updateGlobal({ slug: global.slug, data: fresh as never, context })
          },
        })
      }
    }
  }

  // Events, stories and people: one image each
  for (const [collection, field] of [['events', 'coverImage'], ['stories', 'coverImage'], ['people', 'photo']] as const) {
    const { docs } = await payload.find({ collection, depth: 0, pagination: false, draft: true })
    for (const doc of docs) {
      const record = doc as unknown as Record<string, unknown>
      const id = record[field]
      if (typeof id !== 'number') continue
      const draft = record._status === 'draft'
      slots.push({
        label: `${collection} › ${String(record.title ?? record.name)} › ${field}`,
        mediaId: id,
        apply: async (newId) => {
          await payload.update({ collection, id: record.id as number, data: { [field]: newId } as never, draft, context })
        },
      })
    }
  }

  // Plan: placeholder records used by more than one slot
  const media = await payload.find({ collection: 'media', depth: 0, pagination: false })
  const byId = new Map(media.docs.map((doc) => [doc.id, doc]))
  const groups = new Map<number, Slot[]>()
  for (const slot of slots) groups.set(slot.mediaId, [...(groups.get(slot.mediaId) ?? []), slot])

  let changes = 0
  for (const [id, group] of groups) {
    const record = byId.get(id)
    const isPlaceholderFile = record?.filename?.startsWith('placeholder-') ?? false
    if (!record || group.length < 2 || !(isPlaceholderFile || id in OWNERS)) continue
    const owner = group.find((slot) => slot.label === OWNERS[id]) ?? group[0]
    log(`\nMedia ${id} (${record.filename}) is used by ${group.length} slots. Keeps: ${owner.label}`)
    for (const slot of group) {
      if (slot === owner) continue
      changes++
      const name = slot.label.replace(/ › /g, ' ').replace(/[^\w .[\]-]/g, '')
      log(`  → new placeholder for ${slot.label}`)
      if (!apply) continue
      const ratio = ratioOf(record.alt)
      const data = await placeholderFile(slot.label.replace(/^\w+ › /, '').replace(/[[\]]/g, ' '), ratio)
      const created = await payload.create({
        collection: 'media',
        data: { alt: `[PLACEHOLDER] ${slot.label} (${ratio})` },
        file: { data, mimetype: 'image/jpeg', name: `placeholder-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`, size: data.length },
        context,
      })
      await slot.apply(created.id)
    }
  }

  return changes
}
