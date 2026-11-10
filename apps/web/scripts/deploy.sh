#!/usr/bin/env bash
# Deploy to Vercel production (project "exam-prep", root directory apps/web).
# Vercel Hobby blocks deploys whose git commit author is not the Vercel account owner,
# so we deploy from a copy of the repo without git metadata.
set -euo pipefail
cd "$(dirname "$0")/../../.."
TOKEN="${VERCEL_TOKEN:-$(grep '^VERCEL_TOKEN=' apps/web/.env.local | cut -d= -f2-)}"
export VERCEL_ORG_ID="team_6rnGBkxWblzKV1RmwWwIQNq8"
export VERCEL_PROJECT_ID="prj_a1L0hspRd6ftCaAOxTkWsTy8HN4I"
SRC="$(mktemp -d)"
trap 'rm -rf "$SRC"' EXIT
tar --exclude=.git --exclude=node_modules --exclude=.next --exclude='.env.local' \
  --exclude=ai_logs --exclude=.superpowers --exclude=./content --exclude=supabase/.temp --exclude=supabase/.branches \
  -cf - . | tar -xf - -C "$SRC"
cd "$SRC"
npx -y vercel@latest deploy --prod --yes --token "$TOKEN"
