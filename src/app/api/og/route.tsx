import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

/*
 * Branded share image, 1200 × 630 (spec s12): plum background, gold monogram,
 * and the title in Outfit Light on a glass-style panel. Used for any page, event
 * or story without its own share image.  GET /api/og?title=…&eyebrow=…
 */

const fonts = Promise.all([
  readFile(join(process.cwd(), 'src/assets/fonts/outfit-latin-300-normal.woff')),
  readFile(join(process.cwd(), 'src/assets/fonts/outfit-latin-400-normal.woff')),
])

const clip = (value: string | null, max: number) => (value ?? '').trim().slice(0, max)

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = clip(searchParams.get('title'), 110) || 'People. Possibilities. Elevated.'
  const eyebrow = clip(searchParams.get('eyebrow'), 40) || 'Elevate Collective'
  const [light, regular] = await fonts

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          backgroundColor: '#4A0E3A',
          backgroundImage:
            'radial-gradient(circle at 0% 0%, #6F1F4B 0%, transparent 55%), radial-gradient(circle at 100% 100%, rgba(169,106,138,0.55) 0%, transparent 50%), radial-gradient(circle at 85% 15%, rgba(212,168,92,0.18) 0%, transparent 35%)',
          fontFamily: 'Outfit',
          color: '#FBF7F2',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="56" height="56" viewBox="0 0 40 40" fill="none" stroke="#D4A85C" strokeWidth="1.25" strokeLinecap="round">
            <circle cx="20" cy="20" r="19.2" />
            <path d="M15 12.5h10M15 20h7.5M15 27.5h10M15 12.5v15" />
          </svg>
          <span style={{ fontSize: 26, fontWeight: 400, letterSpacing: 1 }}>Elevate Collective</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            padding: '44px 48px',
            borderRadius: 28,
            border: '1px solid rgba(255,255,255,0.22)',
            backgroundColor: 'rgba(255,255,255,0.10)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 400, letterSpacing: 6, textTransform: 'uppercase', color: '#D4A85C' }}>
            {eyebrow}
          </span>
          <span style={{ fontSize: title.length > 60 ? 56 : 72, fontWeight: 300, lineHeight: 1.05, letterSpacing: -2 }}>{title}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Outfit', data: light, weight: 300, style: 'normal' },
        { name: 'Outfit', data: regular, weight: 400, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' },
    },
  )
}
