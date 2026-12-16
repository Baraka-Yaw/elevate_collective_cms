import { LinkedinLogoIcon } from '@phosphor-icons/react/dist/ssr'

import { Glass } from '@/components/glass/Glass'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import type { MediaValue } from '@/lib/media'

type TeamCardProps = {
  photo: MediaValue
  name: string
  role?: string | null
  bio?: string | null
  linkedin?: string | null
}

/** Founder or team member: 4:5 portrait, name, role and a one-line bio (spec s6.2, s7). */
export function TeamCard({ photo, name, role, bio, linkedin }: TeamCardProps) {
  return (
    <Glass as="article" variant="light" className="flex h-full flex-col overflow-hidden rounded-card">
      <ResponsiveImage image={photo} sizes="portrait" ratio="4/5" alt="" />
      <div className="flex flex-1 flex-col gap-8 p-24">
        <h3 className="text-h3 text-espresso">{name}</h3>
        {role && <p className="text-small">{role}</p>}
        {bio && <p className="text-body">{bio}</p>}
        {linkedin && (
          <a
            href={linkedin}
            aria-label={`${name} on LinkedIn`}
            className="-ml-12 mt-auto inline-flex size-(--tap-min) items-center justify-center rounded-pill text-plum hover:text-mulberry"
          >
            <LinkedinLogoIcon aria-hidden size={22} weight="light" />
          </a>
        )}
      </div>
    </Glass>
  )
}
