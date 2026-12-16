'use client'

import { useEffect } from 'react'

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const
const STORAGE_KEY = 'elevate:utm'

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>

/** UTM tags from the landing URL, kept for the session (spec s11). */
export function readUtm(): Utm {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}') as Utm
  } catch {
    return {}
  }
}

/**
 * Stores UTM parameters from the first URL that carries them, so the application
 * records which channel brought the applicant. Earlier tags are kept.
 */
export function UtmCapture() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const utm: Utm = {}
      for (const key of UTM_KEYS) {
        const value = params.get(key)
        if (value) utm[key] = value.slice(0, 100)
      }
      if (Object.keys(utm).length && !sessionStorage.getItem(STORAGE_KEY)) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm))
      }
    } catch {
      // Storage blocked: the application simply has no source
    }
  }, [])
  return null
}
