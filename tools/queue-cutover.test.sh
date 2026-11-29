#!/usr/bin/env bash
# Cutover on a fake repo with fake workers: normal run, kill in the middle + rerun, rerun when finished.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; trap 'kill $(cat "$T"/*.pid 2>/dev/null) 2>/dev/null || true; rm -rf "$T"' EXIT
R="$T/repo"; mkdir -p "$R/tools" "$R/docs" "$R/wip" "$R/.superpowers/workers" "$R/.superpowers/sdd" "$T/coord/bin"
cp "$here/queue-to-plan.py" "$here/queue-cutover.sh" "$R/tools/"
cat > "$R/tools/queue-run.py" <<'PY'
#!/usr/bin/env python3
import subprocess, sys, time, re
subprocess.run(["bash", "-c", "sleep 8; sed -i 's/| Q2 | b | x | Q1 | todo/| Q2 | b | x | Q1 | done/' docs/queue.md"])   # fake worker
time.sleep(60)   # would start the next worker
PY
cat > "$T/coord/bin/coord-run" <<EOF2
#!/usr/bin/env bash
echo "coord-run \$*" >> "$T/coord.calls"; sleep 1
EOF2
chmod +x "$R/tools/"* "$T/coord/bin/coord-run"
cat > "$R/docs/queue.md" <<'MD'
| Q1 | a | x | — | done | [w](../wip/a.md) |
| Q2 | b | x | Q1 | todo | [w](../wip/b.md) |
| Q3 | c | x | Q2 | todo | [w](../wip/c.md) |
MD
echo secret > "$R/.superpowers/workers/state.json"; echo b > "$R/.superpowers/sdd/b.md"; echo other > "$R/other.txt"
git -C "$R" init -q -b main; git -C "$R" add -A; git -C "$R" -c user.email=a@b -c user.name=t commit -qm init
echo dirty >> "$R/other.txt"                           # owner's uncommitted file must stay untouched
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=a@b GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=a@b
run() { REPO="$R" COORD_ROOT="$T/coord" REPO_NAME=fake CUTOVER_POLL=1 CUTOVER_NO_PUSH=1 PLAN=wip/q.md "$here/queue-cutover.sh"; }
(cd "$R" && setsid python3 tools/queue-run.py >/dev/null 2>&1 & echo $! > "$T/run.pid")
sleep 1
# case 2: kill the cutover in the middle (while it waits for the worker), then rerun
REPO="$R" COORD_ROOT="$T/coord" REPO_NAME=fake CUTOVER_POLL=1 CUTOVER_NO_PUSH=1 PLAN=wip/q.md "$here/queue-cutover.sh" >"$T/c1.out" 2>&1 &
echo $! > "$T/c1.pid"; sleep 3
kill -KILL "$(cat "$T/c1.pid")"; sleep 0.5
grep -q "waiting for" "$T/c1.out" || { echo "FAIL: cutover did not wait"; cat "$T/c1.out"; exit 1; }
! ps -p "$(cat "$T/run.pid")" >/dev/null 2>&1 || { echo "FAIL: old runner alive"; exit 1; }
grep -q "| Q2 | b | x | Q1 | todo" "$R/docs/queue.md" || { echo "FAIL: worker was interrupted"; exit 1; }
run >"$T/c2.out" 2>&1 || { cat "$T/c2.out"; exit 1; }
# worker finished by itself, then plan has only Q3 (Q2 done)
[ "$(grep -c '^## Mục:' "$R/wip/q.md")" = 1 ] && grep -q '^## Mục: Q3' "$R/wip/q.md" || { echo "FAIL plan"; cat "$R/wip/q.md"; exit 1; }
git -C "$R" ls-files .superpowers | grep . && { echo "FAIL still tracked"; exit 1; }
[ -f "$R/.superpowers/workers/state.json" ] || { echo "FAIL content lost"; exit 1; }
grep -qxF .superpowers/workers/ "$R/.gitignore"
git -C "$R" diff --quiet -- other.txt && { echo "FAIL other.txt changed away"; exit 1; }; [ "$(tail -1 "$R/other.txt")" = dirty ]
git -C "$R" show --stat --format=%s HEAD | grep -q "other.txt" && { echo "FAIL committed other.txt"; exit 1; }
sleep 2; [ "$(wc -l < "$T/coord.calls")" = 1 ] && grep -q "coord-run fake wip/q.md --account personal" "$T/coord.calls"
# case 3: rerun when finished -> no change, no second plan, no new commit
h=$(git -C "$R" rev-parse HEAD); run >"$T/c3.out" 2>&1; [ "$h" = "$(git -C "$R" rev-parse HEAD)" ] && [ "$(grep -c '^## Mục:' "$R/wip/q.md")" = 1 ]
echo "PASS cutover (3 cases)"
