import { afterEach, describe, expect, it, vi } from 'vitest'

import { allow } from '@/lib/rate-limit'

afterEach(() => vi.unstubAllEnvs())

describe('rate limit (spec s8: 5 per IP per hour)', () => {
  it('allows 5 attempts in the window, refuses the 6th, then resets', () => {
    const start = 1_000_000
    const key = 'apply:203.0.113.7'
    for (let attempt = 0; attempt < 5; attempt++) expect(allow(key, 5, 3_600_000, start)).toBe(true)
    expect(allow(key, 5, 3_600_000, start + 1000)).toBe(false)
    expect(allow(key, 5, 3_600_000, start + 3_600_001)).toBe(true)
  })

  it('limits this machine too in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const key = 'contact:127.0.0.1'
    for (let attempt = 0; attempt < 5; attempt++) allow(key, 5, 3_600_000, 5_000_000)
    expect(allow(key, 5, 3_600_000, 5_000_001)).toBe(false)
  })

  it('does not limit this machine in development, so tests can re-run', () => {
    for (let attempt = 0; attempt < 10; attempt++) expect(allow('apply:127.0.0.1', 5, 3_600_000, 9_000_000)).toBe(true)
  })
})
