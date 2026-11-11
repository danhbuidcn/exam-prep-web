# S3 content file format

Hand-written content for Sprint 3 (grammar, dictation, collocations, phrasal verbs, ideas).
Learners are Vietnamese adults preparing for IELTS. All content is original (`source: "original"`, written by Claude).
IDs are not written by hand: the import script derives a stable id from the file path + slug, so reruns never duplicate.

Check every file you write: `cd packages/core && npx vitest run src/content/seed-s3.test.ts -t "<area>"`
(`grammar content`, `dictation content`, `vocab extras content`). A failing "every ready topic has its file" /
"has 30 lessons" test only means other files are not written yet.

## Grammar — `grammar/<tier>/<topic-slug>.json`

Tier and topic list (slug, names, lesson count): [grammar/tiers.json](grammar/tiers.json). One file per topic.

```json
{
  "slug": "present-simple",
  "lessons": [
    {
      "slug": "1",
      "name_en": "Habits and facts",
      "name_vi": "Thói quen và sự thật",
      "focus": "Dùng Present Simple cho thói quen, lịch trình và sự thật chung.",
      "content_vi": "## A. ...markdown...",
      "content_en": "## A. ...same structure in English...",
      "high_band_examples": ["4 example sentences an IELTS band 7+ candidate could say or write"],
      "exercises": [
        { "type": "recognition", "prompt": "My sister ___ in a bank.", "options": ["work", "works", "is work", "working"], "answers": ["B"], "explanation_vi": "Chủ ngữ ngôi thứ ba số ít → động từ thêm -s.", "explanation_en": "Third person singular subject → verb + -s." },
        { "type": "fill", "prompt": "She ___ (watch) TV every evening.", "answers": ["watches"], "explanation_vi": "...", "explanation_en": "..." },
        { "type": "correct", "prompt": "She go to work by bike.", "answers": ["She goes to work by bike."], "explanation_vi": "...", "explanation_en": "..." },
        { "type": "correct", "prompt": "The sun rises in the east.", "already_correct": true, "answers": ["The sun rises in the east."], "explanation_vi": "Câu đã đúng: ...", "explanation_en": "..." },
        { "type": "transform", "prompt": "He plays tennis. (→ phủ định)", "answers": ["He doesn't play tennis."], "explanation_vi": "...", "explanation_en": "..." }
      ],
      "check": { "prompt": "He ___ football on Sundays.", "options": ["play", "playing", "plays", "is play"], "answer": 2 }
    }
  ]
}
```

Rules:
- `lessons` count = `lessons` in tiers.json; `slug` = "1", "2", "3" in order.
- Exercises, in this exact order: tier `a1a2` → 5 recognition, 5 fill, 5 correct, 5 transform (20). Other tiers → 8 recognition, 7 fill, 6 correct, 6 transform (27).
- `recognition`: 4 options, `answers` = one letter "A"–"D". Spread the correct letter across A–D.
- `fill`: prompt has `___` and a hint in brackets; `answers` = every acceptable fill (only the missing words).
- `correct`: a sentence with one mistake → `answers` = corrected full sentence(s). 1 of the correct items per lesson is already correct: `"already_correct": true` and `answers` = the prompt sentence.
- `transform`: instruction in brackets in Vietnamese, e.g. "(→ câu hỏi)", "(→ bị động)"; `answers` = every acceptable full sentence.
- Answers are compared after: lower case, trimmed, final punctuation removed, contractions expanded ("don't" = "do not"). So list only real alternatives (word order, synonyms), not contraction variants.
- `explanation_vi` short (≤ 1 sentence), plain Vietnamese; `explanation_en` its English version.
- `content_vi` / `content_en`: markdown, 2–3 sections `## A.`, `## B.`, (`## C.`). Each section: when to use it, an IELTS-style example, a structure table, a line `**Không nói:** ✗ wrong → ✓ right` (EN: `**Don't say:**`), `**Vì sao:** …` (EN: `**Why:**`), and the last section ends with `**Mẹo lấy band:** …` (EN: `**Band tip:**`). Keep each lesson ≤ 350 words per language.
- `check`: 1 multiple-choice question for the gap check (F5), different from the exercises; `answer` = index 0–3.
- Examples use IELTS topics (work, study, environment, technology, cities, health…), Vietnamese contexts welcome.

## Dictation — `dictation/<cefr>-<nn>-<slug>.json`

30 lessons: A1, A2, B1 × 10 (nn = 01–10). 8 sentences each.

```json
{
  "title": "At the market",
  "title_vi": "Ở chợ",
  "cefr": "A1",
  "topic": "shopping",
  "sentences": [
    { "text": "I go to the market every Saturday.", "blanks": [1, 4], "vi": "Tôi đi chợ mỗi thứ Bảy." }
  ]
}
```

- `topic`: one of family, education, work, health, environment, technology, travel, food, shopping, sports, home, society.
- Sentence length: A1 5–8 words, A2 7–11, B1 9–15. Natural spoken English (it is read by a text-to-speech voice).
- `blanks`: 2–5 indexes (0-based) of key words, counted on the words of `text` split by spaces with punctuation removed. Pick content words (nouns, verbs, numbers), not "the/a".
- Include a few whole numbers 0–100 written as digits ("10"), since learners may type "10" or "ten". Write times and other numbers in words ("seven thirty").
- `vi`: natural Vietnamese translation.

## Collocations — `vocab/collocations.json`

Array, 12 topics × 20 = 240 items: `{ "topic", "phrase", "meaning_vi", "example", "cefr" }` (cefr A1–B2). Useful for IELTS Writing/Speaking (e.g. "reduce pollution", "make a decision"). Phrases unique.

## Phrasal verbs — `vocab/phrasal-verbs.json`

Array, 8 particles (up, down, out, off, on, in, over, back) × 10 = 80:
`{ "phrase": "carry out", "verb": "carry", "particle": "out", "topic": "work" | null, "pattern": "carry out sth", "type": "separable|inseparable|intransitive", "register": "writing_ok|speaking_only", "formal_alt": "conduct" | null, "band": 6.0, "senses": [{ "definition_en", "meaning_vi", "example" }], "freq_rank": 1 }`
- `speaking_only` needs `formal_alt` (formal word to use in writing). `freq_rank` 1 = most common within the particle.

## Ideas — `vocab/ideas.json`

Array, 2 topics (education, environment) × 8 ideas, ≥ 3 per side:
`{ "topic", "side": "for|against", "claim", "reason", "example", "explanation_vi", "band": 6.5, "use_for": ["w2", "s3"] }`
- Writing Task 2 style argument. Example question per topic is up to you; keep claims general enough to fit several questions.
