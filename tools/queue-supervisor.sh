#!/usr/bin/env bash
# Keep docs/queue.md moving until it is finished (no human in the loop).
# - token/usage limit: wait 30 min and retry (never counts as a failure)
# - any other failure of the same task 3 times in a row: mark it `blocked`, carry on with the rest
# Usage: tools/queue-supervisor.sh [account] [model] [effort]
set -u
cd "$(dirname "$0")/.."
args=("${@:-personal}"); [ $# -ge 3 ] || args=(personal sonnet medium)
last=""; fails=0
while true; do
  while pgrep -f "[t]ools/queue-run.py" >/dev/null; do sleep 60; done
  git pull -q --rebase --autostash || true
  out=$(tools/queue-run.py "${args[@]}" | tee -a .superpowers/workers/queue-run.out | tail -1)
  echo "$(date -Is) $out"
  case "$out" in
    "nothing runnable")
      if grep -qE '^\| Q[0-9]+[a-z]? .*\| (todo|hold) \|' docs/queue.md; then echo "todo left but dependencies are unmet"; exit 2; fi
      echo "queue finished"; exit 0 ;;
    Q*" not done"*)
      id=${out%% *}
      w=$(ls -t .superpowers/workers/ep-q*.json 2>/dev/null | head -1)
      if [ -n "$w" ] && grep -qiE "usage limit|rate limit|hit your limit|limit reached|quota" "$w" ".superpowers/workers/$(basename "$w" .json).log" 2>/dev/null; then
        echo "limit hit on $id: waiting 30 min"; sleep 1800; continue
      fi
      if [ "$id" = "$last" ]; then fails=$((fails+1)); else last=$id; fails=1; fi
      if [ "$fails" -ge 3 ]; then
        sed -i -E "s/^(\| $id \|.*\| )todo( \|)/\1blocked: failed 3 runs\2/" docs/queue.md
        git add docs/queue.md && git commit -q -m "docs(queue): $id blocked after 3 failed runs" && git pull -q --rebase --autostash && git push -q || true
        fails=0; last=""
      else
        sleep 300
      fi ;;
    *) sleep 300 ;;
  esac
done
