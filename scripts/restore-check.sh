#!/usr/bin/env bash
# Monthly restore test (spec s9, s15): restores a backup into a temporary database,
# checks the content is there, then deletes the temporary database. The live
# database is never touched.
#
#   scripts/restore-check.sh                         # newest backup in backups/
#   scripts/restore-check.sh backups/weekly/elevate-db-20261206-023000.dump
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/env.sh

DATABASE_URL="$(env_value DATABASE_URL)"
[ -n "$DATABASE_URL" ] || { echo "DATABASE_URL is not set" >&2; exit 1; }
BACKUP_DIR="${BACKUP_DIR:-backups}"
DUMP="${1:-$(ls -t "$BACKUP_DIR"/daily/elevate-db-*.dump "$BACKUP_DIR"/weekly/elevate-db-*.dump 2>/dev/null | head -1 || true)}"
[ -f "$DUMP" ] || { echo "No backup found. Run scripts/backup.sh first." >&2; exit 1; }

# Same server as the live database, a new throwaway database name
CHECK_DB="elevate_restore_check_$(date -u +%Y%m%d%H%M%S)"
SERVER_URL="${DATABASE_URL%/*}"
LIVE_DB="${DATABASE_URL##*/}"; LIVE_DB="${LIVE_DB%%\?*}"
[ "$CHECK_DB" != "$LIVE_DB" ] || { echo "Refusing to restore over the live database" >&2; exit 1; }
CHECK_URL="$SERVER_URL/$CHECK_DB"

cleanup() { dropdb --if-exists --maintenance-db="$SERVER_URL/postgres" "$CHECK_DB" >/dev/null 2>&1 || true; }
trap cleanup EXIT

createdb --maintenance-db="$SERVER_URL/postgres" "$CHECK_DB"
pg_restore --no-owner --no-privileges --exit-on-error --dbname="$CHECK_URL" "$DUMP"

count() { psql "$CHECK_URL" -Atc "select count(*) from $1"; }
home=$(count home_page); migrations=$(count payload_migrations); users=$(count users)
media=$(count media); events=$(count events); stories=$(count stories); applications=$(count applications)

echo "Restored $DUMP into a temporary database:"
echo "  home page $home · media $media · events $events · stories $stories · applications $applications · users $users · migrations $migrations"
if [ "$home" -lt 1 ] || [ "$migrations" -lt 1 ] || [ "$users" -lt 1 ]; then
  echo "RESTORE CHECK FAILED: the backup is missing core content" >&2
  exit 1
fi
echo "Restore check passed. (The temporary database is deleted now.)"
