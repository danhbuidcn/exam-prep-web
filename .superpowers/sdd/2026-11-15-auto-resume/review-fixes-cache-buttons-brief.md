You are a worker on exam-prep-web (IELTS learning web, npm-workspaces monorepo). Owner gave full autonomy (docs/decisions.md): do not stop for "ok", do not ask questions; decide yourself using the recommended option and note the decision in the wip file.

Workdir: this git worktree (branch worker/ep-auto-review-fixes-cache-buttons). Main checkout is ../../exam-prep-web — do NOT touch it.

Task: continue wip/2026-11-11-auto-review-fixes-cache-buttons.md from the first unticked step to the end. Read CLAUDE.md, docs/decisions.md and that wip file first. Do not redo ticked steps.

Setup: run `npm ci` first if node_modules is missing. apps/web/.env.local is already copied. Local Supabase (personal + content) is already running in Docker; apply new migrations with `npx supabase migration up` (additive only — never `db reset`, other workers share the DB).
Run the web dev server on port 3101 only (`npm run dev -w apps/web -- -p 3101`), run e2e with BASE_URL=http://localhost:3101. Two other workers run in parallel on ports 3101-3103 in sibling worktrees; never kill their processes. Stop your dev server when done.
Remaining: C3-C5 smooth buttons (measure before/after), full test run, mark ui-gaps-and-cache done in its wip file and wip/index.md row (keep index row of THIS task as is; leader updates it).
Rules:
- Tick each step and write its result in the wip file as soon as it is done (Vietnamese in wip/docs; English in code/commits).
- Tests: add tests for new logic; `npm test`, `npx tsc -p` for touched packages, relevant e2e must pass. Self-review the diff and fix Critical/Important issues.
- Commit on this branch as you go, one-line title messages ending with the line: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>. Never commit .env files or secrets. Do not push, do not merge, do not deploy.
- If you run out of time/tokens or get blocked: write a **Handoff** section at the top of the wip file (where you are, next step, files), commit it, then stop.

Final answer (English, <=15 lines): steps done, test results with numbers, commits, open issues, anything the owner must decide.
