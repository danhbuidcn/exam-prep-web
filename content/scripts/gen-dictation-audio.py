"""Generates one MP3 per dictation sentence with Kokoro TTS (kokoro-onnx, Apache-2.0 model).

Output: content/seed/dictation-audio/<lesson>/<n>-<sha1(text)[:10]>.mp3 (mono, 24 kHz).
The file name never contains the sentence text. Existing files are kept, so a rerun only
renders changed or new sentences; stale files of a lesson are removed.

Model files (not in git) live in .cache/tts/: kokoro-v1.0.onnx + voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Run in Docker (no local Python packages needed):
  scripts/gen-dictation-audio.sh
"""

import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# (lesson folder, audio folder): dictation lessons and the daily shadowing topics share one file format.
SETS = [
    (ROOT / "content/seed/dictation", ROOT / "content/seed/dictation-audio"),
    (ROOT / "content/seed/daily-topics", ROOT / "content/seed/daily-topics-audio"),
    (ROOT / "content/seed/daily-topics-v4", ROOT / "content/seed/daily-topics-audio"),
]
CACHE = ROOT / ".cache/tts"
VOICE = "bf_emma"
LANG = "en-gb"


def audio_name(index: int, text: str) -> str:
    """Same rule as `dictationAudioName` in content/scripts/seed-s3.mjs."""
    return f"{index}-{hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]}.mp3"


def main() -> int:
    import soundfile
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(CACHE / "kokoro-v1.0.onnx"), str(CACHE / "voices-v1.0.bin"))
    made = kept = 0
    lessons = [(file, out) for seed, out in SETS for file in sorted(seed.glob("*.json"))]
    for lesson_file, out in lessons:
        lesson = json.loads(lesson_file.read_text("utf-8"))
        folder = out / lesson_file.stem
        folder.mkdir(parents=True, exist_ok=True)
        wanted = set()
        for index, sentence in enumerate(lesson["sentences"]):
            name = audio_name(index, sentence["text"])
            wanted.add(name)
            target = folder / name
            if target.exists():
                kept += 1
                continue
            samples, rate = kokoro.create(sentence["text"], voice=VOICE, speed=0.95, lang=LANG)
            soundfile.write(str(target), samples, rate, format="MP3")
            made += 1
        for old in folder.glob("*.mp3"):
            if old.name not in wanted:
                old.unlink()
    print(f"dictation audio: {made} new, {kept} kept")
    return 0


if __name__ == "__main__":
    sys.exit(main())
