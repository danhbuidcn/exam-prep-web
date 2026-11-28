#!/usr/bin/env bash
# Build apps/web for Cloudflare Workers (OpenNext) and deploy the PREVIEW worker "exam-prep-web-preview".
# Does not touch DNS, Vercel or PROD hosting. Use --dry-run to build and print the gzip size only.
# Free plan limit: 3 MiB gzip per Worker (see docs/release.md, Cloudflare section).
set -euo pipefail
cd "$(dirname "$0")/.."
npx opennextjs-cloudflare build
if [ "${1:-}" = "--dry-run" ]; then
  npx wrangler deploy --dry-run | grep "Total Upload"
  exit 0
fi
# Public env baked at build time comes from apps/web/.env.local; server secrets go in with `wrangler secret put`.
npx wrangler deploy
