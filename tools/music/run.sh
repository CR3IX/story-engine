#!/usr/bin/env bash
# npm run music [-- <id> ...]  -> public/audio/music/*.mp3, public/audio/sfx/*.mp3, public/audio/manifest.json
# Needs Python with numpy + scipy, and ffmpeg. Reuses the Kokoro venv if present (see tools/voices/setup.sh).
set -euo pipefail
cd "$(dirname "$0")/../.."
for py in "${MUSIC_PYTHON:-}" "${KOKORO_PYTHON:-}" /home/user/.venv-kokoro/bin/python "$HOME/.venv-kokoro/bin/python" "$HOME/.cache/kokoro-venv/bin/python" python3; do
  [ -n "$py" ] || continue
  if "$py" -c 'import numpy, scipy' 2>/dev/null; then exec "$py" tools/music/synth.py "$@"; fi
done
echo "music: no Python with numpy+scipy found. Run: bash tools/voices/setup.sh (or pip install numpy scipy)" >&2
exit 1
