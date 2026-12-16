import { z } from 'zod'

/** "Register interest" (spec s6.5): name, email, phone, member yes/no. Same rules on client and server. */
export const eventInterestSchema = z.object({
  eventId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Keep your name under 100 characters.'),
  email: z.email('Enter an email address, like name@example.com.'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a phone number with the country code, like +233 20 000 0000.'),
  isMember: z.enum(['yes', 'no'], { message: 'Tell us whether you are already a member.' }),
  turnstileToken: z.string().optional(),
  // Honeypot: real people never see or fill this
  website: z.string().max(0).optional(),
})

export type EventInterestInput = z.infer<typeof eventInterestSchema>

export type FieldErrors = Partial<Record<keyof EventInterestInput, string>>

/** Submitted answers come back with errors, so the form never loses them (spec s8). */
export type SubmittedValues = Partial<Record<'name' | 'email' | 'phone' | 'isMember', string>>

export type EventInterestState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string; fieldErrors?: FieldErrors; values?: SubmittedValues }
