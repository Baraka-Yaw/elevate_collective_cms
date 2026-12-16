import { afterEach, describe, expect, it, vi } from 'vitest'

import { verifyTurnstile } from '@/lib/turnstile'

describe('verifyTurnstile (spec s15: blocks a submission without a valid token)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('refuses a missing token when a secret is configured', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret')
    expect(await verifyTurnstile(undefined, '127.0.0.1')).toBe(false)
  })

  it('refuses everything in production when no secret is configured', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    vi.stubEnv('NODE_ENV', 'production')
    expect(await verifyTurnstile('any-token', '127.0.0.1')).toBe(false)
  })

  it('accepts only when Cloudflare says success', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret')
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ success: false })))
    expect(await verifyTurnstile('token', '127.0.0.1')).toBe(false)
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
    expect(await verifyTurnstile('token', '127.0.0.1')).toBe(true)
  })
})
