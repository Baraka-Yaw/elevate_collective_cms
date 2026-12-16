import { render } from '@react-email/render'
import type { Payload } from 'payload'

import type { EmailTemplate } from '@/emails/templates'

/**
 * Sends a template through Payload's email adapter: Resend when RESEND_API_KEY is
 * set, otherwise printed to the server console (spec s11). Never throws, so an
 * email failure can't lose an application; failures are logged instead.
 */
export async function sendTemplate(payload: Payload, to: string, template: EmailTemplate): Promise<boolean> {
  try {
    const [html, text] = await Promise.all([
      render(template.element),
      render(template.element, { plainText: true }),
    ])
    await payload.sendEmail({ to, subject: template.subject, html, text })
    return true
  } catch (error) {
    payload.logger.error({ msg: `Email "${template.subject}" to ${to} failed`, error })
    return false
  }
}

/** "Elevate Collective <hello@domain>" → name and address, for the Resend adapter */
export function parseFrom(value: string | undefined): { name: string; address: string } {
  const match = value?.match(/^\s*(.*?)\s*<([^>]+)>\s*$/)
  if (match) return { name: match[1] || 'Elevate Collective', address: match[2] }
  return { name: 'Elevate Collective', address: value?.trim() || 'hello@example.com' }
}
