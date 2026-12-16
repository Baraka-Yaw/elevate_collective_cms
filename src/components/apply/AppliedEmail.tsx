'use client'

import { useSyncExternalStore } from 'react'

import { LAST_EMAIL_KEY } from '@/lib/apply-storage'

const noop = () => () => {}

function readEmail() {
  try {
    return sessionStorage.getItem(LAST_EMAIL_KEY)
  } catch {
    return null
  }
}

/**
 * The address the applicant gave, kept in this tab's session only. It never goes
 * in the URL, so personal data stays out of logs and analytics.
 */
export function AppliedEmail() {
  const email = useSyncExternalStore(noop, readEmail, () => null)
  return email ? <strong className="font-medium text-plum">{email}</strong> : <>the email address you gave us</>
}
