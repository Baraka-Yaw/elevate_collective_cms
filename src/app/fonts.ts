import { Outfit } from 'next/font/google'

// Outfit is the only typeface: one self-hosted variable file (spec s4, s12).
export const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
  adjustFontFallback: true,
  fallback: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
})
