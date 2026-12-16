import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { Analytics } from '@/components/analytics/Analytics'
import { UtmCapture } from '@/components/analytics/UtmCapture'
import { BrandDefs } from '@/components/brand/Logo'
import { ToastProvider } from '@/components/forms/Toast'
import { GlassPointer } from '@/components/glass/GlassPointer'
import { JsonLd } from '@/components/seo/JsonLd'
import { SITE_NAME, isIndexable, ogImageUrl, siteUrl } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'
import { getSiteContent } from '@/lib/site-content'
import '@/styles/globals.css'

import { outfit } from '../fonts'

/*
 * Runs before paint. Marks that scripts run (html.js: scroll reveals may start
 * hidden), sets the colour theme (the visitor's saved choice, else their system
 * setting; see ThemeToggle) so there is no flash, and gives low-power devices (4 or fewer cores, or Save-Data) solid
 * surfaces instead of glass (spec s4).
 *
 * Refraction (html.can-refract) is deliberately not switched on: in Chrome the
 * displacement filter drops the backdrop blur, so the glass shows sharp, unblurred
 * content instead of bending at the edges. Everyone gets plain blur until a
 * working filter is found.
 */
const glassCapabilityScript = `var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('elevate-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){d.dataset.theme='light'}try{var n=navigator,c=n.connection;if((n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(c&&c.saveData)){document.documentElement.classList.add('glass-solid')}}catch(e){}`

/** Site-wide defaults (spec s12). Pages add their own title, description and canonical URL. */
export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSiteContent()
  const shareImage = ogImageUrl('People. Possibilities. Elevated.')
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${SITE_NAME} — People. Possibilities. Elevated.`,
      template: `%s — ${SITE_NAME}`,
    },
    description: DESCRIPTIONS.home,
    applicationName: SITE_NAME,
    // Staging and local are never indexed; only SITE_ENV=production is
    robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_GB',
      type: 'website',
      images: [{ url: shareImage, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', images: [shareImage] },
    // The uploaded favicon (Site settings), or the monogram until one is uploaded
    icons: brand.favicon ? { icon: brand.favicon, apple: brand.favicon } : { icon: '/icon.svg' },
  }
}

export const viewport: Viewport = {
  // The browser bar matches the canvas in each theme
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#efebe6' },
    { media: '(prefers-color-scheme: dark)', color: '#151013' },
  ],
  colorScheme: 'light dark',
}

/** Document shell for every public page. Header and footer come from the nested layouts. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { brand, social } = await getSiteContent()
  const site = siteUrl()
  return (
    <html
      lang="en-GB"
      className={outfit.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: glassCapabilityScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="skip-link btn-primary inline-flex h-(--button-h-md) items-center rounded-pill px-24 text-button"
        >
          Skip to content
        </a>
        <BrandDefs />
        <ToastProvider>{children}</ToastProvider>
        <GlassPointer />
        <UtmCapture />
        <Analytics domain={process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN} />
        {/* Organization, site-wide (spec s12) */}
        <JsonLd
          data={{
            '@type': 'Organization',
            name: SITE_NAME,
            url: site,
            slogan: 'People. Possibilities. Elevated.',
            description: DESCRIPTIONS.home,
            ...(brand.lockup || brand.monogram
              ? { logo: `${site}${brand.lockup ?? brand.monogram}` }
              : {}),
            sameAs: social.map((link) => link.href),
          }}
        />
      </body>
    </html>
  )
}
