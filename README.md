# Elevate Collective website

People. Possibilities. Elevated.

Next.js 16 (App Router) with Payload CMS 3 in the same app, PostgreSQL, Tailwind CSS 4 and Motion.
The project documentation (58-page spec, 6 Dec 2026) is the source of truth.

## Setup

```sh
nvm use                 # Node 26 LTS, from .nvmrc
npm i -g pnpm@12.6.0    # Node 25+ no longer ships corepack
pnpm install
cp .env.example .env    # set DATABASE_URL and PAYLOAD_SECRET
createdb elevate        # local PostgreSQL
pnpm seed               # page copy, navigation, settings, [SAMPLE] events and stories
pnpm dev                # http://localhost:3000, CMS at /admin (the first account becomes Admin)
```

## Commands

| Task | Command |
| --- | --- |
| Development server | `pnpm dev` |
| Production build / start | `pnpm build` / `pnpm start` |
| Lint and type-check | `pnpm lint`, `pnpm typecheck` |
| Unit tests (Vitest) | `pnpm test` |
| End-to-end tests (Playwright) | `pnpm test:e2e` |
| Seed local content | `pnpm seed` |
| Apply database migrations (staging, production) | `pnpm payload migrate` |
| New migration after a schema change | `pnpm payload migrate:create <name>` |
| Payload CLI | `pnpm payload …` |

## Where things live

- `src/styles/tokens.css`: every colour, type size, spacing step, radius and glass value (spec s4).
  Tailwind's default theme is not loaded, so only these tokens exist as utilities.
  Spacing classes are named in pixels: `p-24` is 24 px.
- `src/styles/globals.css`: base styles, liquid glass material and fallbacks, ambient field, grain.
- `src/components/`: section 7 components (`glass/`, `layout/`, `ui/`, `forms/`, `brand/`).
- `src/collections/`, `src/globals/`: the CMS schema (spec s10). `src/access/roles.ts`: Admin, Editor, Reviewer.
- `src/lib/site-content.ts`: header, menu and footer data, read from the CMS and cached; publishing refreshes it.
- `src/seed/`: seed copy. Approved brand wording is verbatim; missing copy is marked `[PLACEHOLDER]`.
- `src/app/(site)/`: public pages. `src/app/(payload)/`: Payload admin and API.
- Brand one-pager image: `docs/brand-one-pager.jpg` (approved wording and colours; the site follows it verbatim).
