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

## Cinematic kit (`cinematic.py`, for cutscenes and `#sfx`)

Ambience beds are seamless loops (noise shaped by circular zero-phase filters over the whole loop, periodic
envelopes, events that wrap around the seam); one-shots are physical-ish models (thunder rumble bursts,
stick-slip door creak, sub-drop impact, motor-and-rattle phone buzz...). Loudness: beds -24 to -30 LUFS so voices
(-18) stay on top; hits -16 to -20. Each has its own seed, so renders are identical every time.

| id | file | what | length |
|---|---|---|---|
| rain | sfx/rain.mp3 | night rain: hiss, droplets, ledge drips | 12 s loop |
| thunder | sfx/thunder.mp3 | thunderclap and rolling rumble | 8 s |
| key_click | sfx/key_click.mp3 | typewriter key strike | 0.3 s |
| heartbeat | sfx/heartbeat.mp3 | lub-dub heartbeat | 1.6667 s loop |
| city_night | sfx/city_night.mp3 | distant traffic, a car on wet tarmac, far horn | 16 s loop |
| wind | sfx/wind.mp3 | gusting wind with a thin whistle | 16 s loop |
| drone | sfx/drone.mp3 | low detuned drone with a breathing filter | 20 s loop |
| clock_tick | sfx/clock_tick.mp3 | tick-tock, 1 per second | 2 s loop |
| neon_buzz | sfx/neon_buzz.mp3 | neon sign hum and crackle | 4 s loop |
| footsteps | sfx/footsteps.mp3 | six steps on wet pavement, approaching | 3.8 s |
| door_creak | sfx/door_creak.mp3 | slow wooden door creak | 2.6 s |
| door_slam | sfx/door_slam.mp3 | heavy door slam with latch, stairwell reverb | 2.4 s |
| riser | sfx/riser.mp3 | rising tension sweep, ends on the cut | 6 s |
| whoosh | sfx/whoosh.mp3 | transition whoosh, left to right | 1.4 s |
| impact | sfx/impact.mp3 | cinematic hit with sub drop and long tail | 5 s |
| phone_buzz | sfx/phone_buzz.mp3 | phone vibrating on a wooden desk, two buzzes | 1.7 s |
| glass | sfx/glass.mp3 | glass set down on a bar, ice | 1.6 s |
| glass_break | sfx/glass_break.mp3 | glass shatter with settling shards | 2.5 s |
| lighter | sfx/lighter.mp3 | lighter flint and flame | 1.4 s |
| gutter | sfx/gutter.mp3 | downpipe and drain: running water, drips | 10 s loop |
| room_tone | sfx/room_tone.mp3 | quiet house at night: air, faint mains hum, timber settling | 12 s loop |
| thunder_far | sfx/thunder_far.mp3 | distant thunder roll, no crack | 7 s |
| stair_creak | sfx/stair_creak.mp3 | a stair tread taking weight and singing | 1.9 s |
| floor_creak | sfx/floor_creak.mp3 | floorboard creak behind a door | 1 s |
| chain_rattle | sfx/chain_rattle.mp3 | door chain clinking against its keeper | 1 s |
| drip | sfx/drip.mp3 | one drop into a puddle | 0.7 s |
| whip | sfx/whip.mp3 | whip-pan swish | 0.6 s |
| sub_hit | sfx/sub_hit.mp3 | sub thump for a hard cut | 3.5 s |
| reverse_swell | sfx/reverse_swell.mp3 | reversed swell that ends at its peak (align its end to the cut) | 3 s |
| score_drone | music/score_drone.mp3 | underscore bed, E minor: low strings opening and closing, sub E | 32 s loop |
| piano_steps | music/piano_steps.mp3 | score cue: four rising piano notes (E G A B over low E), the fourth held | 9 s |
| strings_rise | music/strings_rise.mp3 | score cue: string cluster swelling and bending up into a cut (align its end) | 5.5 s |
| stinger | music/stinger.mp3 | score cue: low E/F piano cluster, string stab, sub | 6 s |
| shimmer | music/shimmer.mp3 | score cue: glassy high shimmer swell | 4.5 s |
| noir_theme | music/noir_theme.mp3 | cutscene underscore, D minor, 56 bpm: sub drone, dark strings, a lonely piano motif, cymbal swells, a pulse from bar 9 | 68.5714 s loop |

`npm run music -- rain thunder` re-renders just those. Add a sound: write a function in `cinematic.py`
returning `(stereo, info)` and list it in `AMBIENCE` (loops), `ONESHOTS`, `SCORE` (music loops) or `SCORE_CUES` (music one-shots for a shot's `score`) with its loudness.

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
