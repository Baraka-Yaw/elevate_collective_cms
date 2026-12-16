import type { Metadata } from 'next'
import {
  InstagramLogoIcon,
  LinkedinLogoIcon,
  TiktokLogoIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/dist/ssr'

import { ApplyBand } from '@/components/content/ApplyBand'
import { PageHero } from '@/components/content/PageHero'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal, RevealItem } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import { getCommunityData } from '@/lib/pages'
import { handleFromUrl } from '@/lib/site-content'
import { pageMetadata } from '@/lib/seo'
import { DESCRIPTIONS } from '@/lib/seo-copy'

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getCommunityData()
  return pageMetadata({
    title: 'Community',
    description: DESCRIPTIONS.community,
    path: '/community',
    seo: page.seo,
  })
}

const ICONS = {
  whatsapp: WhatsappLogoIcon,
  instagram: InstagramLogoIcon,
  tiktok: TiktokLogoIcon,
  linkedin: LinkedinLogoIcon,
} as const

const NAMES = {
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
} as const

/** Community ( /community ) — spec s6.7: the social ecosystem. */
export default async function CommunityPage() {
  const { page, social } = await getCommunityData()

  return (
    <>
      {/* Hero */}
      <PageHero
        promoBanner={page.hero?.showPromoBanner}
        promoLink={page.hero?.promoLink}
        promoWidth={page.hero?.promoWidth}
        promoHeight={page.hero?.promoHeight}
        promoShowButtons={page.hero?.promoShowButtons}
        title={page.hero?.headline}
        pageName="Community"
        image={page.hero?.image}
        height="tall"
      />

      {/* Four channel panels */}
      <Section tone="paper">
        <Container>
          <h2 className="sr-only">Where to find us</h2>
          <Reveal as="ul" stagger className="grid gap-12 lg:grid-cols-2">
            {(page.channels?.items ?? []).map((channel) => {
              const Icon = ICONS[channel.platform]
              const { platform } = channel
              const whatsapp = platform === 'whatsapp'
              const socialPlatform = platform === 'whatsapp' ? null : platform
              const url = socialPlatform ? social[socialPlatform] : null
              return (
                <RevealItem
                  as="li"
                  key={channel.platform}
                  className={cn(
                    'card flex flex-col gap-24 p-32 md:p-48',
                    // The members-only living room is outlined in plum, like a featured plan
                    whatsapp && 'shadow-[0_0_0_2px_var(--color-plum)]',
                  )}
                >
                  <div
                    id={channel.platform}
                    className="flex scroll-mt-(--header-clearance) items-center gap-16"
                  >
                    <span className="grid size-[48px] shrink-0 place-items-center rounded-[14px] bg-plum text-paper">
                      <Icon aria-hidden size={24} />
                    </span>
                    <div>
                      <h3 className="text-h3 text-espresso">{NAMES[channel.platform]}</h3>
                      <Eyebrow>{channel.role}</Eyebrow>
                    </div>
                  </div>
                  <p className="max-w-reading text-body-l text-ink-muted">{channel.description}</p>
                  {socialPlatform && url && (
                    <p className="text-small font-medium text-plum">
                      {handleFromUrl(socialPlatform, url)}
                    </p>
                  )}
                  <div className="mt-auto">
                    {whatsapp ? (
                      // Members only: never the invite link (spec s6.7, s16 rule 7)
                      <Button href="/apply">{channel.buttonLabel}</Button>
                    ) : (
                      url && (
                        <Button href={url} variant="link" tone="light">
                          {channel.buttonLabel}
                        </Button>
                      )
                    )}
                  </div>
                </RevealItem>
              )
            })}
          </Reveal>
        </Container>
      </Section>

      {/* Newsletter sign-up */}
      <Section tone="beige" spacing="compact" id="newsletter">
        <Container className="grid gap-32 lg:grid-cols-12 lg:items-end lg:gap-24">
          <Reveal className="lg:col-span-5">
            <h2 className="text-h2 text-espresso">{page.newsletter.heading}</h2>
            {page.newsletter.line && <p className="mt-16 text-body-l">{page.newsletter.line}</p>}
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <NewsletterForm source="community" turnstileSiteKey={process.env.TURNSTILE_SITE_KEY} />
          </div>
        </Container>
      </Section>

      <ApplyBand />
    </>
  )
}
