/* eslint-disable @next/next/no-head-element -- an email document, not a Next.js page */
import type { ReactNode } from 'react'

/*
 * Shared layout for transactional email (spec s11). Plain tables and inline
 * styles, which every mail client renders. Colours are the brand tokens; email
 * clients can't load Outfit, so the system sans stands in.
 */

const COLORS = {
  plum: '#4A0E3A',
  gold: '#D4A85C',
  paper: '#FBF7F2',
  espresso: '#2E1A20',
  beige: '#EADCC6',
}

const FONT = "Outfit, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"

export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: COLORS.paper, fontFamily: FONT }}>
        {/* Inbox preview line, hidden in the message itself */}
        <div style={{ display: 'none', maxHeight: 0, overflow: 'hidden' }}>{preview}</div>
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ backgroundColor: COLORS.paper }}>
          <tbody>
            <tr>
              <td align="center" style={{ padding: '32px 16px' }}>
                <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ maxWidth: 560 }}>
                  <tbody>
                    <tr>
                      <td style={{ backgroundColor: COLORS.plum, padding: '24px 32px', borderRadius: '24px 24px 0 0' }}>
                        <p style={{ margin: 0, color: COLORS.gold, fontSize: 12, letterSpacing: '0.28em', textTransform: 'uppercase' }}>
                          Elevate Collective
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          backgroundColor: '#FFFFFF',
                          padding: '32px',
                          borderRadius: '0 0 24px 24px',
                          color: COLORS.espresso,
                          fontSize: 16,
                          lineHeight: 1.65,
                        }}
                      >
                        {children}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '24px 32px', color: COLORS.espresso, fontSize: 13, textAlign: 'center' }}>
                        People. Possibilities. Elevated.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  )
}

export function Heading({ children }: { children: ReactNode }) {
  return <h1 style={{ margin: '0 0 16px', color: COLORS.plum, fontSize: 26, fontWeight: 400, lineHeight: 1.25 }}>{children}</h1>
}

export function Paragraph({ children }: { children: ReactNode }) {
  return <p style={{ margin: '0 0 16px' }}>{children}</p>
}

/** The gold primary button, as on the site */
export function EmailButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} style={{ margin: '24px 0' }}>
      <tbody>
        <tr>
          <td style={{ backgroundColor: COLORS.gold, borderRadius: 999 }}>
            <a
              href={href}
              style={{ display: 'inline-block', padding: '14px 28px', color: COLORS.espresso, fontSize: 15, fontWeight: 500, textDecoration: 'none' }}
            >
              {children}
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  )
}

/** Label / value rows for the team notification */
export function Details({ rows }: { rows: [string, string | null | undefined][] }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ margin: '16px 0', borderTop: `1px solid ${COLORS.beige}` }}>
      <tbody>
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <tr key={label}>
              <td style={{ padding: '8px 16px 8px 0', borderBottom: `1px solid ${COLORS.beige}`, fontSize: 14, verticalAlign: 'top', width: 160 }}>
                {label}
              </td>
              <td style={{ padding: '8px 0', borderBottom: `1px solid ${COLORS.beige}`, fontSize: 14 }}>{value}</td>
            </tr>
          ))}
      </tbody>
    </table>
  )
}
