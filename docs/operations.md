# Operations: CI, backups and restores

How the Elevate Collective site is checked before it ships and how its data is kept safe (spec sections 9 and 15). There is no Docker yet. The SSH deploy step is added once the server is chosen.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on every push to `main`. It has two jobs.

### 1. Lint, types, tests and build

The job runs on a fresh Postgres 17 service database.

| Step | Fails when |
|---|---|
| `pnpm install --frozen-lockfile` | `pnpm-lock.yaml` is out of date |
| `pnpm audit --prod --audit-level high` | a production dependency has a high or critical advisory |
| `pnpm lint`, `pnpm typecheck` | ESLint errors or TypeScript errors |
| Migration check | a collection or global changed without `pnpm payload migrate:create <name>` |
| `pnpm payload migrate` and `pnpm seed` | migrations don't build the schema from empty, or the seed fails |
| `pnpm test` | any Vitest unit or integration test fails |
| `pnpm build` | the production build fails |
| `pnpm test:e2e` | any Playwright test fails against the production build (2 retries) |

The Playwright report is kept for 7 days when tests fail.

### 2. Lighthouse (mobile)

This job builds with `SITE_ENV=production`, so the SEO score includes indexing. It then runs `pnpm lighthouse` on Home, Membership, an event and a story. Each page runs 3 times and the median is judged against the spec section 15 targets:

| Measure | Target |
|---|---|
| Performance | ≥ 90 |
| Accessibility | 100 |
| Best Practices | ≥ 95 |
| SEO | 100 |
| LCP | ≤ 2.5 s |
| CLS | ≤ 0.1 |

The HTML reports are kept for 14 days.

`scripts/lighthouse-check.mjs` uses the current Lighthouse directly. Lighthouse CI (`@lhci/cli`) bundles an older Lighthouse that reads LCP about twice as slow on the same server.

### Secrets

CI needs no secrets. It uses throwaway database values, Cloudflare's always-pass Turnstile test keys, and example email addresses. Email isn't really sent because there is no `RESEND_API_KEY`. Real keys live only on the server (spec section 9).

### Setting it up on GitHub (tech lead)

1. Push the repository and open a pull request. The workflow starts by itself.
2. Protect `main`: in Settings, then Branches, add a rule that requires a pull request, the tech lead's review, and the **Lint, types, tests and build** and **Lighthouse (mobile)** checks to pass.
3. Dependabot (`.github/dependabot.yml`) opens weekly update pull requests for packages. Payload, Next/React and dev tools are grouped. It also opens monthly pull requests for GitHub Actions.

### Running the same checks locally

```bash
pnpm lint && pnpm typecheck && pnpm test   # with the dev server running for e2e:
pnpm test:e2e
SITE_ENV=production pnpm build && SITE_ENV=production pnpm start   # then, in another terminal:
pnpm lighthouse
```

## Backups

`scripts/backup.sh` (`pnpm backup`) saves two things each time it runs.

- **The database:** `pg_dump` in custom format, as `backups/daily/elevate-db-<time>.dump`.
- **Uploaded photos:** the `media/` folder as `elevate-media-<time>.tar.gz`. This matters while photos are stored on the server's disk. Once the S3/R2 storage adapter is added, turn on bucket versioning instead (spec section 9).

On Sundays, or whenever the newest weekly copy is more than 6 days old, both files are also copied to `backups/weekly/`. The script keeps the newest **14 daily** and **8 weekly** copies (spec section 9).

### Copies off the server

When `S3_BUCKET` is set, the script mirrors the whole `backups/` folder to `s3://$S3_BUCKET/backups` with the `aws` CLI. It uses `S3_ENDPOINT`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY`, which works for Cloudflare R2. If the CLI is missing, the script exits with code 2 so the failure is noticed.

Use a bucket key that can write only to that bucket.

### Nightly schedule on the server

```cron
30 2 * * * cd /srv/elevate && scripts/backup.sh >> /var/log/elevate-backup.log 2>&1
```

The server needs `pg_dump` from Postgres 17 (it must match or exceed the server version) and the `aws` CLI.

## Testing a restore (monthly)

`scripts/restore-check.sh` (`pnpm restore-check`) restores the newest backup into a temporary database on the same Postgres server. It checks that the Home page, users and migrations are there, prints the counts of photos, events, stories and applications, and then deletes the temporary database. **It never touches the live database.**

```bash
pnpm restore-check                                           # newest backup
scripts/restore-check.sh backups/weekly/elevate-db-<time>.dump   # a specific one
```

Run it on the first Monday of each month and note the result. Spec section 15 requires that one restore has been tested before launch.

### A real restore after data loss

Do this only with the tech lead, and stop the app first.

```bash
scripts/backup.sh                                                  # keep what is there now, just in case
dropdb elevate && createdb elevate
pg_restore --no-owner --no-privileges --dbname="$DATABASE_URL" backups/daily/elevate-db-<time>.dump
tar -xzf backups/daily/elevate-media-<time>.tar.gz                 # photos, if they were lost too
pnpm payload migrate                                               # in case the backup predates a migration
```

Then start the app and use **Refresh the whole site** on the dashboard.

## Still to do when the server is chosen

- Add the deploy job: SSH to the server, then `git pull`, `pnpm install --frozen-lockfile`, `pnpm payload migrate`, `pnpm build`, and restart.
- Install the backup cron job and the `aws` CLI on the server, and run the first restore check there.
- Set up Sentry (`SENTRY_DSN`), automatic security updates, and a firewall that allows only ports 80, 443 and SSH by key (spec section 9).
