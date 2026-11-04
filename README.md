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

Requirements: Docker, Node.js (only to run the Supabase CLI).

Everything runs in Docker: Supabase via its CLI (it starts its own containers), the app via `web/docker-compose.yml`.

```bash
cd web
npm install                    # installs the Supabase CLI
npm run db:start               # local Supabase in Docker: API :54421, DB :54422 (Studio off)
cp .env.example .env.local     # then fill in keys (the only env file; not in git)
docker compose up -d           # app in Docker: http://localhost:3002
docker compose logs -f web     # watch the app log
```

Local login (created by `supabase/seed.sql`, onboarding already done):

| Email | Password |
| --- | --- |
| `owner@example.com` | `examprep123` |

This account exists only in local Supabase. `npm run db:reset` recreates it.

Without `GEMINI_API_KEY` the app runs, but AI jobs (grading, explanations) stay queued until a key is added.

Environment variables and all npm scripts: see [web/README.md](web/README.md).

## Production

- App: https://exam-prep-one-phi.vercel.app (Vercel Hobby). Database/auth: Supabase Cloud Free project `lhgpruivqpxfnmqixtoc` (Singapore).
- Sign-up is disabled; only the owner account can log in. Functions run in `sin1` (Singapore, next to the DB; set in `web/vercel.json`).
- Deploy (run in `web/`, tokens live in `web/.env.local`):

```bash
npx supabase db push --linked          # apply new migrations to the cloud DB
scripts/deploy.sh                      # deploy to Vercel (from a git-free copy: Hobby blocks other commit authors)
```

- Not available in production: local Whisper and file backups. Supabase Free pauses after 7 days without use.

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
