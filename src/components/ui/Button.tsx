import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ArrowRightIcon, CircleNotchIcon } from '@phosphor-icons/react/dist/ssr'

import { glassClassName } from '@/components/glass/Glass'
import { cn } from '@/lib/cn'

type ButtonOptions = {
  /** primary = solid plum pill (the one main action); secondary = white pill (glass on dark); link = text with arrow */
  variant?: 'primary' | 'secondary' | 'link'
  /** The ground the button sits on. Picks regular vs light glass, and link colours. */
  tone?: 'dark' | 'light'
  size?: 'md' | 'lg'
  arrow?: boolean
  loading?: boolean
  className?: string
  children: ReactNode
}

type LinkButtonProps = ButtonOptions & { href: string } & Omit<
    ComponentPropsWithoutRef<'a'>,
    keyof ButtonOptions | 'href'
  >

type NativeButtonProps = ButtonOptions & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<'button'>,
    keyof ButtonOptions
  >

export type ButtonProps = LinkButtonProps | NativeButtonProps

export function buttonClassName({
  variant = 'primary',
  tone = 'light',
  size = 'md',
}: Pick<ButtonOptions, 'variant' | 'tone' | 'size'> = {}) {
  return cn(
    'group inline-flex items-center justify-center gap-8 rounded-pill text-button whitespace-nowrap select-none',
    'min-h-(--tap-min) min-w-(--tap-min) transition-[background-color,color,transform] duration-200 active:scale-98',
    'disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40',
    variant !== 'link' && (size === 'lg' ? 'h-(--button-h-lg) px-32' : 'h-(--button-h-md) px-24'),
    variant === 'primary' && 'btn-primary',
    variant === 'secondary' && tone === 'dark' && glassClassName({ variant: 'regular', interactive: true }),
    variant === 'secondary' && tone === 'light' && 'btn-surface',
    variant === 'link' && (tone === 'dark' ? 'text-paper hover:text-blush' : 'text-plum hover:text-mulberry'),
  )
}

/** Button spec, section 7. Renders a Next.js link when given an href. */
export function Button(props: ButtonProps) {
  const { variant = 'primary', tone = 'light', size = 'md', loading = false, className, children } = props
  const arrow = props.arrow ?? variant === 'link'
  const classes = cn(buttonClassName({ variant, tone, size }), className)
  // Every pill gets the pointer-following sheen (glass on dark, glossy plum and clear glass on light)
  const glassInteractive = variant !== 'link' || undefined

  const content = (
    <>
      {loading && <CircleNotchIcon aria-hidden size={18} className="animate-spin" />}
      <span>{children}</span>
      {arrow && (
        <ArrowRightIcon
          aria-hidden
          size={18}
          weight="light"
          className="transition-transform duration-200 group-hover:translate-x-4"
        />
      )}
    </>
  )

  if (props.href !== undefined) {
    const {
      variant: _variant,
      tone: _tone,
      size: _size,
      arrow: _arrow,
      loading: _loading,
      className: _className,
      children: _children,
      href,
      ...anchorProps
    } = props
    return (
      <Link href={href} data-glass-interactive={glassInteractive} className={classes} {...anchorProps}>
        {content}
      </Link>
    )
  }

  const {
    variant: _variant,
    tone: _tone,
    size: _size,
    arrow: _arrow,
    loading: _loading,
    className: _className,
    children: _children,
    href: _href,
    type = 'button',
    disabled,
    ...buttonProps
  } = props
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-glass-interactive={glassInteractive}
      className={classes}
      {...buttonProps}
    >
      {content}
    </button>
  )
}
