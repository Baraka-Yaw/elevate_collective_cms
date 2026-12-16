/*
 * Lighthouse mobile check against the spec targets (s12 budgets, s15 checklist):
 * Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO 100,
 * LCP ≤ 2.5 s and CLS ≤ 0.1 on Home, Membership, an event and a story.
 *
 * Runs the current Lighthouse directly (Lighthouse CI bundles an older version
 * whose LCP model reads about twice as slow). Needs a running production build
 * with SITE_ENV=production, so the SEO score counts indexing:
 *
 *   SITE_ENV=production pnpm build && SITE_ENV=production pnpm start &
 *   pnpm lighthouse                       # or LH_BASE_URL=http://localhost:3100 pnpm lighthouse
 *
 * Each page runs 3 times and the median (by Performance) is judged. HTML reports
 * are saved in lighthouse-reports/.
 */
import { mkdir, writeFile } from 'node:fs/promises'

import * as chromeLauncher from 'chrome-launcher'
import lighthouse from 'lighthouse'

const BASE = process.env.LH_BASE_URL ?? 'http://localhost:3000'
const RUNS = Number(process.env.LH_RUNS ?? 3)
const PAGES = [
  '/',
  '/membership',
  '/events/sample-signature-evening-november-2026',
  '/stories/sample-a-conversation-that-led-somewhere',
]
const MIN_SCORES = { performance: 90, accessibility: 100, 'best-practices': 95, seo: 100 }
const MAX_LCP_MS = 2500
const MAX_CLS = 0.1

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] })
await mkdir('lighthouse-reports', { recursive: true })
const failures = []

try {
  for (const path of PAGES) {
    const runs = []
    for (let i = 0; i < RUNS; i++) {
      // Mobile profile with simulated slow 4G is Lighthouse's default
      const result = await lighthouse(`${BASE}${path}`, { port: chrome.port, output: 'html', logLevel: 'error' })
      runs.push(result)
    }
    runs.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score)
    const { lhr, report } = runs[Math.floor(runs.length / 2)]
    const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')
    await writeFile(`lighthouse-reports/${name}.html`, report)

    const scores = Object.fromEntries(
      Object.keys(MIN_SCORES).map((key) => [key, Math.round(lhr.categories[key].score * 100)]),
    )
    const lcp = lhr.audits['largest-contentful-paint'].numericValue
    const cls = lhr.audits['cumulative-layout-shift'].numericValue
    console.log(
      `${path.padEnd(52)} perf ${scores.performance} · a11y ${scores.accessibility} · bp ${scores['best-practices']} · seo ${scores.seo} · LCP ${(lcp / 1000).toFixed(1)} s · CLS ${cls.toFixed(2)}`,
    )

    for (const [key, min] of Object.entries(MIN_SCORES)) {
      if (scores[key] < min) {
        failures.push(`${path}: ${key} ${scores[key]} is below ${min}`)
        // Name the audits that cost points, so the fix is obvious
        for (const ref of lhr.categories[key].auditRefs) {
          const audit = lhr.audits[ref.id]
          if (ref.weight > 0 && audit.score !== null && audit.score < 1) failures.push(`    ${audit.id}: ${audit.title}`)
        }
      }
    }
    if (lcp > MAX_LCP_MS) failures.push(`${path}: LCP ${(lcp / 1000).toFixed(2)} s is over 2.5 s`)
    if (cls > MAX_CLS) failures.push(`${path}: CLS ${cls.toFixed(3)} is over 0.1`)
  }
} finally {
  chrome.kill()
}

if (failures.length) {
  console.error(`\nLighthouse targets missed (spec s15):\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('\nAll pages meet the Lighthouse targets (spec s15). Reports: lighthouse-reports/')
