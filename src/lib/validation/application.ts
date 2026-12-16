import { z } from 'zod'

import { AGE_RANGES, CITY_SUGGESTIONS, HEARD_FROM, INTERESTS } from '@/lib/application-options'

/*
 * Membership application (spec s8). One schema per step, so each step validates
 * on "Continue"; the server checks the merged schema again before saving.
 * Option lists match collections/Applications.ts.
 */

export { AGE_RANGES, CITY_SUGGESTIONS, HEARD_FROM, INTERESTS }

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(50, `Keep your ${label} to 50 characters or fewer.`)

const answer = (question: string) =>
  z
    .string()
    .trim()
    .min(50, `Tell us a little more about ${question}: at least 50 characters.`)
    .max(600, `Keep your answer about ${question} to 600 characters or fewer.`)

// The phone rules load the first time a number is checked, not with the Apply page
// (spec s12 JavaScript budget). Parse these schemas with safeParseAsync.
const isPhone = async (value: string) => (await import('libphonenumber-js/min')).isValidPhoneNumber(value, 'GH')

const isUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export const stepOneSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  email: z.email('Enter an email address, like name@example.com.'),
  phone: z
    .string()
    .trim()
    .refine(isPhone, 'Enter a WhatsApp number, like +233 20 000 0000.'),
  city: z.string().trim().min(1, 'Enter your city.').max(80, 'Keep the city to 80 characters or fewer.'),
  ageRange: z.enum(AGE_RANGES, { message: 'Choose your age range. Applicants must be 18 or older.' }),
})

export const stepTwoSchema = z.object({
  occupation: z.string().trim().min(1, 'Enter your occupation or role.').max(100, 'Keep this to 100 characters or fewer.'),
  organisation: z.string().trim().max(100, 'Keep this to 100 characters or fewer.').optional(),
  industry: z.string().trim().min(1, 'Choose your industry.'),
  profileUrl: z
    .string()
    .trim()
    .refine((value) => value === '' || isUrl(value), 'Enter a full link, starting with https://')
    .optional(),
  heardFrom: z.enum(
    HEARD_FROM.map((option) => option.value) as [string, ...string[]],
    { message: 'Tell us how you heard about Elevate.' },
  ),
  referredBy: z.string().trim().max(100, 'Keep this to 100 characters or fewer.').optional(),
})

export const stepThreeSchema = z.object({
  hopeToGain: answer('what you hope to gain'),
  canContribute: answer('what you can contribute'),
  interests: z
    .array(z.enum(INTERESTS.map((option) => option.value) as [string, ...string[]]))
    .min(1, 'Choose at least one interest.'),
  agreedToCodeOfConduct: z.literal(true, { message: 'Please agree to the Code of Conduct to apply.' }),
  consentToDataProcessing: z.literal(true, { message: 'Please agree to how we handle your data to apply.' }),
  subscribeToNewsletter: z.boolean(),
})

export const STEP_SCHEMAS = [stepOneSchema, stepTwoSchema, stepThreeSchema] as const

export const applicationSchema = stepOneSchema.extend(stepTwoSchema.shape).extend(stepThreeSchema.shape)

export type ApplicationInput = z.infer<typeof applicationSchema>

/** What the browser sends alongside the answers */
export const submissionSchema = z.object({
  answers: applicationSchema,
  turnstileToken: z.string().optional(),
  // Honeypot: real people never see or fill this
  website: z.string().max(0).optional(),
  utm: z
    .object({ utm_source: z.string().max(100), utm_medium: z.string().max(100), utm_campaign: z.string().max(100) })
    .partial()
    .optional(),
})

export type ApplicationSubmission = z.infer<typeof submissionSchema>

export type ApplicationResult =
  | { status: 'success'; firstName: string }
  | { status: 'duplicate' }
  | { status: 'error'; message: string; fieldErrors?: Partial<Record<keyof ApplicationInput, string>> }
