'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { XIcon } from '@phosphor-icons/react/dist/ssr'

import { registerInterest } from '@/actions/event-interest'
import { RadioGroup, TextField } from '@/components/forms/fields'
import { Turnstile } from '@/components/forms/Turnstile'
import { glassClassName } from '@/components/glass/Glass'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'
import type { EventInterestState } from '@/lib/validation/event-interest'

type EventActionBoxProps = {
  eventId: number
  eventSlug: string
  title: string
  /** e.g. "Sat 14 March 2027, 6:00 pm" */
  when: string
  where: string
  rsvpMode: 'interest' | 'external' | 'closed'
  externalRsvpUrl?: string | null
  membersOnly?: boolean | null
  turnstileSiteKey?: string
}

// A white card on the canvas (clean layout)
const panel = 'bg-white text-espresso shadow-[0_0_0_1px_rgb(46_26_32/0.08),0_24px_48px_-24px_rgb(46_26_32/0.3)]'

/**
 * The event action box (spec s6.5): a sticky thick-glass card on desktop, a bottom
 * bar on mobile. "Register interest" opens a short form, or the external RSVP link
 * is used when set. Non-members also see "Apply to join". Upcoming events only.
 */
export function EventActionBox(props: EventActionBoxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { rsvpMode, externalRsvpUrl, membersOnly } = props

  const primary =
    rsvpMode === 'external' && externalRsvpUrl ? (
      <Button href={externalRsvpUrl} size="lg" className="w-full md:w-auto lg:w-full">
        RSVP
      </Button>
    ) : rsvpMode === 'interest' ? (
      <Button size="lg" onClick={() => dialogRef.current?.showModal()} className="w-full md:w-auto lg:w-full">
        Register interest
      </Button>
    ) : (
      <p className="text-small">Registration is closed.</p>
    )

  return (
    <>
      {/* Desktop: sticky side card */}
      <aside aria-label="Attend this event" className={cn(panel, 'hidden flex-col gap-24 rounded-glass p-32 lg:flex')}>
        <div className="flex flex-col gap-8">
          <p className="text-small">{props.when}</p>
          <p className="text-small">{props.where}</p>
          {membersOnly && <p className="text-small">Members only</p>}
        </div>
        {primary}
        <Button href="/apply" variant="secondary" className="w-full">
          Not a member? Apply to join
        </Button>
      </aside>

      {/* Mobile and tablet: fixed bottom bar */}
      <div
        data-action-bar
        className={cn(panel, 'fixed inset-x-0 bottom-0 z-30 flex items-center gap-12 px-16 py-12 lg:hidden')}
      >
        <div className="flex-1">{primary}</div>
        <Button href="/apply" variant="link" className="shrink-0">
          Apply
        </Button>
      </div>

      {rsvpMode === 'interest' && <InterestDialog dialogRef={dialogRef} {...props} />}
    </>
  )
}

function InterestDialog({
  dialogRef,
  eventId,
  eventSlug,
  title,
  when,
  turnstileSiteKey,
}: EventActionBoxProps & { dialogRef: React.RefObject<HTMLDialogElement | null> }) {
  const [token, setToken] = useState<string>()
  // Turnstile tokens are single-use: a fresh widget for every attempt
  const [attempt, setAttempt] = useState(0)
  const [state, formAction, pending] = useActionState<EventInterestState, FormData>(registerInterest, { status: 'idle' })
  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const values = state.status === 'error' ? (state.values ?? {}) : {}
  const summaryRef = useRef<HTMLParagraphElement>(null)

  // Move focus to the result so screen readers hear it
  useEffect(() => {
    if (state.status !== 'idle') summaryRef.current?.focus()
    if (state.status === 'success') track('event_interest', { event: eventSlug })
  }, [state, eventSlug])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="interest-title"
      className="m-auto w-[calc(100%-32px)] max-w-reading rounded-glass border-0 bg-transparent p-0 backdrop:bg-espresso/60"
    >
      <div className={cn(glassClassName({ variant: 'light', edge: 'gold' }), 'rounded-glass bg-surface p-24 md:p-48')}>
        <div className="flex items-start justify-between gap-16">
          <div>
            <h2 id="interest-title" className="text-h3 text-espresso">
              Register interest
            </h2>
            <p className="mt-8 text-small">
              {title} · {when}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="grid size-(--tap-min) shrink-0 place-items-center rounded-pill text-plum"
          >
            <XIcon aria-hidden size={20} weight="light" />
          </button>
        </div>

        {state.status === 'success' ? (
          <div className="mt-32 flex flex-col gap-24">
            <p ref={summaryRef} tabIndex={-1} className="text-body-l text-plum focus:outline-none">
              Thank you. We&rsquo;ve noted your interest and will be in touch with details.
            </p>
            <Button variant="secondary" tone="light" onClick={() => dialogRef.current?.close()} className="self-start">
              Close
            </Button>
          </div>
        ) : (
          <form
            action={formAction}
            onSubmit={() => setAttempt((count) => count + 1)}
            noValidate
            className="mt-32 flex flex-col gap-24"
          >
            {state.status === 'error' && (
              <p ref={summaryRef} tabIndex={-1} role="alert" className="text-small text-error focus:outline-none">
                {state.message}
              </p>
            )}
            <input type="hidden" name="eventId" value={eventId} />
            <TextField label="Name" name="name" autoComplete="name" defaultValue={values.name} error={errors.name} />
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={values.email}
              error={errors.email}
            />
            <TextField
              label="Phone (WhatsApp)"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={values.phone ?? '+233 '}
              error={errors.phone}
            />
            <RadioGroup
              label="Are you already a member?"
              name="isMember"
              options={[
                { label: 'Yes', value: 'yes' },
                { label: 'No', value: 'no' },
              ]}
              defaultValue={values.isMember}
              error={errors.isMember}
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
              Register interest
            </Button>
          </form>
        )}
      </div>
    </dialog>
  )
}
