'use server'

import { z } from 'zod'

import { NEWSLETTER_SOURCES, subscribe } from '@/lib/newsletter'
import { allow, clientIp } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'

export type NewsletterState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; email?: string }

const schema = z.object({
  email: z.email('Enter an email address, like name@example.com.'),
  source: z.enum(NEWSLETTER_SOURCES),
  turnstileToken: z.string().optional(),
  // Honeypot
  website: z.string().max(0).optional(),
})

/** Newsletter sign-up (spec s7, s11): checks, then Brevo double opt-in. */
export async function subscribeNewsletter(_previous: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const raw = Object.fromEntries(formData)
  const email = String(raw.email ?? '')
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    if (parsed.error.issues.some((issue) => issue.path[0] === 'website')) {
      return { status: 'success', message: 'Check your inbox to confirm your subscription.' }
    }
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Please check your email address.', email }
  }

  const ip = await clientIp()
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return { status: 'error', message: 'We couldn’t confirm you’re not a bot. Please try again.', email }
  }
  if (!allow(`newsletter:${ip}`)) {
    return { status: 'error', message: 'Too many attempts. Please try again in an hour.', email }
  }

  const result = await subscribe(parsed.data.email, parsed.data.source)
  if (result.ok) return { status: 'success', message: 'Check your inbox to confirm your subscription.' }
  if (result.reason === 'not-configured' && process.env.NODE_ENV !== 'production') {
    return { status: 'success', message: 'Newsletter isn’t connected yet (set the Brevo keys). Nothing was sent.' }
  }
  return { status: 'error', message: 'Sign-up isn’t working right now. Please try again later.', email }
}
