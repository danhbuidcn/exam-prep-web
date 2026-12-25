#!/usr/bin/env bash
# End-of-sprint release: test → deploy web → APK in the public download repo → publish version for the app.
# Usage: scripts/release.sh <version> <versionCode> [--dry-run]
#   e.g. scripts/release.sh 1.1.0 2
# Needs for the app_config step (production Supabase, "Cá nhân" project):
#   PROD_SUPABASE_URL, PROD_SUPABASE_SERVICE_ROLE_KEY
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:?version, e.g. 1.1.0}"
CODE="${2:?versionCode, integer, +1 each release}"
DRY="${3:-}"
APK="apps/mobile/dist/exam-prep-${VERSION}-${CODE}.apk"
TAG="v${VERSION}"
DL_REPO="danhbuidcn/exam-prep-download"   # public repo that holds only the APK
DL_ASSET="exam-prep.apk"                  # fixed name: /releases/latest/download/<name> needs it
LATEST_URL="https://github.com/${DL_REPO}/releases/latest/download/${DL_ASSET}"

run() { if [ "$DRY" = "--dry-run" ]; then echo "[dry-run] $*"; else "$@"; fi; }

[[ "$CODE" =~ ^[0-9]+$ ]] || { echo "versionCode must be an integer" >&2; exit 1; }
if [ "$DRY" != "--dry-run" ] && [ -n "$(git status --porcelain)" ]; then
  echo "Working tree not clean. Commit 'chore(release): ${TAG}' first." >&2; exit 1
fi

echo "1/4 test"
run npm test

echo "2/4 deploy web"
run bash apps/web/scripts/deploy.sh

echo "3/4 build APK + Release in the download repo"
if [ -d apps/mobile ]; then
  run npm run release -w apps/mobile -- "$VERSION" "$CODE"
  [ "$DRY" = "--dry-run" ] || [ -f "$APK" ] || { echo "APK not found: $APK" >&2; exit 1; }
  run git tag "$TAG"
  run git push origin "$TAG"
  # Fixed asset name inside the download repo; content is the same APK.
  STAGE="$(mktemp -d)"; trap 'rm -rf "$STAGE"' EXIT
  [ "$DRY" = "--dry-run" ] || cp "$APK" "$STAGE/$DL_ASSET"
  run gh release create "$TAG" "$STAGE/$DL_ASSET" --repo "$DL_REPO" --latest --title "$TAG" --notes "Release ${TAG} (build ${CODE})"
  # Check the public "latest" link serves the same file before app_config is written.
  if [ "$DRY" = "--dry-run" ]; then
    echo "[dry-run] curl -fsSL ${LATEST_URL} | sha256sum == sha256sum ${APK}"
  else
    WANT="$(sha256sum "$APK" | cut -d' ' -f1)"
    GOT="$(curl -fsSL "$LATEST_URL" | sha256sum | cut -d' ' -f1)"
    [ "$WANT" = "$GOT" ] || { echo "SHA-256 mismatch on ${LATEST_URL}" >&2; exit 1; }
  fi
else
  echo "WARN: apps/mobile does not exist yet → no APK, no GitHub Release, app_config unchanged."
  echo "4/4 skipped"
  exit 0
fi

echo "4/4 publish version (apps below this build must update)"
: "${PROD_SUPABASE_URL:?}" "${PROD_SUPABASE_SERVICE_ROLE_KEY:?}"
# Fixed path on our own server: it 302s to the latest APK of the download repo (see docs/release.md).
URL="${APP_BASE_URL:-https://exam-prep-one-phi.vercel.app}/api/v1/app-download"
BODY="{\"latest_version\":\"${VERSION}\",\"min_version_code\":${CODE},\"update_url\":\"${URL}\",\"updated_at\":\"$(date -u +%FT%TZ)\"}"
if [ "$DRY" = "--dry-run" ]; then
  echo "[dry-run] PATCH ${PROD_SUPABASE_URL}/rest/v1/app_config?id=eq.true  ${BODY}"
else
  curl -fsS -X PATCH "${PROD_SUPABASE_URL}/rest/v1/app_config?id=eq.true" \
    -H "apikey: ${PROD_SUPABASE_SERVICE_ROLE_KEY}" -H "Authorization: Bearer ${PROD_SUPABASE_SERVICE_ROLE_KEY}" \
    -H "Content-Type: application/json" -d "$BODY"
fi
echo "Done: ${TAG}"
