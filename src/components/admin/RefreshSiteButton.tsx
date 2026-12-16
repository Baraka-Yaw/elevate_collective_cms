'use client'

import { useState } from 'react'

/** "Refresh the whole site": a safety net if a page ever looks out of date. */
export function RefreshSiteButton() {
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'failed'>('idle')

  const refresh = async () => {
    setState('working')
    try {
      const response = await fetch('/api/revalidate', { method: 'POST', credentials: 'include' })
      setState(response.ok ? 'done' : 'failed')
    } catch {
      setState('failed')
    }
  }

  return (
    <button type="button" onClick={refresh} disabled={state === 'working'} aria-live="polite">
      {state === 'working' ? 'Refreshing…' : state === 'done' ? 'Site refreshed ✓' : state === 'failed' ? 'Refresh failed, try again' : 'Refresh the whole site'}
    </button>
  )
}
