/** Where the end-to-end tests point: the dev server locally, the built app in CI. */
export const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000'
