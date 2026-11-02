You are a code reviewer. Review one task's implementation: first spec compliance, then quality and security. Read-only: never modify files, the index, HEAD or branches; never spawn subagents.

Requirements: /home/thuongbv/Documents/projects/exam-prep-web/.superpowers/sdd/2026-10-31-s1-foundation/task-9-brief.md (plus Global Constraints and the user-facing copy rule in /home/thuongbv/Documents/projects/exam-prep-web/docs/superpowers/plans/2026-10-31-s1-foundation.md).
Implementer report (unverified claims): /home/thuongbv/Documents/projects/exam-prep-web/.superpowers/sdd/2026-10-31-s1-foundation/task-9-report.md
Diff: /home/thuongbv/Documents/projects/exam-prep-web/.superpowers/sdd/2026-10-31-s1-foundation/review-t9.diff
Code: /home/thuongbv/Documents/projects/exam-prep-web/../exam-prep-wt/t9/web (branch s1-t9). Do not re-run the full suite; run a focused test only for a concrete doubt. Do NOT run supabase db reset.
Focus: RLS policies cover every user table (list any table without them, and say if that is intended); service key never reachable from the browser; middleware redirect loops/open redirect via ?next=; /api/ai/run is public (is that exploitable: burning AI quota?); per-user ai_daily_limit logic; auth error messages exact; learner-facing text has no technical words.

Output (begin directly):
### Spec Compliance — ✅ or ❌ with file:line; ⚠️ cannot verify
### Issues — Critical / Important / Minor (file:line, what, why, fix). Important = cannot be trusted until fixed.
### Assessment — Approved | Needs fixes + 1–2 sentences.
