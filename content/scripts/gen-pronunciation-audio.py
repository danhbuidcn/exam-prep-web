"""Generates one MP3 per spoken clip of the pronunciation path (F8) with Kokoro TTS (kokoro-onnx, Apache-2.0 model).

Clips: every item with audio and every rule card example, as chosen by `itemAudioSource` / `exampleAudioSource`
in content/scripts/pronunciation-format.mjs. A clip with `say_ipa` is spoken from the transcription (phonemes),
not from the letters: a word read on its own (read, record, tear) is often said the wrong way.

Output: content/seed/pronunciation-audio/<sha1("ipa:…" | "text:…")[:12]>.mp3 (mono, 24 kHz). The name never contains
the text. Existing files are kept, so a rerun only renders new clips; files no unit uses any more are removed.

Model files (not in git) live in .cache/tts/ (see scripts/gen-pronunciation-audio.sh, which runs this in Docker).
"""

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UNITS = ROOT / "content/pronunciation/units"
OUT = ROOT / "content/seed/pronunciation-audio"
CACHE = ROOT / ".cache/tts"
VOICE = "bf_emma"
LANG = "en-gb"

LABEL = re.compile(r"\s*\(.*\)\s*$")

# British IPA (Cambridge, Oxford) → Kokoro's phoneme set (misaki, en-gb): diphthongs are single letters,
# affricates are ligatures, r is ɹ, the DRESS vowel is ɛ. Longest first.
PHONEME_MAP = [
    ("eɪ", "A"), ("aɪ", "I"), ("aʊ", "W"), ("ɔɪ", "Y"), ("əʊ", "Q"), ("eə", "ɛː"),
    ("tʃ", "ʧ"), ("dʒ", "ʤ"), ("r", "ɹ"), ("g", "ɡ"), ("e", "ɛ"),
]
VOWELS = set("AIWYQOaɑɒæəɚɛɜɪiʊuʌɔeoᵻ")
STRESS = "ˈˌ"


def to_phonemes(ipa: str) -> str:
    """Kokoro wants a stress mark right before the stressed vowel (ðə pˈɑːk), not before the syllable (ðə ˈpɑːk):
    a mark before a consonant makes it add a vowel ("the repark", "a bottle of emilk")."""
    body = ipa.replace("/", "").replace("‿", "").strip()
    out, held, i = [], "", 0
    while i < len(body):
        for src, dst in PHONEME_MAP:
            if body.startswith(src, i):
                sound = dst
                i += len(src)
                break
        else:
            sound = body[i]
            i += 1
        if sound in STRESS:
            held = sound
            continue
        if held and (sound[0] in VOWELS or sound == " "):
            out.append(held)
            held = ""
        out.append(sound)
    return "".join(out) + held


def item_source(item: dict):
    """Same rule as `itemAudioSource` in pronunciation-format.mjs."""
    if item.get("say_ipa"):
        return {"ipa": item["say_ipa"]}
    if item.get("say"):
        return {"text": item["say"]}
    word = item.get("word") or (item.get("answer") if item.get("type") == "ipa-word" else None)
    return {"text": LABEL.sub("", str(word))} if word else None


def example_source(example: dict):
    """Same rule as `exampleAudioSource` in pronunciation-format.mjs."""
    if example.get("say_ipa"):
        return {"ipa": example["say_ipa"]}
    return {"text": example.get("say") or LABEL.sub("", example["word"])}


def audio_name(source: dict) -> str:
    """Same rule as `audioName` in pronunciation-format.mjs."""
    key = f"ipa:{source['ipa']}" if "ipa" in source else f"text:{source['text']}"
    return hashlib.sha1(key.encode("utf-8")).hexdigest()[:12] + ".mp3"


def sources():
    for unit_file in sorted(UNITS.glob("unit-*.json")):
        unit = json.loads(unit_file.read_text("utf-8"))
        for step in unit["steps"]:
            for card in step.get("cards", []):
                for example in card["examples"]:
                    yield example_source(example)
            for item in step.get("items", []):
                source = item_source(item)
                if source:
                    yield source


def main() -> int:
    import soundfile
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(CACHE / "kokoro-v1.0.onnx"), str(CACHE / "voices-v1.0.bin"))
    OUT.mkdir(parents=True, exist_ok=True)
    made = kept = 0
    wanted = set()
    for source in sources():
        name = audio_name(source)
        if name in wanted:
            continue
        wanted.add(name)
        target = OUT / name
        if target.exists():
            kept += 1
            continue
        if "ipa" in source:
            samples, rate = kokoro.create(to_phonemes(source["ipa"]), voice=VOICE, speed=0.9, lang=LANG, is_phonemes=True)
        else:
            samples, rate = kokoro.create(source["text"], voice=VOICE, speed=0.9, lang=LANG)
        soundfile.write(str(target), samples, rate, format="MP3")
        made += 1
    removed = 0
    for old in OUT.glob("*.mp3"):
        if old.name not in wanted:
            old.unlink()
            removed += 1
    print(f"pronunciation audio: {made} new, {kept} kept, {removed} removed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
