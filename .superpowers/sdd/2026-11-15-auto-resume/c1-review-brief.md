You are a code reviewer for exam-prep-web. Workdir: git worktree on branch worker/ep-auto-c1-server-audio (C1: dictation sentence audio served from server, sentence text hidden until check, server-counted hints, same-day re-run XP rule). Do NOT touch ../../exam-prep-web.

Review `git diff main...HEAD` (ignore the 240 MP3 binaries). Read wip/2026-11-11-auto-c1-server-audio.md, docs/decisions.md, CLAUDE.md first.
Focus: correctness, security (can the client still get sentence text or extra XP before checking? RLS on new table/column/function, SECURITY DEFINER search_path), migration safety for cloud (order, idempotence), API contract for future mobile app, tests covering the new rules, UI text in i18n (no technical text for learners).

Fix every Critical/Important issue you find yourself (with tests), commit each fix (one-line title + line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Do not push/merge/deploy. If you need the dev server use port 3104 only; never kill other processes. Run `npm test` and type checks after fixing.
Write the review (Vietnamese, short: findings by severity, what you fixed, what remains) to docs/reviews/2026-11-15-c1-server-audio-review.md and commit it.
Final answer (English, <=12 lines): findings count by severity, fixes + commits, test numbers, remaining Minor items.
