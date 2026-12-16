'use client'

import { useAuth } from '@payloadcms/ui'

const ROLES: Record<string, string> = { admin: 'Admin', editor: 'Editor', reviewer: 'Reviewer' }

/** Top of the admin sidebar: the site's name and the signed-in person's role. */
export function NavHeader() {
  const { user } = useAuth<{ role?: string }>()
  return (
    <div className="elevate-nav-header">
      <p className="elevate-nav-header__name">Elevate Collective</p>
      {user?.role && <p className="elevate-nav-header__role">{ROLES[user.role] ?? user.role}</p>}
    </div>
  )
}
