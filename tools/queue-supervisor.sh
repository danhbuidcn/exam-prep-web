#!/usr/bin/env bash
# Keep docs/queue.md moving until it is finished: restart queue-run after a token limit, block a task that fails 3 times in a row.
# Usage: tools/queue-supervisor.sh [account] [model] [effort]   (exits when no `todo` is left or the rest cannot run)
set -u
cd "$(dirname "$0")/.."
args=("${@:-personal}"); [ $# -ge 3 ] || args=(personal sonnet medium)
last=""; fails=0
while true; do
  while pgrep -f "tools/queue-run.py" >/dev/null; do sleep 60; done
  git pull -q --rebase --autostash || true
  out=$(tools/queue-run.py "${args[@]}" | tee -a .superpowers/workers/queue-run.out | tail -1)
  echo "$(date -Is) $out"
  case "$out" in
    "nothing runnable")
      if grep -qE '^\| Q[0-9]+ .*\| todo \|' docs/queue.md; then echo "todo left but dependencies are blocked"; exit 2; fi
      echo "queue finished"; exit 0 ;;
    Q*" not done"*)
      id=${out%% *}
      if [ "$id" = "$last" ]; then fails=$((fails+1)); else last=$id; fails=1; fi
      if [ "$fails" -ge 3 ]; then
        sed -i -E "s/^(\| $id \|.*\| )todo( \|)/\1blocked\2/" docs/queue.md
        git add docs/queue.md && git commit -q -m "docs(queue): $id blocked after 3 failed runs" && git pull -q --rebase --autostash && git push -q || true
        fails=0; last=""
      else
        sleep 1800   # likely a token limit: wait for the reset
      fi ;;
    *) sleep 300 ;;
  esac
done
