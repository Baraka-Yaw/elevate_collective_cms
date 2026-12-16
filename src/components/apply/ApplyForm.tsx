'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type FormEvent } from 'react'
import { useForm, type FieldPath, type Resolver } from 'react-hook-form'

import { submitApplication } from '@/actions/apply'
import { readUtm } from '@/components/analytics/UtmCapture'
import { Checkbox, FieldLabel, FieldMessages, Select, TextArea, TextField } from '@/components/forms/fields'
import { MultiStepForm } from '@/components/forms/MultiStepForm'
import { useToast } from '@/components/forms/Toast'
import { Turnstile } from '@/components/forms/Turnstile'
import { track } from '@/lib/analytics'
import { AGE_RANGES, CITY_SUGGESTIONS, HEARD_FROM, INTERESTS } from '@/lib/application-options'
import { DRAFT_KEY, LAST_EMAIL_KEY } from '@/lib/apply-storage'
import type { ApplicationInput } from '@/lib/validation/application'

// The validator (Zod and its resolver) loads once the page is idle, not with it,
// so Apply stays inside the JavaScript budget (spec s12). Same schema as the server.
const loadResolver = () =>
  Promise.all([import('@hookform/resolvers/zod'), import('@/lib/validation/application')]).then(
    ([{ zodResolver }, { applicationSchema }]) => zodResolver(applicationSchema) as Resolver<ApplicationInput>,
  )
let resolverPromise: ReturnType<typeof loadResolver> | undefined
const getResolver = () => (resolverPromise ??= loadResolver())
const lazyResolver: Resolver<ApplicationInput> = async (...args) => (await getResolver())(...args)


const STEP_FIELDS: FieldPath<ApplicationInput>[][] = [
  ['firstName', 'lastName', 'email', 'phone', 'city', 'ageRange'],
  ['occupation', 'organisation', 'industry', 'profileUrl', 'heardFrom', 'referredBy'],
  ['hopeToGain', 'canContribute', 'interests', 'agreedToCodeOfConduct', 'consentToDataProcessing', 'subscribeToNewsletter'],
]

const DEFAULTS: Partial<ApplicationInput> = {
  phone: '+233 ',
  interests: [],
  subscribeToNewsletter: false,
}

type Draft = { step: number; values: Partial<ApplicationInput> }

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

const subscribeNothing = () => () => {}

/**
 * The three-step membership application (spec s8). Each step validates on
 * Continue, then on blur once tried; the first invalid field gets focus. Answers
 * autosave to this browser and survive a refresh or a failed submission.
 */
export function ApplyForm({ industries, turnstileSiteKey }: { industries: string[]; turnstileSiteKey?: string }) {
  const router = useRouter()
  // False in the server HTML, true once React runs in the browser
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false)
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [attempted, setAttempted] = useState([false, false, false])
  const [turnstileToken, setTurnstileToken] = useState<string>()
  // Turnstile tokens are single-use: after a failed submission, render a fresh widget
  const [turnstileKey, setTurnstileKey] = useState(0)
  const [notice, setNotice] = useState<string>()
  const [submitting, startSubmit] = useTransition()
  const honeypotRef = useRef<HTMLInputElement>(null)
  const restored = useRef(false)

  const form = useForm<ApplicationInput>({
    resolver: lazyResolver,
    defaultValues: DEFAULTS,
    mode: 'onSubmit',
    shouldFocusError: true,
  })
  const { register, trigger, getValues, setError, reset, watch, formState } = form
  const { errors } = formState

  // Fetch the validator in the background, so it is ready before the first Continue
  useEffect(() => {
    const load = () => void getResolver()
    // Safari before 26 has no requestIdleCallback
    if (typeof window.requestIdleCallback !== 'function') {
      const id = setTimeout(load, 1500)
      return () => clearTimeout(id)
    }
    const id = requestIdleCallback(load, { timeout: 3000 })
    return () => cancelIdleCallback(id)
  }, [])

  // Restore a saved draft once, then autosave every change
  useEffect(() => {
    if (!restored.current) {
      restored.current = true
      const draft = readDraft()
      if (draft) {
        reset({ ...DEFAULTS, ...draft.values })
        setStep(Math.min(Math.max(draft.step, 0), 2))
      }
    }
    const subscription = watch((values) => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, values }))
      } catch {
        // Storage blocked: the form still works, it just can't survive a refresh
      }
    })
    return () => subscription.unsubscribe()
  }, [watch, reset, step])

  // After the first attempt at a step, each field re-checks when it loses focus
  const field = <T extends FieldPath<ApplicationInput>>(name: T) => {
    const stepIndex = STEP_FIELDS.findIndex((fields) => fields.includes(name))
    return register(name, {
      onBlur: () => {
        if (attempted[stepIndex]) void trigger(name)
      },
    })
  }

  const saveStep = (next: number) => {
    setStep(next)
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ step: next, values: getValues() }))
    } catch {}
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setNotice(undefined)
    setAttempted((all) => all.map((value, index) => (index === step ? true : value)))
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true })
    if (!valid) return
    track('apply_step_complete', { step: step + 1 })

    if (step < 2) {
      saveStep(step + 1)
      return
    }

    startSubmit(async () => {
      const utm = readUtm()
      const result = await submitApplication({
        answers: getValues(),
        turnstileToken,
        website: honeypotRef.current?.value ?? '',
        utm,
      })

      if (result.status === 'success') {
        track('apply_submit', { source: utm.utm_source ?? 'direct' })
        try {
          localStorage.removeItem(DRAFT_KEY)
          sessionStorage.setItem(LAST_EMAIL_KEY, getValues('email'))
        } catch {}
        router.push(`/apply/thank-you?name=${encodeURIComponent(result.firstName)}`)
        return
      }
      setTurnstileToken(undefined)
      setTurnstileKey((count) => count + 1)
      if (result.status === 'duplicate') {
        setNotice('We already have an application from this email. We’ll be in touch soon.')
        return
      }
      // Field errors from the server: show them on the right step
      const fieldErrors = Object.entries(result.fieldErrors ?? {}) as [FieldPath<ApplicationInput>, string][]
      for (const [name, message] of fieldErrors) setError(name, { message })
      const firstStep = fieldErrors.length
        ? Math.min(...fieldErrors.map(([name]) => STEP_FIELDS.findIndex((fields) => fields.includes(name))))
        : step
      if (firstStep !== step && firstStep >= 0) saveStep(firstStep)
      toast(result.message, 'error')
    })
  }

  const errorFor = (name: FieldPath<ApplicationInput>) =>
    (errors as Partial<Record<string, { message?: string }>>)[name]?.message
  const stepErrors = attempted[step]
    ? STEP_FIELDS[step].flatMap((name) => {
        const message = errorFor(name)
        return message ? [{ name, message }] : []
      })
    : []
  const industryOptions = industries.map((label) => ({ label, value: label }))
  const words = (name: 'hopeToGain' | 'canContribute') => (watch(name) ?? '').length

  const steps = [
    {
      title: 'About you',
      content: (
        <div className="grid gap-24 md:grid-cols-2">
          <TextField id="apply-firstName" label="First name" autoComplete="given-name" surface="glass" error={errors.firstName?.message} {...field('firstName')} />
          <TextField id="apply-lastName" label="Last name" autoComplete="family-name" surface="glass" error={errors.lastName?.message} {...field('lastName')} />
          <TextField id="apply-email" label="Email" type="email" autoComplete="email" surface="glass" error={errors.email?.message} {...field('email')} className="md:col-span-2" />
          <TextField
            id="apply-phone"
            label="Phone (WhatsApp)"
            type="tel"
            autoComplete="tel"
            surface="glass"
            hint="With the country code. Ghana numbers start +233."
            error={errors.phone?.message}
            {...field('phone')}
            className="md:col-span-2"
          />
          <TextField id="apply-city" label="City" autoComplete="address-level2" list="apply-cities" surface="glass" error={errors.city?.message} {...field('city')} />
          <datalist id="apply-cities">
            {CITY_SUGGESTIONS.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
          <Select
            id="apply-ageRange"
            label="Age range"
            surface="glass"
            hint="Applicants must be 18 or older."
            options={AGE_RANGES.map((range) => ({ label: range, value: range }))}
            error={errors.ageRange?.message}
            {...field('ageRange')}
          />
        </div>
      ),
    },
    {
      title: 'Your world',
      content: (
        <div className="grid gap-24 md:grid-cols-2">
          <TextField id="apply-occupation" label="Occupation / role" autoComplete="organization-title" surface="glass" error={errors.occupation?.message} {...field('occupation')} />
          <TextField id="apply-organisation" label="Organisation or business" optional autoComplete="organization" surface="glass" required={false} error={errors.organisation?.message} {...field('organisation')} />
          <Select id="apply-industry" label="Industry" surface="glass" options={industryOptions} error={errors.industry?.message} {...field('industry')} />
          <TextField
            id="apply-profileUrl"
            label="LinkedIn or Instagram profile"
            optional
            type="url"
            inputMode="url"
            surface="glass"
            required={false}
            placeholder="https://"
            error={errors.profileUrl?.message}
            {...field('profileUrl')}
          />
          <Select id="apply-heardFrom" label="How did you hear about Elevate?" surface="glass" options={[...HEARD_FROM]} error={errors.heardFrom?.message} {...field('heardFrom')} />
          <TextField id="apply-referredBy" label="Referred by a member?" optional hint="Their name, if so." surface="glass" required={false} error={errors.referredBy?.message} {...field('referredBy')} />
        </div>
      ),
    },
    {
      title: 'Why Elevate',
      content: (
        <div className="flex flex-col gap-24">
          <TextArea
            id="apply-hopeToGain"
            label="What do you hope to gain from Elevate?"
            hint={`50–600 characters · ${words('hopeToGain')} so far`}
            maxLength={600}
            surface="glass"
            error={errors.hopeToGain?.message}
            {...field('hopeToGain')}
          />
          <TextArea
            id="apply-canContribute"
            label="What can you contribute to the community?"
            hint={`50–600 characters · ${words('canContribute')} so far`}
            maxLength={600}
            surface="glass"
            error={errors.canContribute?.message}
            {...field('canContribute')}
          />
          <fieldset id="apply-interests" aria-describedby={errors.interests ? 'apply-interests-error' : undefined} className="flex flex-col gap-8">
            <FieldLabel as="legend">Which interests you most?</FieldLabel>
            <div className="flex flex-wrap gap-x-24">
              {INTERESTS.map((interest) => (
                <Checkbox key={interest.value} id={`apply-interest-${interest.value}`} label={interest.label} value={interest.value} {...field('interests')} />
              ))}
            </div>
            <FieldMessages errorId="apply-interests-error" error={errors.interests?.message} />
          </fieldset>
          <div className="flex flex-col gap-8 border-t border-field-border pt-24">
            <Checkbox
              id="apply-agreedToCodeOfConduct"
              label={
                <>
                  I agree to the{' '}
                  <Link href="/code-of-conduct" target="_blank" className="text-plum underline decoration-gold underline-offset-4">
                    Code of Conduct
                  </Link>
                </>
              }
              error={errors.agreedToCodeOfConduct?.message}
              {...field('agreedToCodeOfConduct')}
            />
            <Checkbox
              id="apply-consentToDataProcessing"
              label={
                <>
                  I agree to Elevate processing my data as set out in the{' '}
                  <Link href="/privacy" target="_blank" className="text-plum underline decoration-gold underline-offset-4">
                    Privacy Policy
                  </Link>
                </>
              }
              error={errors.consentToDataProcessing?.message}
              {...field('consentToDataProcessing')}
            />
            <Checkbox id="apply-subscribeToNewsletter" label="Send me the Elevate newsletter (optional)" {...field('subscribeToNewsletter')} />
          </div>
          {turnstileSiteKey && <Turnstile key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />}
        </div>
      ),
    },
  ]

  return (
    // method="post": if it is ever sent before scripts run, answers never go into the address bar
    <form noValidate method="post" onSubmit={onSubmit}>
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input ref={honeypotRef} name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {(stepErrors.length > 0 || notice) && (
        <div role="alert" className="mb-24 rounded-card border border-error/40 bg-white p-24">
          {notice ? (
            <p className="text-body text-plum">{notice}</p>
          ) : (
            <>
              <p className="text-body font-medium text-error">
                {stepErrors.length === 1 ? 'There is 1 answer to check' : `There are ${stepErrors.length} answers to check`}
              </p>
              <ul className="mt-8 list-disc pl-24 text-small">
                {stepErrors.map((error) => (
                  <li key={error.name}>
                    <a href={`#apply-${error.name}`} className="text-error underline">
                      {error.message}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {/* Continue waits (as "loading") until the form is ready, so it can't submit natively */}
      <MultiStepForm
        steps={steps}
        current={step}
        onBack={() => saveStep(step - 1)}
        submitting={submitting || !hydrated}
      />
    </form>
  )
}
