'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CheckCircleIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react/dist/ssr'

import { glassClassName } from '@/components/glass/Glass'
import { cn } from '@/lib/cn'

type ToastTone = 'success' | 'error'
type ToastMessage = { id: number; message: string; tone: ToastTone; leaving?: boolean }
type ShowToast = (message: string, tone?: ToastTone) => void

const ToastContext = createContext<ShowToast | null>(null)

const DISMISS_AFTER_MS = 8000
// Matches the toast-out animation in components.css
const LEAVE_MS = 300

/**
 * Success and error messages in a polite live region (spec s7), on thick glass.
 * Rise in and fade out with CSS animations, so no animation library loads with
 * every page (spec s12).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)))
    window.setTimeout(() => setToasts((all) => all.filter((toast) => toast.id !== id)), LEAVE_MS)
  }, [])

  const show = useCallback<ShowToast>(
    (message, tone = 'success') => {
      const id = nextId.current++
      setToasts((all) => [...all, { id, message, tone }])
      window.setTimeout(() => dismiss(id), DISMISS_AFTER_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => show, [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-16 bottom-16 z-50 flex flex-col items-center gap-12"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'error' ? WarningCircleIcon : CheckCircleIcon
          return (
            <div
              key={toast.id}
              data-tone={toast.tone}
              data-leaving={toast.leaving || undefined}
              className={cn(
                'toast',
                glassClassName({ variant: 'thick', floating: true }),
                'site-menu pointer-events-auto flex max-w-reading items-center gap-12 rounded-pill py-8 pr-8 pl-24 text-small',
              )}
            >
              <Icon aria-hidden size={20} weight="light" className="shrink-0" />
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss message"
                className="grid size-(--tap-min) shrink-0 place-items-center rounded-pill"
              >
                <XIcon aria-hidden size={18} weight="light" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ShowToast {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
