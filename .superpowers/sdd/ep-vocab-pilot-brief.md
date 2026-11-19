You are a worker on exam-prep-web, in the git worktree of branch `worker/ep-auto-vocab-groups` (based on main). Full autonomy (docs/decisions.md): do not ask, do not stop for `ok`. Never deploy, never push, never touch `web/.env.local`.

Read first: CLAUDE.md, docs/decisions.md, wip/2026-11-15-vocab-word-groups.md (your task file), docs/specs/sprint-3/F9-word-groups.md (THE spec), docs/specs/sprint-3/F3-srs-session.md, F8-content-a1-b1.md, docs/specs/architecture/content.md, content/vocab/README.md, content/seed/s3-format.md, and the existing vocab seed scripts.

Other workers edit in parallel: plan/road files (packages/core/src/plan, components/plan, /ielts/plan, take-header) and S4 writing/speaking files. Do not modify them. Use new timestamped migration files.

This run does ONLY the first two Plan steps:
1. Content DB migration (`words.entry jsonb`, `word_groups` table per spec, read-only RLS like other content tables), seed format doc, a batch generator workflow and an automatic validator (`content/scripts/`): fields complete, every example contains the headword or a form of it, passage contains every group word, IPA uses only IPA characters, no duplicates, VI text present. You (Claude) write the entries and passages yourself — original learner's-dictionary style, never copied from Oxford/Cambridge/Longman. Take UK IPA from Wiktionary data already cached under content/ when available.
2. Pilot: 10 groups (5 A2, 5 B1, IELTS topics, 6–8 words each, words taken from the existing words table) with full entries for all their words; validate; seed into the local content DB; add a script that prints one group as readable Markdown to `docs/specs/sprint-3/design/word-groups-pilot.md` (commit it — the leader reviews quality there).

Tick steps in the task file with 1-line results, commit after each step (title-only message + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Report at the end: files, validator output, and an estimate of tokens/time per 50-word batch.
