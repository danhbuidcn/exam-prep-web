You are a worker on exam-prep-web, in the git worktree of branch `worker/ep-auto-vocab-groups`. Full autonomy (docs/decisions.md): do not ask, do not stop for `ok`. Never deploy, never push.

Owner rule (docs/decisions.md 2026-11-15): plan → clickable mockup + docs → code. This run is ONLY the mockup + docs step for F9. Do NOT change code under apps/ or packages/.

Read first: CLAUDE.md, docs/decisions.md, wip/2026-11-15-vocab-word-groups.md, docs/specs/sprint-3/F9-word-groups.md (THE spec), F1, F3, docs/specs/sprint-3/design/screens.md and the existing S3 clickable demo docs/specs/sprint-3/design/demo, docs/specs/design-system.md, and the real pilot content in content/seed/vocab/ (word-groups-pilot.md shows it). Use that real pilot content (convert it to a demo data JS file) — no lorem ipsum.

Add to the S3 demo (same device picker desktop/tablet/mobile, light/dark, hash routes, tokens only, `tools/check-tokens.sh`), each reachable by a hash link:
1. Vocab page tab "Nhóm từ": groups by level, learned ✓, next group highlighted
2. Group session step 1: passage with bold words, tap a word → compact entry popover, listen button
3. Step 2: full dictionary entry card (IPA UK/US + audio buttons, POS, CEFR, senses EN+VI, pattern, 2 examples, collocations, word family, synonyms/antonyms with nuance, common mistake, IELTS tip) — must read like a learner's dictionary page, clean hierarchy, comfortable on a phone
4. Step 3: contrast table
5. Step 4 practice, one screen per type: match word↔definition, fill-in-context, choose collocation, word form, listen→type; correct/wrong feedback states
6. Step 5: write a sentence with 2 group words + AI feedback state
7. Group finished screen
8. Review card (F3 changed): recognition with an example sentence → pick meaning; production cloze; feedback with compact entry
9. Library: tap a word → full entry
10. Started from the road (`from=road`): exit returns to the road (link to ../../sprint-5/design/demo/index.html#/ielts/plan?s=just)
The whole group session must be clickable end to end with a progress bar.

Then update docs/specs/sprint-3/design/screens.md (new rows, same table format), screenshots of every new state at 3 sizes × light/dark into docs/specs/sprint-3/design/screenshots/f9-* (tools/demo-shots.mjs on branch worker/ep-auto-s5-dashboard-roadmap shows how; copy it if useful), look at them yourself and fix anything ugly or broken. If the mockup reveals spec gaps, update F9-word-groups.md (terse, Vietnamese, fact-only).

Tick the mockup step in wip/2026-11-15-vocab-word-groups.md with a 1-line result. Commit (title-only message + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Report: demo links, screens/screenshots count, spec changes.
