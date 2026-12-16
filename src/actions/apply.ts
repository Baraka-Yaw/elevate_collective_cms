'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { subscribe } from '@/lib/newsletter'
import { allow, clientIp } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import {
  applicationSchema,
  submissionSchema,
  type ApplicationInput,
  type ApplicationResult,
} from '@/lib/validation/application'

// An application is "open" until a reviewer decides it (spec s8 duplicate rule)
const OPEN_STATUSES = ['new', 'in-review', 'waitlisted']

/**
 * Submits a membership application (spec s8). Checks the same Zod schema as the
 * form, verifies Turnstile, rate-limits per IP (5 an hour), drops honeypot hits,
 * refuses a second open application from the same email, then saves it as New.
 * The collection's hook sends the confirmation and team emails.
 */
export async function submitApplication(input: unknown): Promise<ApplicationResult> {
  const parsed = await submissionSchema.safeParseAsync(input)
  if (!parsed.success) {
    // A filled honeypot is a bot: pretend it worked, save nothing
    if (parsed.error.issues.some((issue) => issue.path[0] === 'website')) {
      return { status: 'success', firstName: '' }
    }
    const answers = await applicationSchema.safeParseAsync((input as { answers?: unknown })?.answers)
    const fieldErrors: Partial<Record<keyof ApplicationInput, string>> = {}
    for (const issue of answers.error?.issues ?? []) {
      const field = issue.path[0] as keyof ApplicationInput
      fieldErrors[field] ??= issue.message
    }
    return { status: 'error', message: 'Please check the highlighted answers.', fieldErrors }
  }

  const { answers, turnstileToken, utm } = parsed.data
  const ip = await clientIp()

  if (!(await verifyTurnstile(turnstileToken, ip))) {
    return { status: 'error', message: 'We couldn’t confirm you’re not a bot. Please try the check again.' }
  }
  if (!allow(`apply:${ip}`)) {
    return { status: 'error', message: 'Too many attempts. Please try again in an hour. Your answers are saved.' }
  }

  const payload = await getPayload({ config })
  try {
    const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0 })
    const industries = (settings.industries ?? []).map((item) => item.label)
    if (industries.length && !industries.includes(answers.industry)) {
      return { status: 'error', message: 'Please check the highlighted answers.', fieldErrors: { industry: 'Choose your industry from the list.' } }
    }

    const email = answers.email.toLowerCase()
    const open = await payload.count({
      collection: 'applications',
      where: { and: [{ email: { equals: email } }, { status: { in: OPEN_STATUSES } }] },
    })
    if (open.totalDocs > 0) return { status: 'duplicate' }

    await payload.create({
      collection: 'applications',
      data: {
        ...answers,
        email,
        organisation: answers.organisation || undefined,
        profileUrl: answers.profileUrl || undefined,
        referredBy: answers.referredBy || undefined,
        heardFrom: answers.heardFrom as never,
        interests: answers.interests as never,
        status: 'new',
        utmSource: utm?.utm_source,
        utmMedium: utm?.utm_medium,
        utmCampaign: utm?.utm_campaign,
      },
    })
    // Newsletter opt-in: Brevo emails a confirmation link. A failure here never fails the application.
    if (answers.subscribeToNewsletter) {
      const subscribed = await subscribe(email, 'application')
      if (!subscribed.ok) payload.logger.warn({ msg: 'Newsletter opt-in from an application not sent', reason: subscribed.reason })
    }
    return { status: 'success', firstName: answers.firstName }
  } catch (error) {
    payload.logger.error({ msg: 'Application submission failed', error })
    return { status: 'error', message: 'Something went wrong. Your answers are saved — please try again.' }
  }
}
