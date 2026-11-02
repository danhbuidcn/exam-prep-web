#!/usr/bin/env bash
# Re-download raw vocabulary sources into content/vocab/raw/. Files >20 MB are gitignored.
set -euo pipefail
cd "$(dirname "$0")/../vocab/raw"

get() { # url out
  echo "fetch $2"
  curl -fsSL --retry 3 -o "$2" "$1"
}

get https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv cefrj-vocabulary-profile-1.5.csv
get https://www.newgeneralservicelist.com/s/NGSL_12_stats.csv ngsl.csv
get https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict cmudict.dict
get https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2 eng_sentences.tsv.bz2  # ~25 MB, gitignored

# kaikki (Wiktionary) per-word files are fetched and compacted by build-vocab.py
# into raw/kaikki-extract.jsonl (resumable cache; delete it to refetch).
echo "done; next: python3 -I ../../scripts/build-vocab.py"
