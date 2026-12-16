'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { socialPlatform, track } from '@/lib/analytics'

// Queue events fired before the Plausible script has loaded
const QUEUE = 'window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}'

/**
 * Plausible (spec s11) plus one click listener for the two link events:
 * apply_click with its location (header, menu, hero, band, footer or page), and
 * social_click with the platform. Renders nothing without an analytics domain.
 */
export function Analytics({ domain }: { domain?: string }) {
  useEffect(() => {
    if (!domain) return
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link?.href) return
      const url = new URL(link.href, window.location.href)
      if (url.origin === window.location.origin && url.pathname === '/apply') {
        const location = link.closest<HTMLElement>('[data-analytics-location]')?.dataset.analyticsLocation ?? 'page'
        track('apply_click', { location })
        return
      }
      const platform = socialPlatform(url.href)
      if (platform) track('social_click', { platform })
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [domain])

  if (!domain) return null
  return (
    <>
      <Script id="plausible-queue" strategy="afterInteractive">
        {QUEUE}
      </Script>
      <Script src="https://plausible.io/js/script.js" data-domain={domain} strategy="afterInteractive" />
    </>
  )
}
