#!/usr/bin/env python3
"""Build content/vocab/b2.jsonl: the CEFR-J B2 rows, same row shape as a1-b1.jsonl.

Inputs (content/vocab/raw/, see fetch-vocab.sh): cefrj-vocabulary-profile-1.5.csv, ngsl.csv, cmudict.dict.
No definition / example / Vietnamese yet: the entry written for a word group fills those (word-groups-format.md).
Usage: python3 -I scripts/build-b2.py   (run from content/; stdlib only)
"""
import csv
import importlib.util
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("build_vocab", HERE / "build-vocab.py")
bv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bv)

OUT = bv.ROOT / "vocab" / "b2.jsonl"


def main():
    ngsl, cmu = bv.load_ngsl(), bv.load_cmudict()
    taken = {(json.loads(l)["word"], json.loads(l)["pos"]) for l in open(bv.ROOT / "vocab" / "a1-b1.jsonl", encoding="utf-8")}
    rows = {}
    with open(bv.RAW / "cefrj-vocabulary-profile-1.5.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["CEFR"].strip() != "B2":
                continue
            variants = [v.strip() for v in row["headword"].split("/") if v.strip()]
            key = (variants[0], row["pos"].strip())
            if key in taken or key in rows:
                continue
            word = key[0]
            rows[key] = {
                "word": word, "pos": key[1], "cefr": "B2", "variants": variants[1:], "ngsl_rank": ngsl.get(word.lower()),
                "ipa_us": bv.cmu_ipa(word, cmu), "definition_en": None, "example_en": None, "tatoeba_id": None,
                "meaning_vi": None, "topic": None, "sources": ["cefr-j", "cmudict"] if bv.cmu_ipa(word, cmu) else ["cefr-j"],
            }
    ordered = sorted(rows.values(), key=lambda r: (r["word"].lower(), r["pos"]))
    OUT.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in ordered), encoding="utf-8")
    print(f"{len(ordered)} B2 rows -> {OUT}")


if __name__ == "__main__":
    main()
