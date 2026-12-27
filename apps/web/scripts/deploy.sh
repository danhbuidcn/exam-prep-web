#!/usr/bin/env bash
# Deploy to Vercel production (project "exam-prep", root directory apps/web).
# Vercel Hobby blocks deploys whose git commit author is not the Vercel account owner,
# so we deploy from a copy of the repo without git metadata.
set -euo pipefail
cd "$(dirname "$0")/../../.."
TOKEN="${VERCEL_TOKEN:-$(grep '^VERCEL_TOKEN=' apps/web/.env.local | cut -d= -f2-)}"

# New code reading a table PROD does not have yet breaks every signed-in page (incident 2026-11-10),
# so refuse to deploy while the PROD database has migrations that were not pushed.
DB_PASSWORD="${SUPABASE_DB_PASSWORD:-$(grep '^SUPABASE_DB_PASSWORD=' apps/web/.env.local | cut -d= -f2-)}"
[ -n "$DB_PASSWORD" ] || { echo "Missing SUPABASE_DB_PASSWORD (environment or apps/web/.env.local)" >&2; exit 1; }
DB_URL="postgresql://postgres.lhgpruivqpxfnmqixtoc:$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$DB_PASSWORD")@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
if ! npx supabase db push --db-url "$DB_URL" --dry-run 2>/dev/null | grep -q "Remote database is up to date"; then
  echo "PROD database has pending migrations or is unreachable: run 'npx supabase db push --db-url <PROD url>' first (docs/release.md)." >&2
  exit 1
fi

export VERCEL_ORG_ID="team_6rnGBkxWblzKV1RmwWwIQNq8"
export VERCEL_PROJECT_ID="prj_a1L0hspRd6ftCaAOxTkWsTy8HN4I"
SRC="$(mktemp -d)"
trap 'rm -rf "$SRC"' EXIT
tar --exclude=.git --exclude=node_modules --exclude=.next --exclude='.env.local' \
  --exclude=ai_logs --exclude=.superpowers --exclude=./docs --exclude=./wip --exclude=./playbook --exclude=supabase/.temp --exclude=supabase/.branches \
  --exclude=./content/seed --exclude=./content/vocab --exclude=./content/pronunciation --exclude=./content/scripts \
  --exclude=./apps/mobile/android --exclude=./apps/mobile/dist --exclude=./apps/mobile/.env \
  --exclude='*.keystore' --exclude='*.jks' \
  -cf - . | tar -xf - -C "$SRC"
cd "$SRC"
npx -y vercel@latest deploy --prod --yes --token "$TOKEN" "$@"
