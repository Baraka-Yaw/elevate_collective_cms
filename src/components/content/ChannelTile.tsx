import Link from 'next/link'
import {
  ArrowUpRightIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  TiktokLogoIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/dist/ssr'

export type ChannelPlatform = 'whatsapp' | 'instagram' | 'tiktok' | 'linkedin'

const ICONS = {
  whatsapp: WhatsappLogoIcon,
  instagram: InstagramLogoIcon,
  tiktok: TiktokLogoIcon,
  linkedin: LinkedinLogoIcon,
} as const

const NAMES: Record<ChannelPlatform, string> = {
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
}

type ChannelTileProps = {
  platform: ChannelPlatform
  role: string
  description?: string
  handle?: string
  /** WhatsApp always points to /apply: the invite link is never published (spec s6.7) */
  href: string
}

/** One social channel and its role (spec s6.1 Community strip, s7). */
export function ChannelTile({ platform, role, description, handle, href }: ChannelTileProps) {
  const Icon = ICONS[platform]
  return (
    <Link
      href={href}
      className="group card flex h-full flex-col gap-16 p-24 transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgb(46_26_32/0.06),0_24px_48px_-24px_rgb(46_26_32/0.3)]"
    >
      <span className="flex items-center justify-between">
        <span className="grid size-[44px] place-items-center rounded-[12px] bg-plum text-paper">
          <Icon aria-hidden size={22} weight="regular" />
        </span>
        <ArrowUpRightIcon
          aria-hidden
          size={20}
          className="text-ink-muted transition-transform duration-200 group-hover:translate-x-4"
        />
      </span>
      <span className="text-h3 text-espresso">{NAMES[platform]}</span>
      <span className="text-body text-ink-muted">{role}</span>
      {description && <span className="text-small text-ink-muted">{description}</span>}
      {handle && <span className="mt-auto text-small font-medium text-plum">{handle}</span>}
    </Link>
  )
}
