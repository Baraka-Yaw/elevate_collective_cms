/*
 * Elevate branding for the CMS (login screen logo and the nav icon).
 * [PLACEHOLDER] mark until the brand SVGs arrive, like the site's Logo component.
 */

function Mark({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="#D4A85C" strokeWidth="1.25" strokeLinecap="round">
      <circle cx="20" cy="20" r="19.2" />
      <path d="M15 12.5h10M15 20h7.5M15 27.5h10M15 12.5v15" />
    </svg>
  )
}

/** Login and create-first-user screens */
export function AdminLogo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <Mark size={40} />
      <span style={{ fontSize: 20, letterSpacing: '0.02em', color: 'var(--theme-text)' }}>Elevate Collective</span>
    </span>
  )
}

/** The small mark in the admin navigation */
export function AdminIcon() {
  return <Mark size={20} />
}
