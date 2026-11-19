# Word groups and dictionary entries — file format (F9)

Spec: [F9-word-groups.md](../../../docs/specs/sprint-3/F9-word-groups.md). Table columns: [db-content.md](../../../docs/specs/architecture/db-content.md).

All text is original, written by Claude in learner's-dictionary style (`source: "original"`). Never copy or paraphrase closely from
Oxford, Cambridge, Longman, Collins or Merriam-Webster. UK IPA comes from Wiktionary (CC BY-SA) when `plan-batch` found it; otherwise write it.

One batch = one name (`pilot`, `a2-env-01`, …) = two files, ≤ 50 words:

- `entries/<batch>.jsonl` — one line per (lemma, pos) entry.
- `groups/<batch>.jsonl` — one line per group (6–8 words). Every group word needs an entry in some entries file.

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
| `topic` | One of family, education, work, health, environment, technology, travel, food, shopping, sports, home, society. |
| `words` | 6–8 `lemma:pos`, from the words table; a word belongs to only one group. Same theme + a meaning cluster or a word family. |
| `passage_en` | 80–120 words, a natural short text (story, email, blog, report). Uses every group word at least once, each marked `[[surface|lemma]]` (or `[[lemma]]` when the surface is the lemma). Surface = the lemma or one of its forms. |
| `passage_vi` | Natural Vietnamese translation, no marks. |
| `contrast` | `null`, or 2–4 rows telling near-synonyms in the group apart; `word` is a group lemma. |

`sort_order` is not written by hand: the seed orders groups A2 → B1 → B2 → C1 and interleaves topics within a level.
Group ids come from the slug, word ids from (lemma, pos), so reruns update rows instead of adding new ones.
