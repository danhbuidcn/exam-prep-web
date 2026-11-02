#!/usr/bin/env python3
"""Build content/vocab/a1-b1.jsonl from CEFR-J, NGSL, CMUdict, Tatoeba and kaikki (Wiktionary).

Inputs (content/vocab/raw/, see fetch-vocab.sh):
  cefrj-vocabulary-profile-1.5.csv  ngsl.csv  cmudict.dict  eng_sentences.tsv.bz2
Cache written by this script:
  raw/kaikki-extract.jsonl  compact per-(word,pos) data pulled from kaikki per-word files

Usage: build-vocab.py [--skip-kaikki] [--kaikki-budget SECONDS]   (stdlib only)
"""
import argparse
import bz2
import csv
import json
import os
import random
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "vocab" / "raw"
OUT = ROOT / "vocab" / "a1-b1.jsonl"
KAIKKI_CACHE = RAW / "kaikki-extract.jsonl"
KAIKKI_URL = "https://kaikki.org/dictionary/English/meaning/"
LEVELS = ("A1", "A2", "B1")
MAX_EXAMPLE_WORDS = 15

POS_MAP = {  # CEFR-J pos -> kaikki pos
    "noun": "noun", "verb": "verb", "adjective": "adj", "adverb": "adv",
    "preposition": "prep", "conjunction": "conj", "pronoun": "pron",
    "determiner": "det", "interjection": "intj", "number": "num",
    "modal auxiliary": "verb", "be-verb": "verb", "do-verb": "verb",
    "have-verb": "verb", "infinitive-to": "particle",
}

ARPA_IPA = {
    "AA": "ɑ", "AE": "æ", "AH": "ʌ", "AO": "ɔ", "AW": "aʊ", "AY": "aɪ", "B": "b",
    "CH": "tʃ", "D": "d", "DH": "ð", "EH": "ɛ", "ER": "ɝ", "EY": "eɪ", "F": "f",
    "G": "ɡ", "HH": "h", "IH": "ɪ", "IY": "i", "JH": "dʒ", "K": "k", "L": "l",
    "M": "m", "N": "n", "NG": "ŋ", "OW": "oʊ", "OY": "ɔɪ", "P": "p", "R": "ɹ",
    "S": "s", "SH": "ʃ", "T": "t", "TH": "θ", "UH": "ʊ", "UW": "u", "V": "v",
    "W": "w", "Y": "j", "Z": "z", "ZH": "ʒ",
}


# ---------- loaders ----------

def load_cefrj():
    """(word, pos) -> {cefr, variants}; lowest level wins for duplicates."""
    entries = {}
    with open(RAW / "cefrj-vocabulary-profile-1.5.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            level = row["CEFR"].strip()
            if level not in LEVELS:
                continue
            variants = [v.strip() for v in row["headword"].split("/") if v.strip()]
            key = (variants[0], row["pos"].strip())
            if key not in entries or LEVELS.index(level) < LEVELS.index(entries[key]["cefr"]):
                entries[key] = {"cefr": level, "variants": variants}
    return entries


def load_ngsl():
    ranks = {}
    with open(RAW / "ngsl.csv", newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            ranks.setdefault(row["Lemma"].strip().lower(), int(row["SFI Rank"]))
    return ranks


def load_cmudict():
    d = {}
    with open(RAW / "cmudict.dict", encoding="latin-1") as f:
        for line in f:
            parts = line.split()
            if not parts or parts[0].startswith(";"):
                continue
            if re.search(r"\(\d+\)$", parts[0]):
                continue  # keep first pronunciation only
            d[parts[0]] = parts[1:]
    return d


def arpa_to_ipa(phones):
    out, stress_mark = [], {"1": "ˈ", "2": "ˌ"}
    for p in phones:
        m = re.match(r"([A-Z]+)(\d?)$", p)
        if not m:
            return None
        base, stress = m.groups()
        ipa = ARPA_IPA.get(base)
        if ipa is None:
            return None
        if base == "AH":
            ipa = "ə" if stress == "0" else "ʌ"
        elif base == "ER" and stress == "0":
            ipa = "ɚ"
        # stress goes before the syllable's onset; approximate: before the vowel's onset consonants
        if stress in stress_mark and base in {"AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"}:
            # move mark before preceding consonants of this syllable
            j = len(out)
            while j > 0 and out[j - 1] not in ("|",) and not _is_vowel_ipa(out[j - 1]) and out[j - 1] not in ("ˈ", "ˌ"):
                j -= 1
            out.insert(j, stress_mark[stress])
        out.append(ipa)
    return "".join(out).replace("|", "")


def _is_vowel_ipa(s):
    return s[0] in "ɑæʌɔaɛɝeɪiouʊəɚ"


def cmu_ipa(word, cmu):
    parts = re.split(r"[ \-]", word.lower())
    ipas = []
    for p in parts:
        p = p.strip(".")
        if p not in cmu:
            return None
        ipa = arpa_to_ipa(cmu[p])
        if ipa is None:
            return None
        ipas.append(ipa)
    return "/" + " ".join(ipas) + "/"


# ---------- kaikki ----------

def kaikki_path(word):
    c = word[0]
    p2 = word[:2] if len(word) > 1 else word + "_"
    return [f"{c}/{p2}/{word}", f"{c}/{word}/{word}"] if len(word) == 1 else [f"{c}/{p2}/{word}"]


def kaikki_fetch_word(word):
    """Return list of compact entries {word,pos,ipa_us,senses[]} or None on miss."""
    for p in kaikki_path(word):
        url = KAIKKI_URL + "/".join(urllib.parse.quote(x) for x in p.split("/")) + ".jsonl"
        for attempt in range(3):
            try:
                with urllib.request.urlopen(url, timeout=40) as r:
                    return [compact(json.loads(l)) for l in r.read().decode("utf-8").splitlines() if l.strip()]
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    break
                time.sleep(1 + attempt)
            except Exception:
                time.sleep(1 + attempt)
    return None


def compact(d):
    ipa = None
    for s in d.get("sounds", []):
        if "ipa" not in s:
            continue
        tags = set(s.get("tags", []))
        if tags & {"General-American", "US", "American"}:
            ipa = s["ipa"]
            break
    if ipa is None:  # untagged IPA is usually the general one
        for s in d.get("sounds", []):
            if "ipa" in s and not s.get("tags"):
                ipa = s["ipa"]
                break
    senses = []
    for sense in d.get("senses", []):
        gl = sense.get("glosses") or []
        if not gl or len(senses) >= 6:
            continue
        ex = next((e["text"] for e in sense.get("examples", [])
                   if e.get("text") and len(e["text"].split()) <= MAX_EXAMPLE_WORDS and e.get("type") != "quotation"), None)
        senses.append({"gloss": gl[-1] if len(gl) > 1 and len(gl[-1]) < 120 else gl[0],
                       "tags": sense.get("tags", []), "example": ex})
    return {"word": d.get("word"), "pos": d.get("pos"), "ipa_us": ipa, "senses": senses}


SKIP_TAGS = {"form-of", "alt-of", "obsolete", "archaic", "rare", "dated", "informal", "slang",
             "figuratively", "vulgar", "offensive", "nonstandard", "dialectal", "uncommon", "derogatory"}


def pick_sense(k):
    """First plain, general sense: skip form-of/marked senses and glosses too short or meta ('As a ...')."""
    good = [s for s in k.get("senses", [])
            if not set(s["tags"]) & SKIP_TAGS
            and not re.search(r"\b(plural|past tense|participle|alternative|misspelling|form) of\b", s["gloss"], re.I)]
    for s in good:
        if len(s["gloss"]) >= 12 and not re.match(r"As an? ", s["gloss"]):
            return s
    return good[0] if good else None


def shorten(g):
    if not g:
        return None
    g = re.sub(r"\s+", " ", g).strip()
    if len(g) > 120:
        clause = re.split(r"[;,]\s|(?<=\.)\s", g)[0]
        g = clause if 30 <= len(clause) <= 120 else g[:117].rsplit(" ", 1)[0] + "..."
    return g


def run_kaikki(words, budget):
    cache = {}
    done = set()
    if KAIKKI_CACHE.exists():
        for line in KAIKKI_CACHE.read_text(encoding="utf-8").splitlines():
            r = json.loads(line)
            done.add(r["query"])
            for e in r.get("entries") or []:
                cache[(e["word"], e["pos"])] = e
    todo = [w for w in words if w not in done]
    print(f"kaikki: {len(done)} cached, {len(todo)} to fetch (budget {budget}s)", file=sys.stderr)
    deadline = time.time() + budget
    lock = threading.Lock()
    n = [0]
    with open(KAIKKI_CACHE, "a", encoding="utf-8") as out:
        def job(w):
            if time.time() > deadline:
                return
            entries = kaikki_fetch_word(w)
            with lock:
                out.write(json.dumps({"query": w, "entries": entries}, ensure_ascii=False) + "\n")
                out.flush()
                n[0] += 1
                if n[0] % 250 == 0:
                    print(f"  kaikki {n[0]}/{len(todo)}", file=sys.stderr)
                for e in entries or []:
                    cache[(e["word"], e["pos"])] = e
        with ThreadPoolExecutor(max_workers=32) as ex:
            list(ex.map(job, todo))
    skipped = len(todo) - n[0]
    if skipped:
        print(f"kaikki: budget hit, {skipped} words not fetched (re-run to resume)", file=sys.stderr)
    return cache


# ---------- tatoeba ----------

TOKEN_RE = re.compile(r"[A-Za-z']+")


def load_tatoeba(wanted):
    """word(lowercase surface form) -> list of (id, text) candidates, only for wanted forms."""
    cand = {}
    with bz2.open(RAW / "eng_sentences.tsv.bz2", "rt", encoding="utf-8") as f:
        for line in f:
            try:
                sid, _, text = line.rstrip("\n").split("\t")
            except ValueError:
                continue
            tokens = TOKEN_RE.findall(text)
            if not (4 <= len(tokens) <= MAX_EXAMPLE_WORDS) or not text[0].isupper() or text[-1] not in ".?!":
                continue
            if any(ch.isdigit() for ch in text):
                continue
            low = {t.lower() for t in tokens}
            for t in low & wanted:
                cand.setdefault(t, []).append((int(sid), text, len(tokens)))
    return cand


def surface_forms(word, pos):
    forms = {word.lower()}
    w = word.lower()
    if " " in w or "." in w:
        return forms
    if pos in ("noun", "verb"):
        forms.add(w + "s")
        if w.endswith(("s", "x", "ch", "sh", "o")):
            forms.add(w + "es")
        if w.endswith("y") and len(w) > 2 and w[-2] not in "aeiou":
            forms.add(w[:-1] + "ies")
    if pos == "verb" or pos in ("be-verb", "do-verb", "have-verb"):
        forms.add(w + "ed" if not w.endswith("e") else w + "d")
        forms.add(w + "ing" if not w.endswith("e") else w[:-1] + "ing")
        if w.endswith("y") and len(w) > 2 and w[-2] not in "aeiou":
            forms.add(w[:-1] + "ied")
    return forms


def pick_example(word, variants, pos, cand):
    best = None
    for v in variants:
        forms = surface_forms(v, pos)
        for form in forms:
            for sid, text, n in cand.get(form, ()):
                # exact word beats inflected form; then closest to 8 words; then lowest id
                key = (0 if form == v.lower() else 1, abs(n - 8), sid)
                if " " in v and v.lower() not in text.lower():
                    continue
                if best is None or key < best[0]:
                    best = (key, sid, text)
    return (best[1], best[2]) if best else (None, None)


# ---------- main ----------

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-kaikki", action="store_true")
    ap.add_argument("--kaikki-budget", type=int, default=1200)
    args = ap.parse_args()

    entries = load_cefrj()
    ngsl = load_ngsl()
    cmu = load_cmudict()
    print(f"CEFR-J A1-B1 headwords (word,pos): {len(entries)}", file=sys.stderr)

    kaikki = {}
    if not args.skip_kaikki:
        qwords = sorted({v for e in entries.values() for v in e["variants"][:1]})
        kaikki = run_kaikki(qwords, args.kaikki_budget)

    wanted = set()
    for (word, pos), e in entries.items():
        for v in e["variants"]:
            wanted |= surface_forms(v, pos)
    cand = load_tatoeba(wanted)
    print(f"tatoeba candidate forms: {len(cand)}", file=sys.stderr)

    rows = []
    for (word, pos), e in sorted(entries.items(), key=lambda kv: (LEVELS.index(kv[1]["cefr"]), kv[0][0].lower(), kv[0][1])):
        sources = ["cefr-j"]
        k = kaikki.get((word, POS_MAP.get(pos, pos))) or kaikki.get((word, pos))
        if k is None:  # fall back to any entry with that word
            k = next((kaikki[(word, p)] for p in ("noun", "verb", "adj", "adv") if (word, p) in kaikki), None)
        ngsl_rank = next((ngsl[v.lower()] for v in e["variants"] if v.lower() in ngsl), None)
        if ngsl_rank is not None:
            sources.append("ngsl-1.2")

        ipa = None
        if k and k.get("ipa_us"):
            ipa = k["ipa_us"]
            sources.append("wiktionary")
        else:
            for v in e["variants"]:
                ipa = cmu_ipa(v, cmu)
                if ipa:
                    sources.append("cmudict")
                    break

        sense = pick_sense(k) if k else None
        definition = shorten(sense["gloss"]) if sense else None
        if definition and "wiktionary" not in sources:
            sources.append("wiktionary")

        tid, example = pick_example(word, e["variants"], pos, cand)
        if example:
            sources.append("tatoeba")
        elif sense and sense["example"] and word.lower() in sense["example"].lower():
            example = sense["example"]
            if "wiktionary" not in sources:
                sources.append("wiktionary")

        rows.append({
            "word": word, "pos": pos, "cefr": e["cefr"], "variants": e["variants"][1:],
            "ngsl_rank": ngsl_rank, "ipa_us": ipa,
            "definition_en": definition, "example_en": example, "tatoeba_id": tid,
            "meaning_vi": None, "topic": None, "sources": sources,
        })

    with open(OUT, "w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    print_stats(rows)


def print_stats(rows):
    n = len(rows)
    print(f"wrote {OUT} ({n} rows)")
    for lv in LEVELS:
        print(f"  {lv}: {sum(r['cefr'] == lv for r in rows)}")
    for field in ("ngsl_rank", "ipa_us", "definition_en", "example_en"):
        c = sum(r[field] is not None for r in rows)
        print(f"  {field}: {c}/{n} ({100 * c / n:.1f}%)")
    c = sum(r["tatoeba_id"] is not None for r in rows)
    print(f"  tatoeba example: {c}/{n} ({100 * c / n:.1f}%)")


if __name__ == "__main__":
    main()
