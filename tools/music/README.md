# tools/music: generated music loops and sound effects

All audio is synthesized from code in `synth.py` (additive/physical-ish instruments, numpy + scipy,
encoded with ffmpeg). No samples or third-party recordings, so it is ours: CC0
(`public/audio/LICENSE.txt`). Output is deterministic (seeded): re-running gives the same audio.

## Run

    npm run music                    # everything
    npm run music -- noir_low clue   # just these ids

Uses the Kokoro venv's Python if present (`bash tools/voices/setup.sh`), else any Python with
numpy + scipy (`MUSIC_PYTHON=...`). Takes about a minute on 4 CPU cores.

## Output (`public/audio/`)

| id | file | what | length |
|---|---|---|---|
| noir_low | music/noir_low.mp3 | D minor, 60 bpm, brushed swing: upright bass, brushes and a whisper of ride, sparse felt piano and vibraphone phrases | 64 s loop |
| tension | music/tension.mp3 | E minor drone, soft muted bass pulse, a clock tick, rare glassy notes; quieter (-22 LUFS) for examining evidence | 66.7 s loop |
| reveal | music/reveal.mp3 | D major, 76 bpm: warm pad, broken piano chords, bass, brushes, a simple vibraphone melody | 75.8 s loop |
| phone_ring | sfx/phone_ring.mp3 | classic bell double ring (0.4 on, 0.2 off, 0.4 on, 2.0 off) | 3 s loop |
| notify | sfx/notify.mp3 | soft two-note message pop | 0.6 s |
| clue | sfx/clue.mp3 | rising vibraphone arpeggio with a shimmer: discovery sting | 2.6 s |
| paper | sfx/paper.mp3 | page flip: rustle and flap | 0.7 s |

`public/audio/manifest.json` lists each id with url, loop flag, exact loop length in seconds, LUFS, bpm.
MP3 96 kbps stereo, 44.1 kHz. Music is normalized to -20 LUFS (tension -22), with low loudness range
(LRA ~3 LU) so it stays unobtrusive for an hour; voice clips sit at -18 LUFS.

## Seamless loops

Loops are rendered on a circular timeline: note tails and reverb past the end wrap onto the start,
and filters run over a periodic extension, so the seam is sample-continuous (the script prints the
seam jump relative to a normal sample step; ~0.1x). The MP3s carry LAME gapless info, so decoders
that honour it (ffmpeg, Chrome/Firefox Web Audio) return exactly the loop length. For gapless looping
on every browser (Safari's `<audio loop>` can leave a tiny gap), play loops through Web Audio
(`AudioBufferSourceNode.loop = true`, and `loopEnd = manifest seconds` if a decoder pads the end).

## Adding a track

Write a function returning `(stereo ndarray, info)` using `Track` and the instruments
(`upright_bass`, `piano`, `vibraphone`, `pad`, brushes, `ride`, `clock_tick`, `bell_strike`), add it to
`TARGETS` with its folder and loudness, run `npm run music -- <id>`. A case can ship its own tracks in
`cases/<id>/assets/` the same way and reference them with `#music:<trackId>`.
