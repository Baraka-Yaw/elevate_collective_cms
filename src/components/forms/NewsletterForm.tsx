'use client'

import { useActionState, useEffect, useState } from 'react'

import { subscribeNewsletter, type NewsletterState } from '@/actions/newsletter'
import { TextField } from '@/components/forms/fields'
import { Turnstile } from '@/components/forms/Turnstile'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'

type NewsletterFormProps = {
  /** The ground it sits on */
  tone?: 'dark' | 'light'
  /** Where the sign-up happened, tagged in Brevo (spec s11) */
  source: 'footer' | 'events-empty' | 'community'
  /** Cloudflare Turnstile site key; the widget loads only once someone starts typing */
  turnstileSiteKey?: string
  className?: string
}

/**
 * Email field and button inline, stacking on mobile (spec s7). Brevo double opt-in:
 * people confirm by email before they join the list.
 */
export function NewsletterForm({ tone = 'light', source, turnstileSiteKey, className }: NewsletterFormProps) {
  const [state, formAction, pending] = useActionState<NewsletterState, FormData>(subscribeNewsletter, { status: 'idle' })
  // The footer form is on every page: only load Turnstile when it's actually used
  const [engaged, setEngaged] = useState(false)
  const [token, setToken] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (state.status === 'success') track('newsletter_signup', { location: source })
  }, [state, source])

  if (state.status === 'success') {
    return (
      <p role="status" className={cn('text-body', tone === 'dark' ? 'text-paper' : 'text-plum', className)}>
        {state.message}
      </p>
    )
  }

  return (
    <form
      action={formAction}
      onSubmit={() => setAttempt((count) => count + 1)}
      onFocus={() => setEngaged(true)}
      noValidate
      className={cn('flex flex-col gap-8', className)}
    >
      <input type="hidden" name="source" value={source} />
      <div className="flex flex-col gap-12 md:flex-row md:items-end">
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          tone={tone}
          defaultValue={state.status === 'error' ? state.email : undefined}
          error={state.status === 'error' ? state.message : undefined}
          className="md:flex-1"
        />
        <Button type="submit" variant="link" tone={tone} loading={pending} className="self-start md:mb-4 md:self-auto">
          Subscribe
        </Button>
      </div>
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {turnstileSiteKey && engaged && (
        <>
          <Turnstile key={attempt} siteKey={turnstileSiteKey} onToken={setToken} />
          <input type="hidden" name="turnstileToken" value={token ?? ''} />
        </>
      )}
    </form>
  )
}
