# exam-prep-web — notes for Claude

Web app for exam practice (IELTS, TOEIC, JLPT, HSK). Scope now: IELTS + TOEIC. Code is an npm-workspaces monorepo: `apps/web` (Next.js UI), `apps/api` (Hono /api/v1), `packages/core` (logic), `packages/shared` (types), `supabase/` (migrations).

## Start of every session (handoff between accounts)

1. Read `wip/index.md` → open the task marked 🔄 → read its **Handoff** section (if any) and the checklist.
2. Still unclear → open the newest row in `ai_logs/README.md` (local only, not in git) and read that session's last prompts.
3. Do not redo ticked steps.
4. Read `docs/decisions.md` (owner decisions; they override defaults below, e.g. full autonomy instead of "Confirm before acting").
5. Worker state: `.superpowers/workers/registry.tsv` + `<name>.json`; briefs/reports in `.superpowers/sdd/`. Board: `python3 tools/agent-board.py`.

## Reply format (every reply)

Same as `### Khung trả lời` in the global `~/.claude-shared/CLAUDE.md`; kept here for accounts on other machines. Change both together.

- Vietnamese. Short: under 10 lines. Plain words; a technical term gets a few-word explanation the first time.
- Use only the sections that have content, in this order:
  - **Đã làm** — what you did, 1 line each.
  - **Kết quả** — proof: file link, command, number.
  - **Dự kiến làm** — planned steps (checkbox), waiting for `ok`. May be longer than 10 lines.
  - **Cần bạn** — numbered steps the user must do or decide.
- Yes/no question → answer yes/no first, then at most 3 lines.
- No preamble, no restating the question, no hedging, no thinking out loud, no repeating what was already said.
- Link files as `[name](path)`.

## Confirm before acting

- Before any change (create/edit/delete files, commands that change the system, commit, push): write a todo checklist in the task's `wip/` file, show it under **Dự kiến làm**, end with "Gõ `ok` để làm", and stop.
- Do only the approved steps. New idea mid-task → ask first.
- No confirmation needed: reading, searching, read-only commands, answering, writing the todo itself.
- Small task: todo of 1–3 lines.
- Big task (several files or steps, or a decision about requirement/architecture): write a plan in the `wip/` file with `### Input` · `### Output` · `### Context` · `### Plan` (checklist), show its steps under **Dự kiến làm**, then stop.
- While doing: tick each step and write its result right away.

## Logs

- `ai_logs/` is written by the hook in `.claude/settings.json` (`scripts/ai-log-export.sh` → `scripts/ai-log-report.py`) after every reply. Local only: listed in `.gitignore`, never committed. Never edit by hand.
- Open Claude at the repo root so the hook runs.

## Skills

- `playbook/skills/index.md` lists them. Superpowers is the main workflow (plugin in `.claude/settings.json`). UI work → `ui-ux-pro-max`.

## Conventions

- `docs/`, `wip/`: Vietnamese. Everything else (code, README, this file, commits): English. File and folder names: English kebab-case.
- `wip/`: one file per task `wip/<YYYY-MM-DD>-<english-slug>.md` (Input · Plan checklist · Kết quả) + one row at the top of `wip/index.md`; keep both statuses in sync.
- Tick a step and write its result as soon as it is done. Stopping mid-task → write a **Handoff** section at the top of the task file: where you are, next step, related files.
- End of every sprint = release: follow `docs/release.md` (`scripts/release.sh <version> <versionCode>`): deploy web, build APK, GitHub Release with the APK, publish the version in `app_config`. Add this as the last todo of every sprint plan without being asked.
