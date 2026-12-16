import type { ComponentPropsWithoutRef, ElementType } from 'react'

import { cn } from '@/lib/cn'

export type GlassVariant = 'thin' | 'regular' | 'thick' | 'light'

type GlassOptions = {
  variant?: GlassVariant
  edge?: 'none' | 'gold'
  /** Pointer-following highlight and press feedback */
  interactive?: boolean
  /** Floating layers cast the glass shadow */
  floating?: boolean
  /** Scale 0.96 → 1 with the blur ramping up as it appears */
  settle?: boolean
  /** Bend the backdrop at the edges (Chromium only; plain blur elsewhere) */
  refract?: boolean
  /** Skip the blur for small repeated tiles, keeping tint and edge */
  blur?: boolean
  /** Solid tint until hovered or focused: for cards in long grids */
  solidUntilHover?: boolean
}

/** Class list for the glass material, for components that render their own element. */
export function glassClassName({
  variant = 'regular',
  edge = 'none',
  interactive = false,
  floating = false,
  settle = false,
  refract = false,
  blur = true,
  solidUntilHover = false,
}: GlassOptions = {}) {
  return cn(
    'glass',
    `glass-${variant}`,
    edge === 'gold' && 'glass-edge-gold',
    interactive && 'glass-interactive',
    floating && 'glass-float',
    settle && 'glass-settle',
    refract && 'glass-refract',
    !blur && 'glass-noblur',
    solidUntilHover && 'glass-on-hover',
  )
}

type GlassProps<T extends ElementType> = GlassOptions & {
  as?: T
} & Omit<ComponentPropsWithoutRef<T>, keyof GlassOptions | 'as'>

/**
 * The liquid glass primitive (spec s4 and s7). Every translucent surface on the
 * site uses this or glassClassName(); nothing else writes its own blur.
 */
export function Glass<T extends ElementType = 'div'>({
  as,
  variant,
  edge,
  interactive,
  floating,
  settle,
  refract,
  blur,
  solidUntilHover,
  className,
  ...rest
}: GlassProps<T>) {
  const Component: ElementType = as ?? 'div'
  return (
    <Component
      data-glass-interactive={interactive || undefined}
      className={cn(glassClassName({ variant, edge, interactive, floating, settle, refract, blur, solidUntilHover }), className)}
      {...rest}
    />
  )
}
