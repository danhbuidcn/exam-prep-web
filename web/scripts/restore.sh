#!/usr/bin/env bash
# Restore the local Supabase database from a backup archive. Destructive.
set -euo pipefail

# Target DB: RESTORE_DB_URL (host psql) / RESTORE_DB_NAME (container psql); defaults to the main DB.
RESTORE_DB_NAME="${RESTORE_DB_NAME:-postgres}"
DB_URL="${RESTORE_DB_URL:-postgresql://postgres:postgres@127.0.0.1:54422/$RESTORE_DB_NAME}"
DB_CONTAINER="${DB_CONTAINER:-supabase_db_web}"

if [ $# -lt 1 ]; then
  echo "Usage: restore.sh <backup-file.tar.gz>" >&2
  exit 1
fi
FILE="$1"
if [ ! -f "$FILE" ]; then
  echo "File not found: $FILE" >&2
  exit 1
fi

read -r -p "This will overwrite the current database with $FILE. Type 'yes' to continue: " ANSWER
if [ "$ANSWER" != "yes" ]; then
  echo "Aborted."
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
tar xzf "$FILE" -C "$WORK"
if [ ! -s "$WORK/db.sql" ]; then
  echo "Archive has no db.sql: $FILE" >&2
  exit 1
fi

if command -v psql >/dev/null 2>&1; then
  psql_run() { psql "$DB_URL" "$@"; }
else
  psql_run() { docker exec -i "$DB_CONTAINER" psql -U postgres -d "$RESTORE_DB_NAME" "$@"; }
fi

# Only touch auth when the target has it (a scratch DB does not).
HAS_AUTH="$(psql_run -tA -c "select to_regclass('auth.users') is not null" </dev/null | tr -d '[:space:]' || true)"

# One transaction: any error rolls back, including the DROP, so the DB is never left without public.
build() {
  cat <<'SQL'
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
-- Supabase defaults for public.
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, anon, authenticated, service_role;
SQL
  if [ "$HAS_AUTH" = "t" ] && [ -s "$WORK/auth.sql" ]; then
    echo "TRUNCATE auth.users, auth.identities CASCADE;"
    cat "$WORK/auth.sql"
  elif [ ! -s "$WORK/auth.sql" ]; then
    echo "Warning: archive has no auth.sql; user accounts are not restored." >&2
  fi
  # Drop what we already did above (CREATE SCHEMA) and what the postgres role may not do
  # (default privileges for supabase_admin); the grants above replace the former.
  grep -vE '^(CREATE SCHEMA public;|ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin .*)$' "$WORK/db.sql"
}
build | psql_run --single-transaction -v ON_ERROR_STOP=1 -q

if [ -d "$WORK/storage" ]; then
  if [ "$RESTORE_DB_NAME" = "postgres" ] && [ -z "${RESTORE_DB_URL:-}" ]; then
    STORAGE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/supabase/.storage"
    rm -rf "$STORAGE_DIR"
    cp -a "$WORK/storage" "$STORAGE_DIR"
  else
    echo "Warning: storage/ in archive not restored (non-default target DB)." >&2
  fi
fi
echo "Restored from $FILE"
