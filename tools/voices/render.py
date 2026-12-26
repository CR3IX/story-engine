"""Renders voice clips with Kokoro-82M (CPU). Called by tools/voices/index.ts.

stdin:  {"jobs": [{"clip", "text", "voice", "speed", "lang", "phone", "out"}]}
stdout: last line is {"results": {clip: {"seconds", "bytes"}}}
Progress goes to stderr.

Each clip: Kokoro at 24 kHz -> trim silence -> 60 ms lead-in / 120 ms tail ->
optional telephone band-pass (300-3400 Hz, compressed) -> loudness matched to
-18 LUFS (linear gain, two-pass) -> mono MP3 48 kbps.
"""
import json
import os
import subprocess
import sys
import tempfile
import warnings

warnings.filterwarnings('ignore')
os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')
# plain HTTPS downloads from huggingface.co (the Xet CAS host is often blocked by proxies)
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

SR = 24000
TARGET_LUFS = -18.0
PHONE = ('highpass=f=320,highpass=f=320,lowpass=f=3300,lowpass=f=3300,'
         'acompressor=threshold=-20dB:ratio=4:attack=4:release=80:makeup=2,'
         'aeval=val(0)*1.15:c=same,alimiter=limit=0.95')


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def trim(a: np.ndarray, thresh_db: float = -45.0) -> np.ndarray:
    if not len(a):
        return a
    win = int(0.01 * SR)
    pad = len(a) % win
    frames = np.pad(a, (0, win - pad if pad else 0)).reshape(-1, win)
    rms = 20 * np.log10(np.sqrt((frames ** 2).mean(axis=1)) + 1e-9)
    loud = np.where(rms > rms.max() + thresh_db)[0]
    if not len(loud):
        return a
    s = max(0, loud[0] - 2) * win
    e = min(len(a), (loud[-1] + 3) * win)
    return a[s:e]


def lufs(path: str, af: str | None) -> float:
    chain = (af + ',' if af else '') + 'loudnorm=print_format=json'
    # short clips are measured over three repeats so the 3 s window has enough audio
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-stream_loop', '2', '-i', path,
                        '-af', chain, '-f', 'null', '-'], capture_output=True, text=True)
    t = r.stderr
    try:
        v = float(json.loads(t[t.rindex('{'):t.rindex('}') + 1])['input_i'])
    except Exception:
        v = -24.0
    return v if np.isfinite(v) else -24.0


def main():
    req = json.load(sys.stdin)
    jobs = req['jobs']
    import torch
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    from kokoro import KPipeline
    pipes = {}
    results = {}
    for n, j in enumerate(jobs, 1):
        lang = j.get('lang') or 'a'
        if lang not in pipes:
            log(f'loading Kokoro pipeline ({lang})...')
            pipes[lang] = KPipeline(lang_code=lang, repo_id='hexgrad/Kokoro-82M', device='cpu')
        pipe = pipes[lang]
        chunks = [np.asarray(r.audio if hasattr(r, 'audio') else r[2], dtype=np.float32)
                  for r in pipe(j['text'], voice=j['voice'], speed=float(j.get('speed') or 1.0))]
        if not chunks:
            raise SystemExit(f"Kokoro returned no audio for clip {j['clip']}")
        gap = np.zeros(int(0.12 * SR), dtype=np.float32)
        a = np.concatenate([x for c in chunks for x in (trim(c), gap)][:-1])
        a = np.concatenate([np.zeros(int(0.06 * SR), np.float32), a, np.zeros(int(0.12 * SR), np.float32)])
        with tempfile.TemporaryDirectory() as tmp:
            wav = os.path.join(tmp, 'v.wav')
            sf.write(wav, a, SR)
            af = PHONE if j.get('phone') else None
            gain = TARGET_LUFS - lufs(wav, af)
            chain = (af + ',' if af else '') + f'volume={gain:.2f}dB,alimiter=limit=0.89:level=false'
            os.makedirs(os.path.dirname(j['out']), exist_ok=True)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', chain,
                            '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '48k', j['out']],
                           check=True)
        secs = round(len(a) / SR, 2)
        results[j['clip']] = {'seconds': secs, 'bytes': os.path.getsize(j['out'])}
        log(f"[{n}/{len(jobs)}] {j['clip']}: {j['voice']}{' phone' if j.get('phone') else ''} {secs}s")
    print(json.dumps({'results': results}))


if __name__ == '__main__':
    main()
