# Word groups and dictionary entries — file format (F9)

Spec: [F9-word-groups.md](../../../docs/specs/sprint-3/F9-word-groups.md). Table columns: [db-content.md](../../../docs/specs/architecture/db-content.md).

All text is original, written by Claude in learner's-dictionary style (`source: "original"`). Never copy or paraphrase closely from
Oxford, Cambridge, Longman, Collins or Merriam-Webster. UK IPA comes from Wiktionary (CC BY-SA) when `plan-batch` found it; otherwise write it.

One batch = one name (`pilot`, `a2-env-01`, …) = two files, ≤ 50 words:

- `entries/<batch>.jsonl` — one line per (lemma, pos) entry.
- `groups/<batch>.jsonl` — one line per group (6–8 words). Every group word needs an entry in some entries file.

Plus, shared by all batches: `roots/<name>.jsonl` — one line per word root (see [Root line](#root-line-v2)).

**Format v2** (2026-11-19, matches the S3 mockup `docs/specs/design/demo/js/screens/s3-vocab.js`) adds fields to entries and groups. Old fields keep their meaning.
A group line that has `type` is a **v2 group** (all v2 fields required, checked); a line without `type` is a legacy group (checked as before, e.g. the `pilot-*` batches before they were rewritten).
Words come from the words table = `content/vocab/a1-b1.jsonl` (A1–B1, CEFR-J) + `b2.jsonl` (B2, CEFR-J) + `extra.jsonl` (curated extras, see [content/vocab/README.md](../../vocab/README.md)).

## Workflow

```bash
# 1. Pick candidate words + fetch UK IPA → brief for the writer (content/vocab/batches/<batch>.md)
node content/scripts/word-groups/plan-batch.mjs --batch a2-env-01 --cefr A2 --topics environment,travel
#    or for a fixed list:  --words rain:noun,cloudy:adjective,...
# 2. Write entries/<batch>.jsonl and groups/<batch>.jsonl from the brief (Claude).
# 3. Check (exit 1 on any error). No file arguments = all batches (also checks duplicates across batches).
node content/scripts/word-groups/validate.mjs
# 4. Load into the Content DB (runs the validator first; words must already be seeded by seed-s3.mjs).
node content/scripts/word-groups/seed.mjs [--cloud]
# 5. Readable Markdown for review
node content/scripts/word-groups/print-group.mjs --batch pilot-a2,pilot-b1 --out docs/specs/sprint-3/design/word-groups-pilot.md
```

## Entry line

```json
{
  "lemma": "pollute", "pos": "verb", "cefr": "B1",
  "ipa_uk": "/pəˈluːt/", "ipa_us": "/pəˈlut/",
  "forms": [],
  "senses": [
    {
      "definition_en": "to make air, water or land dirty and harmful to people, animals and plants",
      "meaning_vi": "làm ô nhiễm",
      "pattern": "pollute sth (with sth)",
      "register": null,
      "examples": [
        { "en": "Factories along the river pollute the water with chemicals.", "vi": "Các nhà máy dọc sông làm ô nhiễm nguồn nước bằng hoá chất." },
        { "en": "Motorbikes are one of the main things polluting the air in Hanoi.", "vi": "Xe máy là một trong những thứ chính gây ô nhiễm không khí ở Hà Nội." }
      ]
    }
  ],
  "collocations": ["heavily polluted", "pollute the air", "pollute rivers"],
  "family": [{ "word": "pollution", "pos": "noun" }, { "word": "polluted", "pos": "adjective" }, { "word": "pollutant", "pos": "noun" }],
  "synonyms": [{ "word": "contaminate", "note_vi": "hẹp hơn: dùng cho chất độc, vi khuẩn làm bẩn thứ gì đó" }],
  "antonyms": ["purify"],
  "mistakes_vi": [{ "wrong": "pollute environment", "right": "pollute the environment", "note_vi": "environment chỉ môi trường sống chung → cần the" }],
  "ielts_tip": "Writing Task 2 chủ đề môi trường: dùng bị động \"be heavily polluted\" để mô tả hiện trạng."
}
```

| Field | Rule |
| --- | --- |
| `lemma`, `pos`, `cefr` | Exactly as in the words table (`content/vocab/a1-b1.jsonl`). 1 entry = 1 (lemma, pos). |
| `ipa_uk`, `ipa_us` | `/…/`, one house style (learner's-dictionary notation) for every batch, checked by the validator: `r` (not ɹ), `e` (not ɛ), `tʃ dʒ` without tie bar, no syllable dots, brackets or diacritics, schwa written out (`/ˈveɪʃən/`, `/ˈdɪdʒɪtəl/`). UK = RP, non-rhotic (`/stɔːm/`), `əʊ`, `ɜː`. US = General American with long vowels marked (`/hiːt/`, `/ˈɑːrmi/`, `/ɝːn/`), `ɚ`, `oʊ`. |
| `forms` | Optional. Irregular forms only (`went`, `gone`, `children`); regular -s/-ed/-ing/-er/-est are known to the validator. |
| `senses` | 1–3, most common first. Only the senses a B1–B2 IELTS learner needs. |
| `definition_en` | ≤ 20 words, simple defining vocabulary, no final full stop. Verbs start with "to …", countable nouns with "a/an …". Never use the headword in its own definition. |
| `meaning_vi` | Short Vietnamese equivalent(s), comma separated. |
| `pattern` | How the word is used (`pollute sth (with sth)`, `be interested in sth/doing sth`, `a ~ of sth`). Required for verbs and adjectives; `null` allowed for others. |
| `register` | `null` (neutral) or `formal` · `informal` · `academic` · `spoken`. |
| `examples` | Exactly 2 per sense. Each `en` contains the headword or a form of it, ≤ 20 words, natural, IELTS topics (Vietnamese settings welcome); `vi` = natural translation. |
| `collocations` | 2–6 common combinations, each containing a form of the headword. |
| `family` | Other members of the word family (may be empty). |
| `synonyms` | 0–3 `{ word, note_vi }`; the note says how it differs. |
| `antonyms` | 0–3 words. |
| `mistakes_vi` | 1–2 typical mistakes of Vietnamese learners `{ wrong, right, note_vi }`. |
| `ielts_tip` | 1 Vietnamese sentence: where/how to use it in IELTS. |
| `parts` | v2, optional (required for words of a `root` group). How the word is built: `[{ "text": "sus", "kind": "affix", "gloss_vi": "dưới (dạng của sub-)" }, { "text": "pend", "kind": "root", "gloss_vi": "treo" }]`. `kind` = `root` (the highlighted root) or `affix` (prefix/suffix). Texts joined = the lemma (a silent final `e` may be left out of the last part). A root part's `text` is one of the root's `forms` (`pend`/`pens`). |
| `why_vi` | v2, optional (required with `parts`). 1–2 Vietnamese sentences: **why** the word has this meaning (parts + image). Write what you are sure of; if only a memory aid, set `memo_vi`. |
| `memo_vi` | v2, optional. Set (non-empty) when the origin is only a memory aid, not sure etymology; the app shows "Mẹo nhớ: … không chắc là từ nguyên". |
| `core` | v2, optional boolean. `true` = ★ core word to learn; `false` = "recognise when reading". Default `true`. |
| `idea_vi`, `scene_vi`, `take_vi` | v2, optional. "Nhớ nhanh" (1 line: the idea), "Cảnh" (1 line: a picture to imagine), "Ghi nhớ" (1 line: the takeaway shown on the yellow box). |

## Group line

```json
{
  "slug": "b1-environment-pollution",
  "title_en": "Causing pollution", "title_vi": "Gây ô nhiễm",
  "cefr": "B1", "topic": "environment",
  "words": ["pollute:verb", "waste:noun", "chemical:noun", "smoke:noun", "harmful:adjective", "dirty:adjective"],
  "passage_en": "… factories [[pollute]] the river … The [[smoke|smoke]] … [[chemicals|chemical]] …",
  "passage_vi": "…",
  "contrast": [{ "word": "dirty", "note_vi": "…", "example_en": "…" }]
}
```

| Field | Rule |
| --- | --- |
| `slug` | `<cefr>-<topic>-<english-kebab>`, unique across all batches. |
| `cefr` | Level of the group; its words are at this level or below. |
| `topic` | One of family, education, work, health, environment, technology, travel, food, shopping, sports, home, society, or `general` (no single theme: root groups, and family/collocation/synonym groups across themes). |
| `words` | 6–8 `lemma:pos`, from the words table; a word belongs to only one group. Same theme + a meaning cluster or a word family. |
| `passage_en` | 80–120 words, a natural short text (story, email, blog, report). Uses every group word at least once, each marked `[[surface|lemma]]` (or `[[lemma]]` when the surface is the lemma). Surface = the lemma or one of its forms. |
| `passage_vi` | Natural Vietnamese translation, no marks. |
| `contrast` | `null`, or 2–4 rows telling near-synonyms in the group apart; `word` is a group lemma. |

`sort_order` is not written by hand: the seed orders groups A2 → B1 → B2 → C1 and interleaves topics within a level.
Group ids come from the slug, word ids from (lemma, pos), so reruns update rows instead of adding new ones.

## v2 group fields

```json
{
  "slug": "b2-general-root-pend-hang", "type": "root", "root": "pend", "part": "1/2", "minutes": 8,
  "title_en": "Root -pend-: hanging", "title_vi": "Gốc -pend-: treo", "cefr": "B2", "topic": "general",
  "words": ["pending:adjective", "suspend:verb"],
  "hook_vi": "Vì sao \"depend\" (phụ thuộc), \"suspend\" (đình chỉ) và \"pendant\" (mặt dây chuyền) lại nghe như người nhà?",
  "link_vi": "Cả sáu từ cùng có hình ảnh một vật treo lơ lửng. …",
  "diagram": null,
  "passage_en": "…", "passage_vi": "…",
  "contrast": { "title_vi": "Ba từ về tiền", "rows": [{ "label": "expense", "note_vi": "từng khoản chi, đếm được", "example_en": "Rent is my biggest expense." }] },
  "exercises": {
    "fill":   { "q": "My visa application is still ___, so I cannot book a flight yet.", "options": ["pending", "pendant", "suspension"], "answer": 0, "why_vi": "…" },
    "coll":   { "q": "Chọn câu đúng:", "options": ["It depends on the weather.", "It depends of the weather.", "It depends to the weather."], "answer": 0, "why_vi": "…" },
    "form":   { "kind_vi": "Đổi dạng từ", "q": "The ___ of the train service lasted three days. (suspend)", "options": ["suspension", "suspended", "suspender"], "answer": 0, "why_vi": "…" },
    "listen": { "say": "pendulum", "hint_vi": "Nghe rồi gõ lại từ (con lắc đồng hồ).", "answer": "pendulum" },
    "recall": { "q": "Hình ảnh chung của cả nhóm -pend- này là gì?", "options": ["…", "…", "…"], "answer": 0, "why_vi": "…" },
    "write":  { "prompt_vi": "Viết 1 câu về một việc đang chờ xử lý của bạn, dùng ít nhất 2 từ của nhóm." }
  }
}
```

| Field | Rule |
| --- | --- |
| `type` | `root` (gốc từ) · `topic` · `family` (họ từ) · `collocation` · `synonym`. Presence of `type` = v2 group. |
| `root`, `part` | `root` groups only: `root` = id in `roots/*.jsonl`, `part` = `"1/2"` (a root with many words is split into groups). Other types: absent. |
| `minutes` | Optional int 3–15, estimated study time. |
| `hook_vi` | The opening question, 1 sentence ending with `?`, naming 2–3 group words. |
| `link_vi` | 1–2 sentences: what makes the group one group (the single reason it is together). |
| `words` | As before. Types: `root` = words sharing the root (≥ 4 have a root part), `topic` = one theme, `family` = one stem + its derived forms, `collocation` = the 6–8 key **nouns** (objects) of the phrases, `synonym` = near-synonyms. |
| `diagram` | By type — `root`: `null`. `topic`: `{ "kind": "buckets", "buckets": [{ "label_vi": "Cái bị bỏ đi", "words": ["waste", "rubbish"] }] }` (2–4 buckets; every group lemma in exactly one). `family`: `{ "kind": "family", "base": "pollute", "forms": [{ "suffix": "-ion", "word": "pollution", "pos": "noun", "gloss_vi": "tình trạng" }] }` (`base` and each `word` are group lemmas). `collocation`: `{ "kind": "verbs", "rows": [{ "verb": "make", "gist_vi": "tạo ra", "phrases": ["make a decision", "make progress"] }] }` (2–4 rows; each phrase contains a group word). `synonym`: `{ "kind": "scale", "items": [{ "word": "grow", "level": 1, "gloss_vi": "từ từ, tự nhiên" }] }` (`level` 1–5 = strength/speed; `word` a group lemma, each lemma once). |
| `passage_en` | As before. For `collocation` groups a mark may be a phrase containing a form of the lemma: `[[make a decision\|decision]]`. |
| `contrast` | `null`, or the old list `[{ word, note_vi, example_en }]`, or v2 `{ "title_vi", "rows": [{ "label", "note_vi", "example_en" }] }` with 2–4 rows (`label` = a word or an ending such as `-ion`; `example_en` marks nothing). |
| `exercises` | Object with exactly `fill`, `coll`, `form`, `listen`, `recall`, `write`. |

Exercises (all `why_vi` = 1–2 Vietnamese sentences saying why the answer is right and what trips people up):

| Exercise | Fields and checks |
| --- | --- |
| `fill` | `q` (English, contains `___` once), `options` (3 distinct strings), `answer` (index of the correct option), `why_vi`. The correct option is a form of a group word. Distractors may be other group words (best) or look-alikes. |
| `coll` | `q` (e.g. "Chọn câu đúng:"), `options` (3 distinct: 1 correct phrase or sentence, 2 typical learner errors), `answer`, `why_vi`. The correct option contains a form of a group word. |
| `form` | `kind_vi` (a label: "Đổi dạng từ", "Chọn giới từ đúng", "Đoán nghĩa từ cấu tạo", …), `q`, `options` (3 distinct), `answer`, `why_vi`. If `q` has `___`, the correct option is a form of a group word. |
| `listen` | `say` (text read aloud; contains a form of a group word), `hint_vi`, `answer` (the word to type; a form of a group word, occurs in `say`). |
| `recall` | `q`, `options` (3 distinct), `answer`, `why_vi`. A summary question: the shared image of the group, the ending of a family, the scale of a synonym set. |
| `write` | `prompt_vi` only (1 Vietnamese sentence asking for 1 sentence that uses ≥ 2 group words; the app counts the words). |

Answers are stored as an index; the app shuffles the options when showing them, so do not try to hide the answer by position.

## Root line (v2)

`roots/<name>.jsonl` — one line per word root. Root groups point to it with `root`.

```json
{
  "id": "pend", "form": "-pend-", "alt": "-pens-", "forms": ["pend", "pens"],
  "meaning_vi": "treo · cân · trả", "cefr": "B2",
  "origin_note_vi": "Gốc Latin: pendere = treo, cân; pensare = cân nhắc. Tiền tố, hậu tố và nghĩa \"vì sao\" do Claude tự viết cho người học.",
  "table": ["pending:adjective", "expense:noun", "pendant:noun"],
  "affixes": [{ "text": "sus- (sub-)", "gloss_vi": "dưới" }, { "text": "-ion / -ation", "gloss_vi": "sự …" }],
  "groups": ["b2-general-root-pend-hang", "b2-general-root-pend-weigh"]
}
```

| Field | Rule |
| --- | --- |
| `id` | Lower-case letters, unique; also the key of `word_roots.slug`. |
| `form`, `alt` | The root as shown (`-pend-`); `alt` = the other spelling (`-pens-`) or `""`. |
| `forms` | Plain lower-case spellings (`pend`, `pens`); a `root` part in an entry must be one of them. |
| `meaning_vi` | Short meaning(s), `·` separated. |
| `cefr` | Level where the root first becomes useful (the lowest level of its main words). |
| `origin_note_vi` | 1–2 sentences: language and original meaning, plus the note that parts are written for learners. |
| `table` | The overview table, in display order (2 columns × n rows): `lemma:pos`, all in the words table (an entry is not required). |
| `affixes` | The prefixes/suffixes that appear in the table: `{ text, gloss_vi }`. |
| `groups` | Slugs of the root groups (a root with 14 words = 2 groups). Unknown slugs are only warned about until the groups are written. |

Roots with only a plan so far (no groups yet) are fine: `groups: []`.

## Word lists: `b2.jsonl` and `extra.jsonl`

`content/vocab/b2.jsonl` = CEFR-J B2 rows (`node content/scripts/build-b2.mjs`, same row shape as `a1-b1.jsonl`, no definition/example yet; the entry written for a group fills them). `content/vocab/extra.jsonl` = hand-picked words that are not in CEFR-J (C1 words for root groups, word-family members, IELTS topic words), same row shape, `sources: ["curated"]`. Both are loaded by `validate.mjs`, `seed.mjs` and `seed-s3.mjs`.

## Batch plan: `content/vocab/batches/plan-v2.md`

The list of ~400 groups (slug, type, level, topic, 6–8 `lemma:pos`). Format and rules at the top of that file; `node content/scripts/word-groups/check-plan.mjs` checks it (words exist, none used twice, 6–8 per group, slug pattern, part sizes). A content worker takes one part (`a2`, `b1a`, `b1b`, `b2`) and writes `entries/<part>-NN.jsonl` + `groups/<part>-NN.jsonl` in batches of ≤ 50 words.
