import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const isDev = process.env.NODE_ENV === 'development'
const https = (process.env.NEXT_PUBLIC_SITE_URL ?? '').startsWith('https://')

/*
 * Content Security Policy for the public site (spec s9). Only the services the
 * site uses: Cloudflare Turnstile, Plausible, and YouTube and Instagram embeds in
 * stories. Inline scripts stay allowed because nonces would make every page
 * dynamic. The admin is left to Payload.
 */
const siteCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com https://plausible.io`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self' https://plausible.io https://challenges.cloudflare.com",
  'frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.instagram.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ['upgrade-insecure-requests'] : []),
].join('; ')

const securityHeaders = [
  // No includeSubDomains or preload until the domain and its subdomains are settled (spec s16 #6)
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // One 404 page for URLs that match no route, across both root layouts (site, admin)
  experimental: { globalNotFound: true },
  // The share-image route reads its fonts from disk: bundle them with it on Vercel
  outputFileTracingIncludes: {
    '/api/og': ['./src/assets/fonts/**/*'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  async headers() {
    return [
      // Security headers everywhere (spec s9, s15: A on securityheaders.com)
      { source: '/:path*', headers: securityHeaders },
      // The CSP covers the public site; the admin is excluded
      { source: '/:path((?!admin).*)', headers: [{ key: 'Content-Security-Policy', value: siteCsp }] },
      // Uploaded SVG files (brand marks) are served as inert images: no scripts
      {
        source: '/api/media/file/:file*.svg',
        headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; style-src 'unsafe-inline'; sandbox" }],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
