#!/usr/bin/env bash
# Renders the pronunciation path's audio (F8) with Kokoro TTS inside Docker (free, offline after the first run).
# Model files: .cache/tts/kokoro-v1.0.onnx + voices-v1.0.bin (gitignored), downloaded if missing.
# Pip packages are cached in .cache/tts/pip so later runs start fast.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cache="$root/.cache/tts"
base="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
mkdir -p "$cache/pip"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "$cache/$f" ] || curl -sSLf -o "$cache/$f" "$base/$f"
done
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -e PIP_CACHE_DIR=/work/.cache/tts/pip \
  -v "$root:/work" -w /work python:3.12-slim \
  sh -c 'pip install -q --user kokoro-onnx==0.4.9 soundfile==0.13.1 && python content/scripts/gen-pronunciation-audio.py'
