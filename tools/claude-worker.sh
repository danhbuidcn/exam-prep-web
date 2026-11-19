#!/usr/bin/env bash
# Usage: tools/claude-worker.sh <acc1|acc2|acc3|miichi|personal> <name> <prompt-file> [workdir] [model] [effort] [wip-file]
# wip-file (relative to workdir): registers the worker on the AI_coordinator panel (localhost:4401) when available.
# Runs a headless Claude Code session on another account (spreads usage limits).
# Output: .superpowers/workers/<name>.json (final result) and <name>.log (stderr).
set -euo pipefail
acc="$1"; name="$2"; prompt_file="$(realpath "$3")"
root="$(cd "$(dirname "$0")/.." && pwd)"
workdir="${4:-$root}"; model="${5:-sonnet}"; effort="${6:-medium}"; wip="${7:-}"
case "$acc" in
  acc1) cfg="$HOME/.claude" ;;
  acc2) cfg="$HOME/.claude-acc2" ;;
  acc3) cfg="$HOME/.claude-acc3" ;;
  miichi) cfg="$HOME/.claude-miichi" ;;
  personal) cfg="$HOME/.claude-personal" ;;
  *) echo "unknown account $acc"; exit 1 ;;
esac
pct=$(python3 -I -c "
import json,urllib.request,os
t=json.load(open(os.path.expanduser('$cfg/.credentials.json')))['claudeAiOauth']['accessToken']
r=urllib.request.Request('https://api.anthropic.com/api/oauth/usage',headers={'Authorization':'Bearer '+t,'anthropic-beta':'oauth-2025-04-20'})
print(int(json.load(urllib.request.urlopen(r,timeout=10))['five_hour']['utilization']))" 2>/dev/null || echo 0)
if [ "$pct" -ge 95 ]; then echo "$acc is at $pct% of its 5-hour limit; pick another account"; exit 2; fi
out="$root/.superpowers/workers"; mkdir -p "$out"
printf "%s\tstart\t%s\t%s\t%s\t%s\t%s\n" "$(date -Iseconds)" "$acc" "$name" "$workdir" "$model" "$effort" >> "$out/registry.tsv"
# Resource gate shared with AI_coordinator: wait until the machine has room (RAM/load/swap/worker cap).
# No AI_coordinator on this machine -> run at once, as before.
health="${COORD_ROOT:-$HOME/Documents/projects/AI_coordinator}/bin/health"
if [ -x "$health" ]; then
  printf '{"waiting": "cho may du tai nguyen (bin/health --wait)"}\n' >"$out/$name.json"
  "$health" --wait >"$out/$name.gate.log" 2>&1 || true
  rm -f "$out/$name.json"
fi
cd "$workdir"
coord="${COORD_ROOT:-$HOME/Documents/projects/AI_coordinator}/bin/register-external"
coord_id=""
if [ -n "$wip" ] && [ -x "$coord" ]; then
  coord_id="ep-$name"
  "$coord" exam-prep-web "$wip" --pid $$ --account "$acc" --worktree "$workdir" \
    --branch "$(git -C "$workdir" branch --show-current)" --model "$model" --effort "$effort" --id "$coord_id" >/dev/null 2>&1 || coord_id=""
fi
CLAUDE_CONFIG_DIR="$cfg" claude -p "$(cat "$prompt_file")" \
  --model "$model" \
  --effort "$effort" \
  --permission-mode acceptEdits \
  --allowedTools "Bash,Read,Edit,Write,Glob,Grep" \
  --output-format json >"$out/$name.json" 2>"$out/$name.log" || true
printf "%s\tend\t%s\t%s\n" "$(date -Iseconds)" "$acc" "$name" >> "$out/registry.tsv"
[ -n "$coord_id" ] && "$coord" --end "$coord_id" >/dev/null 2>&1 || true
python3 -c "import json;d=json.load(open('$out/$name.json'));print('is_error:',d.get('is_error'));print(d.get('result','')[:3000])"
