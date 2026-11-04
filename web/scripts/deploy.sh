#!/usr/bin/env bash
# Deploy web/ to Vercel production.
# Vercel Hobby blocks deploys whose git commit author is not the Vercel account owner,
# so we deploy from a copy without git metadata.
set -euo pipefail
cd "$(dirname "$0")/.."
TOKEN="${VERCEL_TOKEN:-$(grep '^VERCEL_TOKEN=' .env.local | cut -d= -f2-)}"
SRC="$(mktemp -d)"
trap 'rm -rf "$SRC"' EXIT
tar --exclude=./node_modules --exclude=./.next --exclude='./.env*' --exclude=./supabase/.temp -cf - . | tar -xf - -C "$SRC"
cd "$SRC"
npx -y vercel@latest deploy --prod --yes --token "$TOKEN"
