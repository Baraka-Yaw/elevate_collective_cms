/*
 * Cloudflare Turnstile (spec s11): verify the token on the server before any write.
 *
 * Production must have TURNSTILE_SECRET_KEY set, or every submission is refused.
 * Locally, Cloudflare's test keys (always pass) are in .env; without any key,
 * development skips the check with a warning.
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    if (process.env.NODE_ENV === 'production') return false
    console.warn('[turnstile] TURNSTILE_SECRET_KEY is not set: skipping the check in development')
    return true
  }
  if (!token) return false

  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    })
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    return false
  }
}
