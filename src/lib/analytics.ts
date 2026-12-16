/*
 * Analytics events (spec s11), sent to Plausible: cookie-free, so no consent
 * banner. Calls before the script loads are queued; without Plausible configured
 * they do nothing.
 */

export type AnalyticsEvent =
  | 'apply_click'
  | 'apply_step_complete'
  | 'apply_submit'
  | 'newsletter_signup'
  | 'event_interest'
  | 'contact_submit'
  | 'social_click'
  | 'video_play'

type Props = Record<string, string | number>

declare global {
  interface Window {
    plausible?: ((event: string, options?: { props?: Props }) => void) & { q?: unknown[] }
  }
}

export function track(event: AnalyticsEvent, props?: Props) {
  try {
    window.plausible?.(event, props ? { props } : undefined)
  } catch {
    // Analytics must never break the page
  }
}

const SOCIAL_HOSTS: Record<string, string> = {
  'instagram.com': 'instagram',
  'tiktok.com': 'tiktok',
  'linkedin.com': 'linkedin',
  'x.com': 'x',
  'twitter.com': 'x',
  'wa.me': 'whatsapp',
  'whatsapp.com': 'whatsapp',
}

/** The social platform a link goes to, if any */
export function socialPlatform(href: string): string | null {
  try {
    const host = new URL(href).hostname.replace(/^www\./, '')
    return SOCIAL_HOSTS[host] ?? null
  } catch {
    return null
  }
}
