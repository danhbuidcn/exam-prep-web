#!/usr/bin/env bash
# Copy the current Claude session log into ai_logs/raw/<account>/ (secrets masked), then rebuild the Markdown report.
# Called by the Stop / SessionEnd hooks (JSON on stdin) or by hand: ai-log-export.sh <file.jsonl>
# Never breaks the Claude session: every failure exits 0.

repo="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
[ -d "$repo/scripts" ] || exit 0

if [ -n "$1" ]; then
  src="$1"
else
  input="$(cat)"
  if command -v jq >/dev/null 2>&1; then
    src="$(printf '%s' "$input" | jq -r '.transcript_path // empty' 2>/dev/null)"
  else
    src="$(printf '%s' "$input" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("transcript_path",""))' 2>/dev/null)"
  fi
fi
[ -f "$src" ] || exit 0

# Account = config dir name in the log path: ~/.claude-personal/projects/... -> personal
account="$(printf '%s' "$src" | sed -nE 's#.*/\.claude-?([^/]*)/projects/.*#\1#p')"
[ -n "$account" ] || account="default"
dest="$repo/ai_logs/raw/$account"
mkdir -p "$dest" || exit 0

# Mask secrets. Replacement values never contain " or \ so the JSON stays valid.
sed -E \
  -e 's/sk-ant-[A-Za-z0-9_-]{10,}/sk-ant-***/g' \
  -e 's/glpat-[A-Za-z0-9_-]{10,}/glpat-***/g' \
  -e 's/gh[pousr]_[A-Za-z0-9]{20,}/gh_***/g' \
  -e 's/AKIA[A-Z0-9]{16}/AKIA***/g' \
  -e 's/((PASSWORD|PASSWD|SECRET|API_KEY|APIKEY|ACCESS_TOKEN|AUTH_TOKEN|password|passwd|secret|api_key|apikey|access_token|auth_token)[ ]*[=:][ ]*)[A-Za-z0-9_.+\/-]{6,}/\1***/g' \
  "$src" > "$dest/$(basename "$src").tmp" \
  && mv "$dest/$(basename "$src").tmp" "$dest/$(basename "$src")"

python3 "$repo/scripts/ai-log-report.py" >/dev/null 2>&1
exit 0
