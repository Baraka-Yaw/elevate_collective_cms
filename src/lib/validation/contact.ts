import { z } from 'zod'

import { ENQUIRY_TYPES } from '@/lib/taxonomy'

export { ENQUIRY_TYPES }

/** Contact form (spec s6.9). Same rules on client and server. */
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Keep your name under 100 characters.'),
  email: z.email('Enter an email address, like name@example.com.'),
  enquiryType: z.enum(
    ENQUIRY_TYPES.map((type) => type.value) as [string, ...string[]],
    { message: 'Choose what your message is about.' },
  ),
  message: z
    .string()
    .trim()
    .min(10, 'Write a little more: at least 10 characters.')
    .max(2000, 'Keep your message to 2,000 characters or fewer.'),
  consent: z.literal('on', { message: 'Please agree so we can reply to you.' }),
  turnstileToken: z.string().optional(),
  website: z.string().max(0).optional(),
})

export type ContactField = 'name' | 'email' | 'enquiryType' | 'message' | 'consent'

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<ContactField, string>>
      values?: Partial<Record<ContactField, string>>
    }
