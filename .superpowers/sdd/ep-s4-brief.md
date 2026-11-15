You are a worker on exam-prep-web, in the git worktree of branch `worker/ep-auto-s4-writing-speaking` (based on main). Full autonomy (docs/decisions.md): do not ask, do not stop for `ok`. Never deploy, never push, never touch `web/.env.local`.

Read first: CLAUDE.md, docs/decisions.md, wip/2026-11-15-auto-s4-writing-speaking.md (your task file), docs/specs/sprint-4/ (index, F1–F8, design/screens.md, design/ai-result.md, the clickable demo in design/demo), docs/specs/architecture/ai.md and speech.md, docs/specs/design-system.md. Look at how S2/S3 screens are built and reuse their components (take screens, AiProvider, grammar check AI calls, quota of AI calls per day).

Another worker is editing, in parallel on another branch: `packages/core/src/plan/`, `apps/web/src/components/plan/`, `apps/web/src/app/(app)/ielts/plan/`, `apps/web/src/components/take/take-header.tsx` and the `?from=road` handling in take screens. Do NOT modify those files. Put your UI strings in a new `apps/web/src/lib/i18n-s4/` (see how i18n-s3 is wired). Use a new timestamped migration file.

Do the Plan checklist of your task file in order, ticking each step with a 1-line result, committing after each step (title-only message + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Speech recognition in e2e: use a fixture transcript path if the browser cannot record. Grade with the configured AI provider; if no key is available locally, keep a deterministic fake provider for tests and e2e, the real one in prod.

Look at your own screenshots and fix anything broken or ugly. At the end report: done steps, test numbers, what is left, and the exact list of changes needed to plug writing/speaking tasks into the road (week template substitution, resolveRoadTarget links, completion counters).

If you run low on budget: write a **Handoff** section at the top of your task file and commit before stopping.
