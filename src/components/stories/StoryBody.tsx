import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { asMedia, type MediaValue } from '@/lib/media'

/** Turns a YouTube or Instagram link into an embeddable URL, or null if it isn't one. */
export function embedUrl(url: string): { src: string; kind: 'youtube' | 'instagram' } | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return { src: `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`, kind: 'youtube' }
    if (host === 'youtube.com') {
      const id = parsed.searchParams.get('v') ?? parsed.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1]
      return id ? { src: `https://www.youtube-nocookie.com/embed/${id}`, kind: 'youtube' } : null
    }
    if (host === 'instagram.com') {
      const code = parsed.pathname.match(/\/(p|reel)\/([^/?]+)/)
      return code ? { src: `https://www.instagram.com/${code[1]}/${code[2]}/embed`, kind: 'instagram' } : null
    }
  } catch {
    return null
  }
  return null
}

function Caption({ text, credit }: { text?: string | null; credit?: string | null }) {
  if (!text && !credit) return null
  return (
    <figcaption className="mt-12 text-small text-espresso">
      {text}
      {text && credit && ' · '}
      {credit && `Photo: ${credit}`}
    </figcaption>
  )
}

type BlockFields = Record<string, unknown>

// Converters for the story blocks defined in collections/Stories.ts (spec s6.6)
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    pullQuote: ({ node }: { node: { fields: BlockFields } }) => {
      const { quote, attribution } = node.fields as { quote: string; attribution?: string }
      return (
        <figure className="my-64">
          <span aria-hidden className="rule-gold mb-24" />
          <blockquote className="text-quote text-plum">
            <p>“{quote}”</p>
          </blockquote>
          {attribution && <figcaption className="mt-16 text-small">{attribution}</figcaption>}
        </figure>
      )
    },
    storyImage: ({ node }: { node: { fields: BlockFields } }) => {
      const { image, caption } = node.fields as { image: MediaValue; caption?: string }
      const media = asMedia(image)
      return (
        <figure className="my-48">
          <ResponsiveImage image={image} sizes="feature" ratio="3/2" className="rounded-card" />
          <Caption text={caption ?? media?.caption} credit={media?.credit} />
        </figure>
      )
    },
    imagePair: ({ node }: { node: { fields: BlockFields } }) => {
      const { first, second, caption } = node.fields as { first: MediaValue; second: MediaValue; caption?: string }
      return (
        <figure className="my-48">
          <div className="grid grid-cols-2 gap-12 md:gap-24">
            <ResponsiveImage image={first} sizes="card" ratio="4/5" className="rounded-card" />
            <ResponsiveImage image={second} sizes="card" ratio="4/5" className="rounded-card" />
          </div>
          <Caption text={caption} />
        </figure>
      )
    },
    embed: ({ node }: { node: { fields: BlockFields } }) => {
      const { url } = node.fields as { url: string }
      const embed = embedUrl(url)
      if (!embed) return null
      return (
        <figure className="my-48">
          <div
            className="overflow-hidden rounded-card bg-beige"
            style={{ aspectRatio: embed.kind === 'youtube' ? '16/9' : '4/5' }}
          >
            <iframe
              src={embed.src}
              title={embed.kind === 'youtube' ? 'YouTube video' : 'Instagram post'}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </figure>
      )
    },
  },
})

/** A story body: 680 px, solid paper, never on glass (spec s4, s6.6). */
export function StoryBody({ data }: { data: SerializedEditorState }) {
  return <RichText data={data} converters={converters} className="prose" disableContainer={false} />
}
