'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState } from 'react'

import { sendContactMessage } from '@/actions/contact'
import { Checkbox, Select, TextArea, TextField } from '@/components/forms/fields'
import { Turnstile } from '@/components/forms/Turnstile'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { ENQUIRY_TYPES } from '@/lib/taxonomy'
// Type only: the zod schema itself stays on the server, out of the page's JavaScript (spec s12)
import type { ContactState } from '@/lib/validation/contact'

/** Contact form (spec s6.9). Answers survive any error; success shows inline. */
export function ContactForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(sendContactMessage, { status: 'idle' })
  const [token, setToken] = useState<string>()
  // Turnstile tokens are single-use: a fresh widget for every attempt
  const [attempt, setAttempt] = useState(0)
  const messageRef = useRef<HTMLParagraphElement>(null)
  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const values = state.status === 'error' ? (state.values ?? {}) : {}

  const enquiryRef = useRef('')

  useEffect(() => {
    if (state.status !== 'idle') messageRef.current?.focus()
    if (state.status === 'success') track('contact_submit', { enquiry: enquiryRef.current || 'unknown' })
  }, [state])

  if (state.status === 'success') {
    return (
      <div className="rounded-glass bg-white p-32">
        <p ref={messageRef} tabIndex={-1} role="status" className="text-h3 text-espresso focus:outline-none">
          Thank you. Your message is with us, and we’ll reply by email.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} onSubmit={(event) => {
        setAttempt((count) => count + 1)
        enquiryRef.current = String(new FormData(event.currentTarget).get('enquiryType') ?? '')
      }} noValidate className="flex flex-col gap-24">
      {state.status === 'error' && (
        <p ref={messageRef} tabIndex={-1} role="alert" className="text-body text-error focus:outline-none">
          {state.message}
        </p>
      )}
      <div className="grid gap-24 md:grid-cols-2">
        <TextField label="Name" name="name" autoComplete="name" defaultValue={values.name} error={errors.name} />
        <TextField label="Email" name="email" type="email" autoComplete="email" defaultValue={values.email} error={errors.email} />
      </div>
      <Select
        label="What is it about?"
        name="enquiryType"
        options={[...ENQUIRY_TYPES]}
        defaultValue={values.enquiryType ?? ''}
        error={errors.enquiryType}
      />
      <TextArea label="Message" name="message" maxLength={2000} showCount defaultValue={values.message} error={errors.message} />
      <Checkbox
        name="consent"
        defaultChecked={values.consent === 'on'}
        error={errors.consent}
        label={
          <>
            I agree to Elevate storing my message to reply to me, as set out in the{' '}
            <Link href="/privacy" className="text-plum underline decoration-gold underline-offset-4">
              Privacy Policy
            </Link>
          </>
        }
      />
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {turnstileSiteKey && (
        <>
          <Turnstile key={attempt} siteKey={turnstileSiteKey} onToken={setToken} />
          <input type="hidden" name="turnstileToken" value={token ?? ''} />
        </>
      )}
      <Button type="submit" size="lg" loading={pending} className="self-start">
        Send message
      </Button>
    </form>
  )
}
