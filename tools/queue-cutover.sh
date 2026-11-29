#!/usr/bin/env bash
# Hand the exam-prep-web queue from the old runner (tools/queue-run.py) to AI_coordinator's `coord-run`, without
# interrupting a running worker. Idempotent (rerun after any kill), one instance at a time (flock).
#   1. freeze the old runners/supervisors/watchdog (exact pid from /proc, never pgrep -f / pkill -f), remember the
#      workers under them in .superpowers/queue-cutover.pids (pid + start time), kill ONLY the runners
#   2. wait until those workers end on their own (they flip their row to `done`)
#   3. docs/queue.md -> wip/<PLAN> (tools/queue-to-plan.py), .gitignore + untrack .superpowers/{workers,sdd}, commit, push
#   4. start `coord-run` in the background (its own flock refuses a second copy)
# Env: REPO (main folder, default: parent of this script), PLAN (default wip/2026-11-29-queue.md),
#      COORD_ROOT (AI_coordinator), COORD_ACCOUNT_ARG (default personal), CUTOVER_POLL (seconds, default 20),
#      REPO_NAME (name in repos.txt), CUTOVER_NO_PUSH=1, CUTOVER_NO_RUN=1.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "${REPO:-$here/..}" && pwd)"; PLAN="${PLAN:-wip/2026-11-29-queue.md}"
COORD_ROOT="${COORD_ROOT:-$HOME/Documents/projects/AI_coordinator}"; POLL="${CUTOVER_POLL:-20}"
cd "$REPO"; mkdir -p .superpowers
exec 9>.superpowers/queue-cutover.lock
flock -n 9 || { echo "cutover already running"; exit 3; }
say() { echo "$(date -Is) $*"; }
pids=.superpowers/queue-cutover.pids
# python helper: list = "<pid> <kind>" of old runners; snap = their descendants "<pid> <starttime>"; alive = still-alive ones from stdin
read -r -d '' PYCODE <<'PY' || true
import os, sys
repo, mode = os.path.realpath(sys.argv[1]), sys.argv[2]
def read(p, f):
    try: return open(f"/proc/{p}/{f}", "rb").read()
    except OSError: return b""
def start(p):
    s = read(p, "stat").decode(errors="replace"); return s[s.rfind(")") + 2:].split()[19] if s else ""
def kind(p):
    a = read(p, "cmdline").split(b"\0")
    if len(a) < 2: return ""
    try: cwd = os.readlink(f"/proc/{p}/cwd")
    except OSError: return ""
    script = os.path.realpath(os.path.join(cwd, a[1].decode(errors="replace")))
    base = os.path.basename(a[0].decode(errors="replace"))
    if not (script == repo or script.startswith(repo + "/")): return ""
    t = {"queue-run.py": "runner", "queue-supervisor.sh": "supervisor", "queue-watchdog.sh": "watchdog"}.get(os.path.basename(script), "")
    return t if t and base in ("python3", "python", "bash", "sh") else ""
procs = [p for p in os.listdir("/proc") if p.isdigit() and int(p) != os.getpid()]
if mode == "list":
    for p in procs:
        k = kind(p)
        if k: print(p, k)
elif mode == "snap":  # descendants of the pids given as args
    kids = {}
    for p in procs:
        s = read(p, "stat").decode(errors="replace")
        if s: kids.setdefault(s[s.rfind(")") + 2:].split()[1], []).append(p)
    todo, seen = list(sys.argv[3:]), []
    while todo:
        c = todo.pop()
        for k in kids.get(c, []): seen.append(k); todo.append(k)
    for p in seen: print(p, start(p))
elif mode == "alive":  # stdin "<pid> <starttime>" -> lines still alive with that start time
    for line in sys.stdin:
        f = line.split()
        if len(f) == 2 and start(f[0]) == f[1]: print(line.strip())
PY
proc() { python3 -I -c "$PYCODE" "$REPO" "$@"; }
# --- 1. freeze + record + kill old runners
old=$(proc list || true)
if [ -n "$old" ]; then
  say "old runner processes: $(echo "$old" | tr '\n' ';')"
  echo "$old" | while read -r p k; do kill -STOP "$p" 2>/dev/null || true; done   # frozen: cannot start another worker
  snap=$(proc snap $(echo "$old" | cut -d' ' -f1) || true)
  { cat "$pids" 2>/dev/null || true; echo "$snap"; } | grep . | sort -u > "$pids.tmp" || true; mv "$pids.tmp" "$pids"
  echo "$old" | while read -r p k; do kill -KILL "$p" 2>/dev/null || true; done
  say "old runners killed (workers keep running): $(wc -l < "$pids") tracked pid(s)"
fi
# --- 2. wait for the tracked workers
while :; do
  left=$( { cat "$pids" 2>/dev/null || true; } | proc alive || true)
  [ -n "$left" ] || break
  say "waiting for $(echo "$left" | wc -l) old worker process(es)"; sleep "$POLL"
done
rm -f "$pids"
# --- 3. plan + gitignore + commit
if [ ! -s "$PLAN" ]; then python3 "$here/queue-to-plan.py" docs/queue.md "$PLAN.tmp" && mv "$PLAN.tmp" "$PLAN"; say "wrote $PLAN"; fi
touch .gitignore
for l in .superpowers/workers/ .superpowers/sdd/; do grep -qxF "$l" .gitignore || echo "$l" >> .gitignore; done
tracked=$(git ls-files .superpowers/workers .superpowers/sdd)
[ -z "$tracked" ] || git rm -r -q --cached --ignore-unmatch .superpowers/workers .superpowers/sdd
paths=("$PLAN" .gitignore); [ -z "$tracked" ] || paths+=(.superpowers/workers .superpowers/sdd)
git add -- "$PLAN" .gitignore
if [ -n "$(git status --porcelain -- "${paths[@]}")" ] && ! git diff --cached --quiet -- "${paths[@]}"; then
  # `git commit -- <dir>` would put removed (untracked) files back, so commit the index; refuse if someone else staged files
  other=$(git diff --cached --name-only | grep -vE "^($PLAN|\.gitignore|\.superpowers/(workers|sdd)/)" || true)
  [ -z "$other" ] || { say "other files are staged, commit by hand: $other"; exit 4; }
  git commit -q -m "chore(queue): coord-run plan, untrack worker state"; say "committed"
fi
if [ -z "${CUTOVER_NO_PUSH:-}" ] && [ -n "$(git log origin/main..main --oneline 2>/dev/null | head -1)" ]; then
  git push -q origin main || { git pull -q --rebase --autostash origin main && git push -q origin main; }
  say "pushed"
fi
# --- 4. start coord-run
[ -z "${CUTOVER_NO_RUN:-}" ] || { say "done (no run)"; exit 0; }
log=.superpowers/workers/coord-run.out; mkdir -p .superpowers/workers
nohup setsid "$COORD_ROOT/bin/coord-run" "${REPO_NAME:-$(basename "$REPO")}" "$PLAN" --account "${COORD_ACCOUNT_ARG:-personal}" --model sonnet --effort high >>"$log" 2>&1 9>&- &
sleep 3; tail -2 "$log" | sed 's/^/coord-run: /'
say "done"
