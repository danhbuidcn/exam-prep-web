# Exam Prep Web

Personal web app for exam practice.
Current scope: **IELTS** and **TOEIC**. JLPT and HSK come later.

Built for a small group (≤10 users, in practice 1), on free tiers only
(Supabase, Gemini, VOA, open word lists).

## Tech stack

- **Frontend + API:** Next.js 15, React 19, Tailwind CSS 4, shadcn/ui
- **Database + auth:** Supabase (local Docker for dev, Supabase Cloud Free for real use)
- **AI:** Google Gemini (grading, light tasks); local Whisper server for speech-to-text
- **Tests:** Vitest

## Repository layout

```text
web/        Next.js app (UI, API routes, Supabase migrations, backup scripts)
content/    Learning content and build scripts (e.g. vocab A1–B1)
docs/       Specs, architecture, sprint plans, owner decisions (Vietnamese)
wip/        One file per task: plan, checklist, result (Vietnamese)
playbook/   AI skills used in this repo
tools/      Dev tools: agent board, worker launcher
scripts/    Hooks that export Claude session logs to ai_logs/ (local only, not committed)
```

The app will move to a monorepo (`apps/web`, `apps/api`, `packages/core`,
`packages/shared`) so a future mobile app can share the API.

## Quick start

Requirements: Node.js, Docker (for local Supabase).

```bash
cd web
npm install
npm run db:start               # local Supabase: API :54321, Studio :54323
cp .env.example .env.local     # then fill in values
npm run dev                    # http://localhost:3000
```

Environment variables and all npm scripts: see [web/README.md](web/README.md).

## Common commands

Run inside `web/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | Run ESLint |
| `npm run db:reset` | Re-apply migrations and seed |
| `npm run db:types` | Regenerate `src/lib/db/types.ts` |

## Documentation

| Path | Content |
| --- | --- |
| [docs/index.md](docs/index.md) | Docs map — start here |
| [docs/specs/index.md](docs/specs/index.md) | Product spec, architecture, sprint list |
| [docs/decisions.md](docs/decisions.md) | Owner decisions (override defaults) |
| [wip/index.md](wip/index.md) | Task list and status |
| [playbook/skills/index.md](playbook/skills/index.md) | AI skills |

## Working with Claude

See [CLAUDE.md](CLAUDE.md) for session start, reply format and conventions.
Agent board: `python3 tools/agent-board.py` → http://localhost:4400.

## Conventions

- Code, README, commits: English. `docs/`, `wip/`: Vietnamese.
- File and folder names: English kebab-case.
- Never commit secrets (`web/.env.local`).
