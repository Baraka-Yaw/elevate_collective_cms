import Link from 'next/link'
import type { MouseEventHandler } from 'react'

import { cn } from '@/lib/cn'
import type { BrandAssets } from '@/lib/site-content'

/*
 * [PLACEHOLDER] Temporary monogram and wordmark until the brand team supplies
 * the SVG lockups (spec s13, "Logo files"). Swap the markup below, keep the API.
 */

// Displacement maps: neutral in the middle, ramping at the edges (red = x, green = y)
const REFRACTION_MAP_X = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27100%27%20height%3D%27100%27%20preserveAspectRatio%3D%27none%27%3E%3ClinearGradient%20id%3D%27g%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%271%27%20y2%3D%270%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27rgb%28255%2C128%2C128%29%27/%3E%3Cstop%20offset%3D%27.14%27%20stop-color%3D%27rgb%28128%2C128%2C128%29%27/%3E%3Cstop%20offset%3D%27.86%27%20stop-color%3D%27rgb%28128%2C128%2C128%29%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27rgb%280%2C128%2C128%29%27/%3E%3C/linearGradient%3E%3Crect%20width%3D%27100%27%20height%3D%27100%27%20fill%3D%27url%28%23g%29%27/%3E%3C/svg%3E"
const REFRACTION_MAP_Y = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27100%27%20height%3D%27100%27%20preserveAspectRatio%3D%27none%27%3E%3ClinearGradient%20id%3D%27g%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27rgb%28128%2C255%2C128%29%27/%3E%3Cstop%20offset%3D%27.14%27%20stop-color%3D%27rgb%28128%2C128%2C128%29%27/%3E%3Cstop%20offset%3D%27.86%27%20stop-color%3D%27rgb%28128%2C128%2C128%29%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27rgb%28128%2C0%2C128%29%27/%3E%3C/linearGradient%3E%3Crect%20width%3D%27100%27%20height%3D%27100%27%20fill%3D%27url%28%23g%29%27/%3E%3C/svg%3E"

/** Shared SVG definitions (gold foil, glass refraction). Rendered once in the site layout. */
export function BrandDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="gold-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-gold)" />
          <stop offset="0.5" stopColor="var(--color-gold-light)" />
          <stop offset="1" stopColor="var(--color-gold-deep)" />
        </linearGradient>
        {/* Liquid glass refraction (spec s4): bends the backdrop near the edges only.
            Two passes so horizontal and vertical bending can differ. Chromium only. */}
        <filter
          id="glass-refraction"
          x="0"
          y="0"
          width="1"
          height="1"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          <feImage href={REFRACTION_MAP_X} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="mapX" />
          <feDisplacementMap in="SourceGraphic" in2="mapX" scale="0.03" xChannelSelector="R" yChannelSelector="B" result="bentX" />
          <feImage href={REFRACTION_MAP_Y} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="mapY" />
          <feDisplacementMap in="bentX" in2="mapY" scale="0.12" xChannelSelector="B" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}

/** The monogram: the uploaded file when there is one, else the placeholder mark */
export function Monogram({ className, src }: { className?: string; src?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- brand SVG; next/image would need dangerouslyAllowSVG
    return <img src={src} alt="" aria-hidden className={cn('size-32 shrink-0 object-contain', className)} />
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      fill="none"
      stroke="url(#gold-foil)"
      strokeWidth="1.25"
      strokeLinecap="round"
      className={cn('size-32 shrink-0', className)}
    >
      <circle cx="20" cy="20" r="19.2" />
      <path d="M15 12.5h10M15 20h7.5M15 27.5h10M15 12.5v15" />
    </svg>
  )
}

type LogoProps = {
  /** Uploaded brand files from Site settings */
  brand?: BrandAssets
  /** Visibility classes for the wordmark or full lockup (hidden at some sizes) */
  wordmarkClassName?: string
  /** Visibility classes for the monogram when a full lockup is uploaded */
  monogramClassName?: string
  className?: string
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

/**
 * The home link. With uploaded brand files it shows the full lockup where there
 * is room (the plum or the white version, to suit the ground) and the monogram
 * elsewhere; without them, the placeholder mark and a text wordmark.
 */
export function Logo({ brand, wordmarkClassName, monogramClassName, className, onClick }: LogoProps) {
  const lockup = brand?.lockup
  return (
    <Link
      href="/"
      aria-label="Elevate Collective, home"
      onClick={onClick}
      className={cn('inline-flex min-h-(--tap-min) min-w-(--tap-min) items-center justify-center gap-12 rounded-pill', className)}
    >
      {lockup ? (
        <>
          <Monogram src={brand?.monogram} className={monogramClassName} />
          <span className={cn('items-center', wordmarkClassName)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={lockup} alt="" aria-hidden className="logo-for-dark h-32 w-auto" />
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={brand?.lockupLight ?? lockup} alt="" aria-hidden className="logo-for-light h-32 w-auto" />
          </span>
        </>
      ) : (
        <>
          {/* The mark sits in a plum tile, so its gold lines read on light grounds (clean layout) */}
          <span className="grid size-[36px] shrink-0 place-items-center rounded-[10px] bg-plum shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]">
            <Monogram src={brand?.monogram} className="size-24" />
          </span>
          <span className={cn('text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap', wordmarkClassName)}>
            Elevate Collective
          </span>
        </>
      )}
    </Link>
  )
}
