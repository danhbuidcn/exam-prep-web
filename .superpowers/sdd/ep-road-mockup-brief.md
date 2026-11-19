You are a worker on exam-prep-web, in the git worktree of branch `worker/ep-auto-s5-dashboard-roadmap`. Full autonomy (docs/decisions.md): do not ask, do not stop for `ok`. Never deploy, never push.

Owner rule (docs/decisions.md 2026-11-15): plan → clickable mockup + docs → code. This run is ONLY step 2 (mockup + docs) for F11. Do NOT change any code under apps/ or packages/.

Read first: CLAUDE.md, docs/decisions.md, wip/2026-11-15-learning-road-plan.md, docs/specs/sprint-5/F11-road.md (THE spec), F5, F6, docs/specs/design-system.md, and the existing clickable mockups docs/specs/sprint-4/design/demo + screens.md (copy their structure: device picker desktop/tablet/mobile, light/dark, hash routes `#/<route>?d=..&t=dark`, tokens only, `tools/check-tokens.sh`).

Build `docs/specs/sprint-5/design/demo/` (reuse app shell CSS/JS from the S4 demo) with the road screen in these states, each reachable by a hash link:
1. new learner: first node = Placement check, with Skip
2. mid-day: 2 done (stars), lit node, locked rest, tomorrow locked
3. today all done (celebration banner)
4. missed day with "Bù" nodes + a skipped node
5. task sheet open on the lit node (Start, Skip this task)
6. tap on a locked node (shake + toast)
7. just-finished animation (✓ + stars, lit node moves on), reduced-motion variant
8. desktop 1440 with sticky right column (milestone + band)
9. past weeks collapsed / expanded; future weeks + milestone trophies
10. `/ielts/plan/week` list view (old F6 content)
11. a take screen header with exit back to the road (`from=road`)
Make it feel like a game map (winding SVG path, round nodes, skill colours, trophies) while staying in the design-system tokens; it must look good in light and dark and at 390/768/1440 without horizontal scroll. Clicking Start on a node should open a stub take screen and "finish" should return to the road with state 7, so the whole loop is clickable.

Then write `docs/specs/sprint-5/design/screens.md` (table like S4: #, screen, demo link, what is on it, feature), take screenshots of every state at 3 sizes × light/dark into `docs/specs/sprint-5/design/screenshots/road-*` (use the playwright setup already in apps/web/scripts), look at them yourself and fix what is ugly or broken. If the mockup reveals gaps in F11-road.md, update the spec (terse, Vietnamese, fact-only).

Tick the F11 mockup step in wip/2026-11-15-learning-road-plan.md with a 1-line result. Commit (title-only message + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Report: demo path, number of screens/screenshots, spec changes.
