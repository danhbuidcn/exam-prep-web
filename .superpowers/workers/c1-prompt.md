Build the A1–B1 vocabulary dataset for a personal IELTS/TOEIC learning web (learner is Vietnamese, starting near A1). Read research/sources.md §2–§3 for sources and licenses. Work only in this worktree; do NOT touch web/ or supabase/.

Output in content/vocab/:
- raw/ downloads (gitignore anything >20 MB; keep a fetch script content/scripts/fetch-vocab.sh that re-downloads them).
- content/scripts/build-vocab.py (python3 stdlib only) that produces content/vocab/a1-b1.jsonl: one line per headword with {word, pos, cefr (A1|A2|B1, from CEFR-J), ngsl_rank (or null), ipa_us (from CMUdict→IPA or Wiktionary/kaikki, null if missing), definition_en (short), example_en (prefer Tatoeba CC BY sentence ≤15 words containing the word; record tatoeba id), meaning_vi: null, topic: null, sources: [...]}.
- Do NOT stream the 25 GB kaikki file fully if avoidable: use kaikki's per-language/ per-word smaller extracts or filter while streaming the compressed file; skip kaikki if it takes over 20 min and use CMUdict only.
- content/vocab/README.md (English, terse): counts per level, coverage % of ipa/example, licenses + required attribution text (CEFR-J citation, CC BY-SA, Tatoeba CC BY).
- Vietnamese meanings: leave meaning_vi null; write content/vocab/TODO-vi.md explaining they will be AI-generated in a later step.
Verify: script runs end-to-end, prints counts; spot-check 10 random entries in the README.
Commit: title `Add A1-B1 vocabulary dataset and build scripts`, blank line, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Final reply max 10 lines: counts, coverage, concerns.
