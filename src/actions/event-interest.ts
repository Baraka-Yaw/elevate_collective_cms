'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { eventInterestConfirmation } from '@/emails/templates'
import { sendTemplate } from '@/lib/email'
import { isUpcoming } from '@/lib/events'
import { formatEventDate } from '@/lib/format'
import { allow, clientIp } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import {
  eventInterestSchema,
  type EventInterestState,
  type FieldErrors,
} from '@/lib/validation/event-interest'

/**
 * Saves a "Register interest" submission to the eventInterest collection (spec s6.5).
 * Validates again on the server, drops honeypot hits, rate-limits per IP, and
 * only accepts published, upcoming events that use the interest form.
 * Verifies Turnstile and sends the confirmation email (spec s11).
 */
export async function registerInterest(_previous: EventInterestState, formData: FormData): Promise<EventInterestState> {
  const raw = Object.fromEntries(formData)
  const values = {
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    phone: String(raw.phone ?? ''),
    isMember: String(raw.isMember ?? ''),
  }
  const parsed = eventInterestSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: FieldErrors = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof FieldErrors
      // A filled honeypot is a bot: pretend it worked
      if (field === 'website') return { status: 'success' }
      fieldErrors[field] ??= issue.message
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values }
  }

  const ip = await clientIp()
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return { status: 'error', message: 'We couldn’t confirm you’re not a bot. Please try the check again.', values }
  }
  if (!allow(`event-interest:${ip}`)) {
    return { status: 'error', message: 'Too many attempts. Please try again in an hour.', values }
  }

  const { eventId, name, email, phone, isMember } = parsed.data
  const payload = await getPayload({ config })

  try {
    const event = await payload.findByID({ collection: 'events', id: eventId, depth: 0, overrideAccess: false })
    if (!event || event.rsvpMode !== 'interest' || !isUpcoming(event)) {
      return { status: 'error', message: 'Registration for this event is closed.', values }
    }
    await payload.create({
      collection: 'eventInterest',
      data: { event: eventId, name, email, phone, isMember: isMember === 'yes' },
    })
    // Confirmation email (spec s11). Never fails the submission: sendTemplate logs instead.
    await sendTemplate(
      payload,
      email,
      eventInterestConfirmation({
        name,
        eventTitle: event.title,
        when: formatEventDate(event.startDateTime),
        eventUrl: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/events/${event.slug}`,
      }),
    )
    return { status: 'success' }
  } catch (error) {
    payload.logger.error({ msg: 'Event interest failed', error })
    return { status: 'error', message: 'Something went wrong. Your answers are saved — please try again.', values }
  }
}
