#!/usr/bin/env bash
# Unstick a queue worker whose tool call hangs (e.g. an e2e run that ignores SIGTERM) so the worker can continue.
# Stuck = a `claude -p` worker has a child process (its running tool call) older than WATCHDOG_SEC,
# and the repo saw no file change and no commit for WATCHDOG_SEC. Only that tool call and its descendants are killed.
# Env: WATCHDOG_SEC (default 2400 = 40 min), WATCHDOG_REPO (default: this repo), WATCHDOG_DRY=1 (log only, never kill).
# Log: .superpowers/workers/watchdog.log. One instance per repo (flock).
set -u
repo="${WATCHDOG_REPO:-$(cd "$(dirname "$0")/.." && pwd)}"; cd "$repo"
SEC="${WATCHDOG_SEC:-2400}"
mkdir -p .superpowers/workers; log=.superpowers/workers/watchdog.log
exec 9>.superpowers/queue-watchdog.lock; flock -n 9 || { echo "watchdog already running"; exit 0; }
say() { echo "$(date -Is) $*" | tee -a "$log"; }
descendants() { local p; for p in $(pgrep -P "$1"); do echo "$p"; descendants "$p"; done; }
recent_change() {
  local m=$(( SEC / 60 )); [ "$m" -ge 1 ] || m=1
  [ -n "$(find . \( -name node_modules -o -name .git -o -name .next -o -name .open-next -o -path ./.superpowers/workers \) -prune -o -type f -mmin -"$m" -print -quit 2>/dev/null)" ] && return 0
  local c; c=$(git log -1 --format=%ct 2>/dev/null || echo 0); [ $(( $(date +%s) - c )) -lt "$SEC" ]
}
say "watchdog start repo=$repo sec=$SEC dry=${WATCHDOG_DRY:-0}"
while true; do
  sleep 60
  for w in $(pgrep -f "^claude -p"); do
    stuck=""
    for c in $(pgrep -P "$w"); do
      age=$(ps -o etimes= -p "$c" 2>/dev/null | tr -d ' ')
      [ -n "$age" ] && [ "$age" -ge "$SEC" ] && stuck="$stuck $c"
    done
    [ -n "$stuck" ] || continue
    recent_change && continue
    for c in $stuck; do
      cmd=$(ps -o args= -p "$c" | cut -c1-160)
      if [ "${WATCHDOG_DRY:-0}" = 1 ]; then say "DRY: would kill tool call $c ($cmd)"; continue; fi
      say "STUCK: worker $w, tool call $c idle > ${SEC}s, no file change or commit: kill -9 ($cmd)"
      for d in $(descendants "$c"); do kill -9 "$d" 2>/dev/null; done
      kill -9 "$c" 2>/dev/null
    done
  done
done
