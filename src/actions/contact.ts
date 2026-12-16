'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { contactReceivedForTeam } from '@/emails/templates'
import { sendTemplate } from '@/lib/email'
import { allow, clientIp } from '@/lib/rate-limit'
import { labelFor } from '@/lib/taxonomy'
import { verifyTurnstile } from '@/lib/turnstile'
import { ENQUIRY_TYPES, contactSchema, type ContactField, type ContactState } from '@/lib/validation/contact'

/**
 * Saves a contact message and tells the team (spec s6.9, s11). Validates again on
 * the server, verifies Turnstile, rate-limits per IP and drops honeypot hits.
 */
export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const raw = Object.fromEntries(formData)
  const values = {
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    enquiryType: String(raw.enquiryType ?? ''),
    message: String(raw.message ?? ''),
    consent: raw.consent ? 'on' : '',
  }
  const parsed = contactSchema.safeParse({ ...raw, turnstileToken: raw['cf-turnstile-response'] ?? raw.turnstileToken })
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ContactField, string>> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ContactField | 'website'
      if (field === 'website') return { status: 'success' }
      fieldErrors[field] ??= issue.message
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values }
  }

  const ip = await clientIp()
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return { status: 'error', message: 'We couldn’t confirm you’re not a bot. Please try the check again.', values }
  }
  if (!allow(`contact:${ip}`)) {
    return { status: 'error', message: 'Too many messages. Please try again in an hour.', values }
  }

  const { name, email, enquiryType, message } = parsed.data
  const payload = await getPayload({ config })
  try {
    const saved = await payload.create({
      collection: 'contactMessages',
      data: { name, email, enquiryType: enquiryType as never, message, status: 'new' },
    })
    const team = process.env.TEAM_NOTIFY_EMAIL
    if (team) {
      await sendTemplate(
        payload,
        team,
        contactReceivedForTeam({
          name,
          email,
          enquiryType: labelFor(ENQUIRY_TYPES, enquiryType),
          message,
          adminUrl: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/collections/contactMessages/${saved.id}`,
        }),
      )
    }
    return { status: 'success' }
  } catch (error) {
    payload.logger.error({ msg: 'Contact message failed', error })
    return { status: 'error', message: 'Something went wrong. Your message is still here — please try again.', values }
  }
}
