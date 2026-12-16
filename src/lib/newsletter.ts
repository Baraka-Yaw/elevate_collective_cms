import { siteUrl } from '@/lib/seo'

/*
 * Newsletter sign-up through Brevo with double opt-in (spec s11): Brevo emails a
 * confirmation link, and the address joins the list only after it is clicked.
 * Each sign-up is tagged with where it came from (SOURCE contact attribute).
 */

export const NEWSLETTER_SOURCES = ['footer', 'events-empty', 'community', 'application'] as const
export type NewsletterSource = (typeof NEWSLETTER_SOURCES)[number]

export type SubscribeResult = { ok: true } | { ok: false; reason: 'not-configured' | 'failed' }

const DOI_URL = 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation'

export function newsletterConfigured() {
  return Boolean(
    process.env.NEWSLETTER_API_KEY && process.env.NEWSLETTER_LIST_ID && process.env.NEWSLETTER_DOI_TEMPLATE_ID,
  )
}

export async function subscribe(email: string, source: NewsletterSource): Promise<SubscribeResult> {
  if (!newsletterConfigured()) return { ok: false, reason: 'not-configured' }

  try {
    const response = await fetch(DOI_URL, {
      method: 'POST',
      headers: {
        'api-key': process.env.NEWSLETTER_API_KEY!,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        email,
        includeListIds: [Number(process.env.NEWSLETTER_LIST_ID)],
        templateId: Number(process.env.NEWSLETTER_DOI_TEMPLATE_ID),
        redirectionUrl: `${siteUrl()}/newsletter/confirmed`,
        attributes: { SOURCE: source },
      }),
      signal: AbortSignal.timeout(8000),
    })
    // 201/204: confirmation email sent. 400 "duplicate": already subscribed, which is fine for the visitor.
    if (response.ok) return { ok: true }
    const body = (await response.json().catch(() => ({}))) as { code?: string }
    if (response.status === 400 && body.code === 'duplicate_parameter') return { ok: true }
    console.error('[newsletter] Brevo refused the sign-up', response.status, body.code)
    return { ok: false, reason: 'failed' }
  } catch (error) {
    console.error('[newsletter] Brevo request failed', error)
    return { ok: false, reason: 'failed' }
  }
}
