#!/usr/bin/env bash
# Back up the local Supabase database (and storage, if present) to BACKUP_DIR.
set -euo pipefail

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_URL="postgresql://postgres:postgres@127.0.0.1:54422/postgres"
DB_CONTAINER="${DB_CONTAINER:-supabase_db_web}"
KEEP=14

# BACKUP_DIR: environment first, then web/.env.local, then the default.
if [ -z "${BACKUP_DIR:-}" ] && [ -f "$WEB_DIR/.env.local" ]; then
  BACKUP_DIR="$(grep -E '^BACKUP_DIR=' "$WEB_DIR/.env.local" | tail -n1 | cut -d= -f2- | tr -d '"'"'"'\r' || true)"
fi
BACKUP_DIR="${BACKUP_DIR:-~/exam-prep-backups}"
# dotenv does not expand '~', so do it here.
case "$BACKUP_DIR" in
  "~") BACKUP_DIR="$HOME" ;;
  "~/"*) BACKUP_DIR="$HOME/${BACKUP_DIR#"~/"}" ;;
esac

mkdir -p "$BACKUP_DIR"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Run pg_dump on the host, falling back to the DB container (e.g. host/server version mismatch).
dump() {
  local out="$1"; shift
  if command -v pg_dump >/dev/null 2>&1 && pg_dump "$DB_URL" "$@" > "$out" 2>/dev/null; then
    return 0
  fi
  docker exec "$DB_CONTAINER" pg_dump -U postgres "$@" postgres > "$out"
}

# App data: the public schema only. Supabase owns auth/storage and recreates them itself.
dump "$WORK/db.sql" -n public
# Accounts live in auth; keep just the user rows so restored public data still has its owners.
dump "$WORK/auth.sql" --data-only -t auth.users -t auth.identities

ENTRIES=(db.sql auth.sql)
if [ -d "$WEB_DIR/supabase/.storage" ]; then
  cp -a "$WEB_DIR/supabase/.storage" "$WORK/storage"
  ENTRIES+=(storage)
fi

NAME="backup-$(date +%Y%m%d-%H%M).tar.gz"
tar czf "$BACKUP_DIR/$NAME" -C "$WORK" "${ENTRIES[@]}"

# Keep the newest $KEEP archives (names sort chronologically).
ls -1 "$BACKUP_DIR"/backup-*.tar.gz | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  rm -f -- "$old"
done

date -Iseconds > "$BACKUP_DIR/latest.txt"
echo "Backup written: $BACKUP_DIR/$NAME"
