'use client'

import { useId, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { CaretDownIcon, WarningCircleIcon } from '@phosphor-icons/react/dist/ssr'

import { cn } from '@/lib/cn'

/*
 * Form controls — spec s7. Visible label above every field (never placeholder-only),
 * 52 px tall, 16 px corners, plum border on focus, helper text below. Errors use
 * text and an icon, never colour alone, linked with aria-describedby.
 */

type Tone = 'light' | 'dark'

type FieldOptions = {
  label: ReactNode
  hint?: ReactNode
  error?: string
  /** solid: white field; glass: light glass, for the Apply card over the ambient field */
  surface?: 'solid' | 'glass'
  /** The ground the field sits on, for label and message colours */
  tone?: Tone
  /** Show "(optional)" after the label. Required is the default, so it isn't marked. */
  optional?: boolean
}

function useFieldIds(id: string | undefined, hint: unknown, error: unknown) {
  const generated = useId()
  const fieldId = id ?? generated
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return { fieldId, hintId, errorId, describedBy }
}

export function FieldLabel({
  htmlFor,
  children,
  optional,
  tone = 'light',
  as: Tag = 'label',
}: {
  htmlFor?: string
  children: ReactNode
  optional?: boolean
  tone?: Tone
  as?: 'label' | 'legend'
}) {
  return (
    <Tag
      htmlFor={Tag === 'label' ? htmlFor : undefined}
      className={cn('text-small', tone === 'dark' ? 'text-paper' : 'text-espresso')}
    >
      {children}
      {optional && (
        <span className={tone === 'dark' ? 'text-blush' : 'text-mulberry'}> (optional)</span>
      )}
    </Tag>
  )
}

export function FieldMessages({
  hintId,
  hint,
  errorId,
  error,
  tone = 'light',
}: {
  hintId?: string
  hint?: ReactNode
  errorId?: string
  error?: string
  tone?: Tone
}) {
  return (
    <>
      {hint && (
        <p
          id={hintId}
          className={cn('text-small', tone === 'dark' ? 'text-blush' : 'text-espresso')}
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={cn(
            'flex items-start gap-8 text-small',
            tone === 'dark' ? 'text-blush' : 'text-error',
          )}
        >
          <WarningCircleIcon aria-hidden size={18} weight="light" className="mt-4 shrink-0" />
          {error}
        </p>
      )}
    </>
  )
}

const fieldClass = (surface: FieldOptions['surface']) =>
  cn('field', surface === 'glass' && 'field-glass')

// ── TextField ──────────────────────────────────────────────────────────────

type TextFieldProps = FieldOptions & Omit<ComponentPropsWithRef<'input'>, 'children'>

export function TextField({
  label,
  hint,
  error,
  surface = 'solid',
  tone,
  optional,
  id,
  className,
  ...input
}: TextFieldProps) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <FieldLabel htmlFor={fieldId} optional={optional} tone={tone}>
        {label}
      </FieldLabel>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        required={!optional}
        className={fieldClass(surface)}
        {...input}
      />
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} tone={tone} />
    </div>
  )
}

// ── TextArea ───────────────────────────────────────────────────────────────

type TextAreaProps = FieldOptions &
  Omit<ComponentPropsWithRef<'textarea'>, 'children'> & {
    /** Show "120 / 600" under the field */
    showCount?: boolean
  }

export function TextArea({
  label,
  hint,
  error,
  surface = 'solid',
  tone,
  optional,
  id,
  className,
  showCount,
  maxLength,
  onChange,
  ...textarea
}: TextAreaProps) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  const initial = String(textarea.value ?? textarea.defaultValue ?? '').length
  const [count, setCount] = useState(initial)
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <FieldLabel htmlFor={fieldId} optional={optional} tone={tone}>
        {label}
      </FieldLabel>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        required={!optional}
        maxLength={maxLength}
        className={fieldClass(surface)}
        onChange={(event) => {
          setCount(event.target.value.length)
          onChange?.(event)
        }}
        {...textarea}
      />
      {showCount && maxLength && (
        <p aria-hidden className="self-end text-small tabular-nums">
          {count} / {maxLength}
        </p>
      )}
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} tone={tone} />
    </div>
  )
}

// ── Select ─────────────────────────────────────────────────────────────────

type SelectProps = FieldOptions &
  Omit<ComponentPropsWithRef<'select'>, 'children'> & {
    options: { label: string; value: string }[]
    placeholder?: string
  }

export function Select({
  label,
  hint,
  error,
  surface = 'solid',
  tone,
  optional,
  id,
  className,
  options,
  placeholder = 'Choose one',
  ...select
}: SelectProps) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <FieldLabel htmlFor={fieldId} optional={optional} tone={tone}>
        {label}
      </FieldLabel>
      <div className="relative">
        <select
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          required={!optional}
          defaultValue={
            select.value === undefined && select.defaultValue === undefined ? '' : undefined
          }
          className={fieldClass(surface)}
          {...select}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <CaretDownIcon
          aria-hidden
          size={18}
          weight="light"
          className="pointer-events-none absolute top-1/2 right-16 -translate-y-1/2 text-plum"
        />
      </div>
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} tone={tone} />
    </div>
  )
}

// ── Checkbox ───────────────────────────────────────────────────────────────

type CheckboxProps = Omit<FieldOptions, 'surface' | 'optional'> &
  Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'>

export function Checkbox({ label, hint, error, tone, id, className, ...input }: CheckboxProps) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      {/* The whole row is the label, so the tap target is at least 44 px tall (spec s12) */}
      <label htmlFor={fieldId} className="flex min-h-(--tap-min) cursor-pointer items-start gap-12">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="checkbox mt-12"
          {...input}
        />
        <span className={cn('pt-12 text-body', tone === 'dark' ? 'text-paper' : 'text-espresso')}>
          {label}
        </span>
      </label>
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} tone={tone} />
    </div>
  )
}

// ── RadioGroup ─────────────────────────────────────────────────────────────

type RadioGroupProps = Omit<FieldOptions, 'surface'> & {
  name: string
  options: { label: string; value: string }[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  className?: string
}

export function RadioGroup({
  label,
  hint,
  error,
  tone,
  optional,
  name,
  options,
  value,
  defaultValue,
  onChange,
  className,
}: RadioGroupProps) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(undefined, hint, error)
  return (
    <fieldset aria-describedby={describedBy} className={cn('flex flex-col gap-8', className)}>
      <FieldLabel as="legend" optional={optional} tone={tone}>
        {label}
      </FieldLabel>
      <div className="flex flex-wrap gap-x-24">
        {options.map((option) => {
          const optionId = `${fieldId}-${option.value}`
          return (
            <div key={option.value} className="flex min-h-(--tap-min) items-center gap-12">
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={value === undefined ? undefined : value === option.value}
                defaultChecked={
                  defaultValue === undefined ? undefined : defaultValue === option.value
                }
                onChange={() => onChange?.(option.value)}
                required={!optional}
                className="checkbox"
              />
              <label
                htmlFor={optionId}
                className={cn('text-body', tone === 'dark' ? 'text-paper' : 'text-espresso')}
              >
                {option.label}
              </label>
            </div>
          )
        })}
      </div>
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} tone={tone} />
    </fieldset>
  )
}
