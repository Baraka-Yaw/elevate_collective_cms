'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Glass } from '@/components/glass/Glass'
import { Button } from '@/components/ui/Button'

export type FormStep = { title: string; content: ReactNode }

type MultiStepFormProps = {
  steps: FormStep[]
  /** Index of the visible step; the parent owns it so it can validate before moving on */
  current: number
  onBack: () => void
  submitLabel?: string
  submitting?: boolean
}

/**
 * The Apply card shell (spec s7, s8): "Step 2 of 3" with a thin gold progress bar,
 * Back and Continue, steps sliding inside one light glass card with a gold edge
 * that eases between heights (CSS: .form-step in components.css, so no animation
 * library ships with Apply). Render it inside your <form>: Continue and the final
 * submit are both type="submit", so the parent validates the step in onSubmit.
 */
export function MultiStepForm({
  steps,
  current,
  onBack,
  submitLabel = 'Submit application',
  submitting,
}: MultiStepFormProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  // Slide direction: forwards from the right, backwards from the left; none on load
  const [shownStep, setShownStep] = useState(current)
  const [direction, setDirection] = useState(0)
  if (current !== shownStep) {
    setDirection(current > shownStep ? 1 : -1)
    setShownStep(current)
  }
  const last = current === steps.length - 1

  // Track the step's height so the card can ease between sizes
  useEffect(() => {
    const element = contentRef.current
    if (!element) return
    // offsetHeight includes padding, so focus rings and borders aren't clipped
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [current])

  // Move focus to the new step's heading, so screen readers hear where they are.
  // Compare with the step last focused, so a re-run effect never steals focus on load.
  const focusedStep = useRef(current)
  useEffect(() => {
    if (focusedStep.current === current) return
    focusedStep.current = current
    headingRef.current?.focus()
  }, [current])

  return (
    <Glass variant="light" edge="gold" floating className="rounded-glass p-24 md:p-48">
      <div className="flex flex-col gap-12">
        <p className="text-small" aria-live="polite">
          Step {current + 1} of {steps.length}
        </p>
        <div
          role="progressbar"
          aria-label="Application progress"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={current + 1}
          className="h-4 overflow-hidden rounded-pill bg-field-border"
        >
          <div
            className="form-step__progress h-full rounded-pill bg-gold"
            style={{ width: `${((current + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="form-step mt-32 overflow-hidden" style={{ height }}>
        <div
          key={current}
          ref={contentRef}
          data-direction={direction > 0 ? 'forward' : direction < 0 ? 'back' : undefined}
          className="form-step__content flex flex-col gap-24 p-4"
        >
          <h2 ref={headingRef} tabIndex={-1} className="text-h3 text-espresso focus:outline-none">
            {steps[current].title}
          </h2>
          {steps[current].content}
        </div>
      </div>

      <div className="mt-32 flex flex-wrap items-center justify-between gap-16">
        {current > 0 ? (
          <Button variant="secondary" tone="light" onClick={onBack} disabled={submitting}>
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="lg" loading={submitting}>
          {last ? submitLabel : 'Continue'}
        </Button>
      </div>
    </Glass>
  )
}
