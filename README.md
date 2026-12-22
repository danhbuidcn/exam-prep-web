# Exam Prep Web

Personal web app for exam practice.
Current scope: **IELTS**. TOEIC, JLPT and HSK come later.

Built for a small group (≤10 users, in practice 1), on free tiers only
(Supabase, Gemini, VOA, open word lists).

## Tech stack

- **Frontend + API:** Next.js 15, React 19, Tailwind CSS 4, shadcn/ui
- **Database + auth:** Supabase (local Docker for dev, Supabase Cloud Free for real use)
- **AI:** Google Gemini (grading, light tasks); local Whisper server for speech-to-text
- **Tests:** Vitest

## Repository layout

```text
apps/web         Next.js app (UI only; mounts the API at /api/v1)
apps/api         Hono REST API, /api/v1 (bearer-token auth)
packages/core    Logic: XP, streak, AI jobs, profile (no Next.js)
packages/shared  Shared types and zod schemas
supabase/        Migrations and seed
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

Requirements: Docker only (no Node on the host).

```bash
cp apps/web/.env.example apps/web/.env.local   # optional: fill in keys (not in git)
docker compose up -d              # Supabase (API :54421, DB :54422) + app http://localhost:3002
docker compose run --rm tools npm test                 # tests / seeds in a container
docker compose down               # stop the app (Supabase: docker compose run --rm supabase npx supabase stop)
```

To point at a cloud DB instead, change the Supabase variables in `apps/web/.env.local`.

Local login (created by `supabase/seed.sql`, onboarding already done):

| Email | Password |
| --- | --- |
| `owner@example.com` | `examprep123` |

This account exists only in local Supabase. `npm run db:reset` recreates it.

Each user adds their own AI key in the app (stored encrypted with `AI_KEYS_SECRET`). Without a key, AI features stay off and grading jobs stay queued.

Environment variables and all npm scripts: see [apps/web/README.md](apps/web/README.md).

## Production

- App: https://exam-prep-one-phi.vercel.app (Vercel Hobby). Database/auth: Supabase Cloud Free project `lhgpruivqpxfnmqixtoc` (Singapore).
- Sign-up is disabled; only the owner account can log in. Functions run in `sin1` (Singapore, next to the DB; set in `apps/web/vercel.json`).
- Deploy (run at the repo root, tokens live in `apps/web/.env.local`; Vercel root directory is `apps/web`):

```bash
npx supabase db push --linked          # apply new migrations to the cloud DB
apps/web/scripts/deploy.sh                      # deploy to Vercel (from a git-free copy: Hobby blocks other commit authors)
```

- Not available in production: local Whisper. Supabase Free pauses after 7 days without use.

## Common commands

Run at the repo root (`npm run dev` and `npm run lint` need `-w apps/web`; `npm test` runs every workspace):

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | Run ESLint |
| `npm run db:reset` | Re-apply migrations and seed |
| `npm run db:types` | Regenerate `packages/shared/src/db-types.ts` |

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
- Never commit secrets (`apps/web/.env.local`).
