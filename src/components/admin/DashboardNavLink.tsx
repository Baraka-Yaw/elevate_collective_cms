'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const DASHBOARD = '/admin'

/** "Dashboard" at the top of the admin navigation, styled like Payload's own links. */
export function DashboardNavLink() {
  const pathname = usePathname()
  const active = pathname === DASHBOARD || pathname === `${DASHBOARD}/`
  const label = (
    <>
      {active && <div className="nav__link-indicator" />}
      <span className="nav__link-label">Dashboard</span>
    </>
  )
  return (
    <div className="elevate-nav-dashboard">
      {active ? (
        <div className="nav__link" id="nav-dashboard" aria-current="page">
          {label}
        </div>
      ) : (
        <Link className="nav__link" id="nav-dashboard" href={DASHBOARD} prefetch={false}>
          {label}
        </Link>
      )}
    </div>
  )
}
