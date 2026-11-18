You are a worker on exam-prep-web, in the git worktree of branch `worker/ep-auto-s5-dashboard-roadmap`. Full autonomy (docs/decisions.md): do not ask, do not stop for `ok`. Never deploy, never push, never touch `web/.env.local`.

Read first: CLAUDE.md, docs/decisions.md, wip/2026-11-15-road-candy.md, wip/2026-11-11-auto-s5-dashboard-roadmap.md, docs/specs/sprint-5/F11-road.md (THE spec), F5, F6, docs/specs/design-system.md.

Steps (tick each step in wip/2026-11-15-road-candy.md and the S5 wip file with a 1-line result as you go; commit after each step, title-only message + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`):

1. `git merge main` (no conflicts expected). Delete stray `apps/web/scripts/.probe-tmp.mjs`.
2. Finish the S5 wip remaining steps: `npm test`, `tsc` for all workspaces, e2e-s2/s3/s5 green; self-review the S5 diff vs main, fix Critical/Important.
3. Implement F11 exactly per spec:
   - migration (new timestamped file) adding `plan_items.stars smallint`; apply to local DB; update db-types.ts by hand.
   - core: `resolveRoadTarget` + road builder (node states, stars, past/future weeks, milestones) with unit tests; store stars when completion marks a task done.
   - API: `GET /ielts/road`, `POST /ielts/road/items/:id/skip` + integration test.
   - web: `/ielts/plan` = road (SVG winding path, sticky header, auto-scroll to the lit node, task sheet with Start + Skip, lock shake, done animation with reduced-motion fallback); old plan content moved to `/ielts/plan/week`; `/`, post-login and F1 redirect to `/ielts/plan`; "plan" first in the IELTS menu; every take screen honours `?from=road` for its exit and finish buttons. All text in i18n (VI + EN). Make it look like a game map but within the design-system tokens, light + dark.
   - Deep links must land on a concrete lesson (no list page) whenever content exists.
4. e2e `apps/web/scripts/e2e-road.mjs`: open /, lands on road, tap lit node → lesson → finish → back on road with node done and next node lit; skip; locked node; no horizontal scroll; 390/768/1440 × light/dark. Screenshots to docs/specs/sprint-5/design/screenshots/road-*. Look at the screenshots yourself and fix anything ugly or broken.
5. Run all tests/tsc/e2e again. Report at the end: what is done, test numbers, anything left, and the count of reading/listening tests, grammar lessons, dictations, vocab words available in the local content DB (so we know whether the road can run ~2 months without running dry).

If you run low on budget: write a **Handoff** section at the top of wip/2026-11-15-road-candy.md and commit before stopping.
