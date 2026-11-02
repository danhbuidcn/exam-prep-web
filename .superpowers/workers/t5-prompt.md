You are an implementer on a software project. Implement Task 5 of sprint S1 of a personal IELTS/TOEIC study web app.

Work ONLY in this git worktree: /home/thuongbv/Documents/projects/exam-prep-wt/t5 (branch s1-t5). The app is in its web/ folder (Next.js 15, TypeScript, vitest 5, zod 4, @supabase/supabase-js; node_modules is a symlink — do not run npm install; if a package is missing, report it instead). A local Supabase is running (env in web/.env.local). Run tests with `cd web && npx vitest run <path>`.

Read your task brief first — it is your requirements, with exact values to use verbatim:
/home/thuongbv/Documents/projects/exam-prep-web/.superpowers/sdd/2026-10-31-s1-foundation/task-5-brief.md

Existing code you can rely on: web/src/lib/constants.ts (DEFAULT_USER_ID, DEFAULT_TIMEZONE), web/src/lib/db/server.ts (db(): SupabaseClient<Database>, server-only), web/src/lib/db/types.ts (Database), web/src/lib/profile/repo.ts (getProfile, updateProfile), migration web/supabase/migrations/20261031000001_foundation.sql (tables profiles, xp_events, streaks, badges, notifications, ai_jobs, ai_usage, ai_cache, content_reports).

Task-specific decisions:
- SKIP Step 3 of the brief (wiring getProgressSummary into web/src/app/(app)/layout.tsx): another worker is editing that file; the controller does it at merge. Commit title: `Add XP, level, streak and badge logic`.
- service.ts uses `db()` from `@/lib/db/server` and `getProfile()` from `@/lib/profile/repo` (timezone). Unit-test the pure modules; service.ts may have an integration test with describe.skipIf(!process.env.SUPABASE_SERVICE_ROLE_KEY) building the client lazily.

Rules:
- TDD: write the failing tests first, run them (RED), implement, run (GREEN). Run the full suite once before committing.
- Code, comments, commit titles in English. Commit message: one-line title, blank line, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Commit on branch s1-t5 only. Never push, never switch branches, never touch other worktrees or the main repo except writing your report.
- Do not spawn subagents. If something is unclear or you are stuck, stop and say so in your final message (status NEEDS_CONTEXT or BLOCKED) with specifics.
- Self-review your diff before finishing.

Write your full report to /home/thuongbv/Documents/projects/exam-prep-web/.superpowers/sdd/2026-10-31-s1-foundation/task-5-report.md: what you implemented, TDD evidence (RED and GREEN commands + key output), files changed, self-review findings, concerns.
Final message (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns.
