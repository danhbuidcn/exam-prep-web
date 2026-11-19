# A1-B2 vocabulary dataset

`a1-b1.jsonl`: 5,021 rows, one per (headword, pos). Built by `../scripts/build-vocab.py` from `raw/` (fetch with `../scripts/fetch-vocab.sh`).

```
python3 -I scripts/build-vocab.py [--skip-kaikki] [--kaikki-budget SECONDS]   # run from content/
```

Kaikki per-word files are fetched in parallel (~8 min) and cached in `raw/kaikki-extract.jsonl` (resumable, gitignored). `--skip-kaikki` = CMUdict IPA only, no definitions.

## B2 and extra words (F9 v2)

- `b2.jsonl`: 2,778 rows, the CEFR-J **B2** headwords (same file `raw/cefrj-vocabulary-profile-1.5.csv`, same licence and citation as A1–B1, see below). Same row shape as `a1-b1.jsonl`; no definition, example or Vietnamese yet (the entry written for a word group fills them). Built by `python3 -I scripts/build-b2.py` (run from `content/`; a word already in `a1-b1.jsonl` is skipped). `ipa_us` from CMUdict where available.
- `extra.jsonl`: words that CEFR-J does not list but a word group needs (C1 words of a word root such as `pendant`, members of a word family such as `polluter`, a few IELTS topic words). Picked by hand, `cefr` set by the editor's judgment, `sources: ["curated"]`, no third-party text. Same row shape.
- The words table used by `word-groups/validate.mjs`, `word-groups/seed.mjs` and `seed-s3.mjs` = `a1-b1(.vi).jsonl` + `b2.jsonl` + `extra.jsonl`. Counts: A1 1,164 · A2 1,411 · B1 2,446 · B2 2,778 · extra: see `wc -l extra.jsonl`.
- CEFR-J also publishes C1/C2 lists (Octanove, CC BY-SA 4.0); not used yet.

Dictionary-style entries and word groups (F9) are written on top of this table: [word-groups-format.md](../seed/vocab/word-groups-format.md). Batch briefs from `plan-batch.mjs` go to `batches/`.

## Fields

`word`, `pos`, `cefr` (A1|A2|B1, CEFR-J), `variants` (other spellings, e.g. `aeroplane`), `ngsl_rank`, `ipa_us`, `definition_en`, `example_en`, `tatoeba_id`, `meaning_vi` (null), `topic` (null), `sources`.

## Counts and coverage

| Level | Rows |
|---|---|
| A1 | 1,164 |
| A2 | 1,411 |
| B1 | 2,446 |
| Total | 5,021 |

| Field | Filled | % |
|---|---|---|
| ipa_us | 5,012 | 99.8 (4,724 Wiktionary, 288 CMUdict) |
| definition_en | 4,615 | 91.9 |
| example_en | 4,918 | 97.9 (4,885 Tatoeba, 33 Wiktionary) |
| ngsl_rank | 2,934 | 58.4 (NGSL is lemma-only, 2.8k words) |
| meaning_vi, topic | 0 | 0 (see [TODO-vi.md](TODO-vi.md)) |

## Known limits

- Tatoeba examples are matched by surface form (word, plus -s/-ed/-ing); there is no POS check, so a verb row may get a noun-use sentence (e.g. `leap` → "leap year").
- `definition_en` is the first plain Wiktionary sense, not necessarily the CEFR-J sense; some are fragments ("A gemstone made from this mineral."). Review before showing to learners.
- `ipa_us` from Wiktionary is General American; CMUdict fallback is an ARPAbet→IPA mapping (stress placement approximate).

## Licenses and required attribution

- **CEFR-J Vocabulary Profile** (v1.5 via openlanguageprofiles/olp-en-cefrj): © Tono Laboratory, TUFS. Attribution: "CEFR-J Wordlist Version 1.6. Compiled by Yukio Tono, Tokyo University of Foreign Studies. Retrieved from http://www.cefr-j.org/download.html". Free for research and commercial use with citation. Data used here is the 1.5 CSV; update the version in the citation if switching to 1.6.
- **NGSL 1.2**: Browne, C., Culligan, B., & Phillips, J. New General Service List, newgeneralservicelist.com. CC BY-SA 4.0.
- **Wiktionary (via kaikki.org / Wiktextract)**: IPA, definitions, a few examples. CC BY-SA 4.0 (and GFDL); source https://en.wiktionary.org, extraction by https://kaikki.org. This derived file is therefore distributed under CC BY-SA 4.0.
- **Tatoeba**: example sentences, CC BY 2.0 FR (some CC0). Attribution: "Sentences from Tatoeba.org, CC BY 2.0 FR"; each row's `tatoeba_id` resolves at `https://tatoeba.org/en/sentences/show/<id>` (shows author).
- **CMUdict**: © 1993-2015 Carnegie Mellon University, BSD-style license. Used for the IPA fallback.

## Spot check (10 random rows, seed 11)

| word | pos | cefr | ipa_us | definition_en | example_en | tatoeba_id |
|---|---|---|---|---|---|---|
| inhale | verb | B1 | /ɪnˈheɪl/ | To draw air into the lungs, through the nose or mouth by action of the diaphragm. | Don't inhale directly from the bottle containing benzene. | 3276284 |
| smell | verb | B1 | /smɛl/ | To sense a smell or smells. | The smell of roses hung in the air. | 35081 |
| leap | verb | B1 | /ˈliːp/ | To pass over by a leap or jump. | How many days does a leap year have? | 1454069 |
| inform | verb | B1 | /ɪnˈfoɹm/ | To communicate knowledge to. | You must inform your superior of the results. | 16600 |
| permit | verb | B1 | /pɚˈmɪt/ | To allow (something) to happen, to give permission for. | You can't enter the building without a permit. | 19379 |
| touch | verb | B1 | /tʌt͡ʃ/ | To make physical contact with; to bring the hand, finger or other part of the body into contact with. | A bear will not touch a dead body. | 18078 |
| drugstore | noun | A2 | /ˈdɹʌɡ.stoɹ/ | Synonym of pharmacy, especially a small standalone general store which includes a pharmacy. | Tom lives across the street from a drugstore. | 8349145 |
| diamond | noun | A2 | /ˈdaɪ.ə.mənd/ | A gemstone made from this mineral. | The diamond was set in a gold ring. | 41241 |
| pocket money | noun | B1 | /ˈpɑkət ˈmʌni/ | A small sum of money given to a child, by a parent or guardian; an allowance | (none) | (none) |
| match | verb | B1 | /mæt͡ʃ/ | To agree; to be equal; to correspond. | No one can match her in speaking French. | 34145 |
