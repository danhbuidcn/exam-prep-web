#!/usr/bin/env bash
# Builds a signed release APK: apps/mobile/dist/exam-prep-<version>-<versionCode>.apk
# Usage: npm run release -w apps/mobile -- <version> <versionCode>      (scripts/release.sh at the repo root calls it)
# Signing: ANDROID_KEYSTORE_BASE64 + ANDROID_KEYSTORE_PASSWORD + ANDROID_KEY_ALIAS; without them the APK is signed
# with a debug key (installs fine, but updates only work over builds signed with the same key).
# The app reads EXPO_PUBLIC_API_URL / _SUPABASE_URL / _SUPABASE_ANON_KEY / _GOOGLE_WEB_CLIENT_ID (all required) from apps/mobile/.env at build time.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:?version, e.g. 1.1.0}"
CODE="${2:?versionCode, integer}"
[[ "$CODE" =~ ^[0-9]+$ ]] || { echo "versionCode must be an integer" >&2; exit 1; }

# The version lives in app.config.ts (committed before the release, see docs/release.md); fail if it differs.
grep -q "version: '${VERSION}'" app.config.ts && grep -q "versionCode: ${CODE}," app.config.ts \
  || { echo "app.config.ts must say version '${VERSION}' and versionCode ${CODE}. Edit, commit, run again." >&2; exit 1; }

if [ -z "${JAVA_HOME:-}" ]; then
  for d in "$HOME/development/jdk-17" "$HOME/.local/opt/jdk-21.0.11+10"; do [ -x "$d/bin/java" ] && { JAVA_HOME="$d"; break; }; done
fi
export JAVA_HOME="${JAVA_HOME:-}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$JAVA_HOME/bin:$PATH"
command -v java >/dev/null || { echo "JDK 17 not found: set JAVA_HOME" >&2; exit 1; }
[ -d "$ANDROID_HOME" ] || { echo "Android SDK not found: set ANDROID_HOME" >&2; exit 1; }
[ -f .env ] || echo "WARN: apps/mobile/.env missing → the APK has no API / Supabase address." >&2
# Required at build time (inlined into the bundle). A missing one once shipped APKs whose Google sign-in could not work.
for v in EXPO_PUBLIC_API_URL EXPO_PUBLIC_SUPABASE_URL EXPO_PUBLIC_SUPABASE_ANON_KEY EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID; do
  val="${!v:-$(grep -m1 "^${v}=" .env 2>/dev/null | cut -d= -f2- || true)}"
  [ -n "$val" ] || { echo "$v is empty: set it in apps/mobile/.env (see .env.example). Stopping." >&2; exit 1; }
done
GOOGLE_CLIENT_ID="${EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID:-$(grep -m1 '^EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=' .env | cut -d= -f2- || true)}"

BUILD_TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
OUT="dist/exam-prep-${VERSION}-${CODE}.apk"
mkdir -p dist

# android/ is generated from app.config.ts and is not committed.
npx expo prebuild --platform android --no-install --clean
(cd android && ./gradlew --no-daemon assembleRelease)

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
if [ -n "${ANDROID_KEYSTORE_BASE64:-}" ]; then
  : "${ANDROID_KEYSTORE_PASSWORD:?}" "${ANDROID_KEY_ALIAS:?}"
  echo "$ANDROID_KEYSTORE_BASE64" | base64 -d > "$TMP/release.jks"
  KS="$TMP/release.jks"; PASS="$ANDROID_KEYSTORE_PASSWORD"; ALIAS="$ANDROID_KEY_ALIAS"
else
  echo "WARN: no release keystore → signing with a debug key." >&2
  KS="$HOME/.android/debug.keystore"; PASS=android; ALIAS=androiddebugkey
  [ -f "$KS" ] || { mkdir -p "$HOME/.android"; keytool -genkeypair -keystore "$KS" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"; }
fi

# Expo's template already signs the release build with a debug key; we always sign again with ours.
BUILT="$(ls android/app/build/outputs/apk/release/app-release*.apk | head -1)"
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILT" "$TMP/aligned.apk"
"$BUILD_TOOLS/apksigner" sign --ks "$KS" --ks-pass "pass:$PASS" --ks-key-alias "$ALIAS" --out "$OUT" "$TMP/aligned.apk"
# The APK bundle must contain the Google client ID (the JS bundle is Hermes bytecode, strings stay readable).
# (grep -c reads the whole stream: with -q, grep exits early, unzip gets SIGPIPE and pipefail fails the check)
[ "$(unzip -p "$OUT" 'assets/index.android.bundle' | grep -acF "$GOOGLE_CLIENT_ID")" -gt 0 ] \
  || { echo "Google client ID not found in the APK bundle: do not ship $OUT." >&2; rm -f "$OUT"; exit 1; }
# Google sign-in only works when this SHA-1 is registered on the Android OAuth client (exam-prep-android).
"$BUILD_TOOLS/apksigner" verify --print-certs "$OUT" | grep "certificate SHA-1"
echo "APK: apps/mobile/$OUT"
