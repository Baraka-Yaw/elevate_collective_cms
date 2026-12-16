import { headers } from 'next/headers'

/*
 * Fixed-window rate limit per IP for public form submissions (spec s8: 5 per IP
 * per hour). In memory, which suits the single-server deployment in spec s9; with
 * more than one server this would move to Postgres or Cloudflare.
 */

const windows = new Map<string, { count: number; resetAt: number }>()

export async function clientIp(): Promise<string> {
  const list = await headers()
  return (
    list.get('cf-connecting-ip') ??
    list.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    list.get('x-real-ip') ??
    'unknown'
  )
}

const LOOPBACK = /(^|:)(127\.0\.0\.1|::1|unknown)$/

/**
 * Returns true when this attempt is allowed, and counts it. In development,
 * requests from this machine are not limited, so repeated test runs don't lock
 * themselves out; every real visitor is.
 */
export function allow(key: string, limit = 5, windowMs = 60 * 60 * 1000, now = Date.now()): boolean {
  if (process.env.NODE_ENV !== 'production' && LOOPBACK.test(key)) return true
  const entry = windows.get(key)
  if (!entry || entry.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (entry.count >= limit) return false
  entry.count += 1
  return true
}
