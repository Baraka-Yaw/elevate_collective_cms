#!/usr/bin/env bash
# Nightly backup (spec s9): the database and uploaded photos, keeping 14 daily and
# 8 weekly copies. Copies to the S3/R2 bucket too when S3_BUCKET is set and the
# aws CLI is installed. Run from the project folder:
#
#   scripts/backup.sh                 # backups/ in this folder
#   BACKUP_DIR=/var/backups/elevate scripts/backup.sh
#
# Cron on the server (02:30 every night):
#   30 2 * * * cd /srv/elevate && scripts/backup.sh >> /var/log/elevate-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/env.sh

DATABASE_URL="$(env_value DATABASE_URL)"
[ -n "$DATABASE_URL" ] || { echo "DATABASE_URL is not set" >&2; exit 1; }
BACKUP_DIR="${BACKUP_DIR:-backups}"
KEEP_DAILY="${KEEP_DAILY:-14}"
KEEP_WEEKLY="${KEEP_WEEKLY:-8}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/daily" "$BACKUP_DIR/weekly"

# 1 · Database: custom format, restorable with pg_restore
DB_FILE="$BACKUP_DIR/daily/elevate-db-$STAMP.dump"
pg_dump --format=custom --no-owner --no-privileges --file="$DB_FILE" "$DATABASE_URL"

# 2 · Uploaded photos, while they live on this disk (before the S3/R2 adapter)
MEDIA_FILE=""
if [ -d media ] && [ -n "$(ls -A media 2>/dev/null)" ]; then
  MEDIA_FILE="$BACKUP_DIR/daily/elevate-media-$STAMP.tar.gz"
  tar -czf "$MEDIA_FILE" media
fi

# 3 · Sundays (or when the newest weekly copy is over 6 days old) also keep a weekly copy
newest_weekly="$(ls -t "$BACKUP_DIR"/weekly/elevate-db-*.dump 2>/dev/null | head -1 || true)"
if [ "$(date -u +%u)" = 7 ] || [ -z "$newest_weekly" ] || [ -n "$(find "$newest_weekly" -mtime +6 2>/dev/null)" ]; then
  cp "$DB_FILE" "$BACKUP_DIR/weekly/"
  [ -n "$MEDIA_FILE" ] && cp "$MEDIA_FILE" "$BACKUP_DIR/weekly/"
fi

# 4 · Keep only the newest copies
prune() { # folder, pattern, how many to keep
  ls -t "$1"/$2 2>/dev/null | tail -n +"$(($3 + 1))" | while read -r old; do rm -f "$old"; done
}
for kind in db media; do
  prune "$BACKUP_DIR/daily" "elevate-$kind-*" "$KEEP_DAILY"
  prune "$BACKUP_DIR/weekly" "elevate-$kind-*" "$KEEP_WEEKLY"
done

# 5 · Off the server: the object storage bucket (spec s9)
S3_BUCKET="$(env_value S3_BUCKET)"
if [ -n "$S3_BUCKET" ]; then
  if command -v aws >/dev/null; then
    export AWS_ACCESS_KEY_ID="$(env_value S3_ACCESS_KEY_ID)" AWS_SECRET_ACCESS_KEY="$(env_value S3_SECRET_ACCESS_KEY)"
    ENDPOINT="$(env_value S3_ENDPOINT)"
    aws s3 sync "$BACKUP_DIR" "s3://$S3_BUCKET/backups" --delete ${ENDPOINT:+--endpoint-url "$ENDPOINT"} --only-show-errors
    echo "Copied to s3://$S3_BUCKET/backups"
  else
    echo "S3_BUCKET is set but the aws CLI is not installed: backups stay on this server only" >&2
    exit 2
  fi
fi

echo "Backup done: $DB_FILE${MEDIA_FILE:+ and $MEDIA_FILE} ($(du -sh "$BACKUP_DIR" | cut -f1) kept in $BACKUP_DIR)"
