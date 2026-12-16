import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { TAGS } from '@/hooks/revalidate'

/*
 * Site-wide content for the header, menu and footer, read from the CMS globals
 * `navigation` and `siteSettings` and the `events` collection (spec s10).
 *
 * Queries run with overrideAccess: false, so the site sees exactly what an
 * anonymous visitor may see: published events only, and never the WhatsApp
 * invite link.
 */

export type NavLink = { label: string; href: string }

export type FooterColumn = { title: string; links: NavLink[] }

export type SocialPlatform = 'instagram' | 'tiktok' | 'linkedin'

export type SocialLink = { platform: SocialPlatform; label: string; handle: string; href: string }

export type EventTeaser = {
  title: string
  href: string
  startDateTime: string
  venueName: string
  city: string
}

/** Uploaded brand files (Site settings › Brand files); empty until the brand team uploads them */
export type BrandAssets = { monogram?: string; lockup?: string; lockupLight?: string; favicon?: string }

export type SiteContent = {
  brand: BrandAssets
  tagline: string
  rallyingLine: string
  applyBand: { heading: string; line: string }
  headerLinks: NavLink[]
  menuLinks: NavLink[]
  footerColumns: FooterColumn[]
  social: SocialLink[]
  nextEvent: EventTeaser | null
}

const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
}

/** "@elevate_collective26" from an Instagram or TikTok URL; the page name for LinkedIn */
export function handleFromUrl(platform: SocialPlatform, href: string) {
  const segment = href.replace(/\/+$/, '').split('/').pop() ?? ''
  return platform === 'linkedin' || segment.startsWith('@') ? segment : `@${segment}`
}

const toLinks = (rows: { label: string; href: string }[] | null | undefined): NavLink[] =>
  (rows ?? []).map(({ label, href }) => ({ label, href }))

// Events end on their own schedule, so the next-event teaser also refreshes every 5 minutes.
const NEXT_EVENT_REFRESH_SECONDS = 300

export const getSiteContent = unstable_cache(
  async (): Promise<SiteContent> => {
    const payload = await getPayload({ config })
    const [settings, navigation, upcoming] = await Promise.all([
      payload.findGlobal({ slug: 'siteSettings', depth: 1, overrideAccess: false }),
      payload.findGlobal({ slug: 'navigation', depth: 0, overrideAccess: false }),
      payload.find({
        collection: 'events',
        overrideAccess: false,
        depth: 0,
        limit: 1,
        sort: 'startDateTime',
        where: { endDateTime: { greater_than: new Date().toISOString() } },
        select: { title: true, slug: true, startDateTime: true, venueName: true, city: true },
      }),
    ])

    const social = (Object.keys(SOCIAL_LABELS) as SocialPlatform[]).flatMap((platform) => {
      const href = settings.social?.[platform]
      return href
        ? [{ platform, label: SOCIAL_LABELS[platform], handle: handleFromUrl(platform, href), href }]
        : []
    })

    const event = upcoming.docs[0]

    const fileUrl = (value: unknown) => {
      const url = value && typeof value === 'object' && 'url' in value ? (value as { url?: string | null }).url : null
      if (!url) return undefined
      const origin = process.env.NEXT_PUBLIC_SITE_URL
      return origin && url.startsWith(origin) ? url.slice(origin.length) : url
    }

    return {
      brand: {
        monogram: fileUrl(settings.logoMonogram),
        lockup: fileUrl(settings.logoLockup),
        lockupLight: fileUrl(settings.logoLockupLight),
        favicon: fileUrl(settings.favicon),
      },
      tagline: settings.tagline,
      rallyingLine: settings.rallyingLine,
      applyBand: { heading: settings.applyBand.heading, line: settings.applyBand.line },
      headerLinks: toLinks(navigation.headerLinks),
      menuLinks: toLinks(navigation.menuLinks),
      footerColumns: (navigation.footerColumns ?? []).map((column) => ({
        title: column.title,
        links: toLinks(column.links),
      })),
      social,
      nextEvent: event
        ? {
            title: event.title,
            href: `/events/${event.slug}`,
            startDateTime: event.startDateTime,
            venueName: event.venueName,
            city: event.city,
          }
        : null,
    }
  },
  ['site-content'],
  {
    tags: [TAGS.site, TAGS.events, TAGS.global('navigation'), TAGS.global('siteSettings')],
    revalidate: NEXT_EVENT_REFRESH_SECONDS,
  },
)
