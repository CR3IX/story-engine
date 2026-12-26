#!/usr/bin/env bash
# One-time setup for `npm run voices` (and `npm run music`): a CPU Python venv OUTSIDE the repo.
# Kokoro needs Python 3.10-3.12 (its spaCy dependency has no 3.13 wheels yet).
# Override the location with KOKORO_VENV=/path; the voices tool also honours KOKORO_PYTHON.
set -euo pipefail
VENV="${KOKORO_VENV:-/home/user/.venv-kokoro}"
[ -w "$(dirname "$VENV")" ] || VENV="$HOME/.cache/kokoro-venv"
PY=""
for v in python3.12 python3.11 python3.10; do command -v "$v" >/dev/null && { PY="$v"; break; }; done
[ -n "$PY" ] || { echo "Need python3.10-3.12 on PATH" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "Need ffmpeg on PATH" >&2; exit 1; }
"$PY" -m venv "$VENV"
"$VENV/bin/pip" install -q --upgrade pip
# CPU-only torch keeps the venv small where download.pytorch.org is reachable; otherwise PyPI's default wheel works too.
"$VENV/bin/pip" install -q torch --index-url https://download.pytorch.org/whl/cpu 2>/dev/null || true
"$VENV/bin/pip" install -q kokoro soundfile numpy scipy
# misaki pulls spacy-curated-transformers, which breaks on new torch (torch.jit.script) and is not needed
"$VENV/bin/pip" uninstall -y -q spacy-curated-transformers curated-transformers curated-tokenizers 2>/dev/null || true
"$VENV/bin/python" -c "import kokoro, scipy; print('ok: kokoro venv at $VENV')"
echo "First render downloads Kokoro-82M (~330 MB) and each voice (~0.5 MB) from huggingface.co into ~/.cache/huggingface."
