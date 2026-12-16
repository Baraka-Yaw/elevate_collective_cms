'use client'

import { useAuth } from '@payloadcms/ui'

/** Bottom of the admin sidebar: who is signed in. */
export function NavFooter() {
  const { user } = useAuth<{ email?: string }>()
  if (!user?.email) return null
  return (
    <div className="elevate-nav-footer" title={user.email}>
      {user.email}
    </div>
  )
}
