'use client'

import { LinkSimpleIcon, LinkedinLogoIcon, WhatsappLogoIcon, XLogoIcon } from '@phosphor-icons/react/dist/ssr'

import { useToast } from '@/components/forms/Toast'

const linkClass =
  'inline-flex size-(--tap-min) items-center justify-center rounded-pill text-plum transition-colors duration-200 hover:bg-beige'

/** Share row (spec s6.6): WhatsApp, LinkedIn, X and copy link. */
export function ShareRow({ title, url }: { title: string; url: string }) {
  const toast = useToast()
  const text = encodeURIComponent(`${title} ${url}`)
  const encodedUrl = encodeURIComponent(url)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast('Link copied.')
    } catch {
      toast('Could not copy the link. Copy it from the address bar instead.', 'error')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-8">
      <p className="mr-8 text-small">Share this story</p>
      <a href={`https://wa.me/?text=${text}`} aria-label="Share on WhatsApp" className={linkClass}>
        <WhatsappLogoIcon aria-hidden size={22} weight="light" />
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        aria-label="Share on LinkedIn"
        className={linkClass}
      >
        <LinkedinLogoIcon aria-hidden size={22} weight="light" />
      </a>
      <a
        href={`https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodedUrl}`}
        aria-label="Share on X"
        className={linkClass}
      >
        <XLogoIcon aria-hidden size={22} weight="light" />
      </a>
      <button type="button" onClick={copy} aria-label="Copy link" className={linkClass}>
        <LinkSimpleIcon aria-hidden size={22} weight="light" />
      </button>
    </div>
  )
}
