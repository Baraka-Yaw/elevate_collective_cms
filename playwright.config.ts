import { defineConfig, devices } from '@playwright/test'

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import 'dotenv/config'

import { BASE } from './tests/helpers/base'

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Remove the activity log entries the tests cause */
  globalTeardown: './tests/helpers/teardown.ts',
  /* Never let a stuck run use up the whole CI job */
  globalTimeout: process.env.CI ? 20 * 60_000 : undefined,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  /* Locally the dev server compiles pages on demand; more than 3 browsers at once makes it time out */
  workers: process.env.CI ? 1 : 3,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: BASE,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
  // Locally: the dev server on :3000. In CI: the production build (pnpm build first)
  webServer: {
    // next directly, not through pnpm: pnpm's wrapper leaves the server running after the tests, so Playwright never exits
    command: process.env.CI ? `node_modules/.bin/next start -p ${new URL(BASE).port || 3000}` : 'pnpm dev',
    reuseExistingServer: !process.env.CI,
    url: BASE,
    timeout: 180_000,
  },
})
