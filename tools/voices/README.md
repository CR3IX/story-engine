# tools/voices: pre-rendered character voices (Kokoro TTS)

Renders every voiced line of a case's `story.ink` to `cases/<id>/assets/voice/<clip>.mp3`
with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0 model, CPU only).
Nothing here is case-specific: a new case only adds tags to its ink and a `voices` map.

## Setup (once per machine)

    bash tools/voices/setup.sh

Creates a Python venv **outside the repo** (`/home/user/.venv-kokoro`, else `~/.cache/kokoro-venv`;
override with `KOKORO_VENV`, or point at any Python with `KOKORO_PYTHON`). Kokoro needs Python 3.10-3.12
and ffmpeg. The first render downloads the model (~330 MB) and each voice from huggingface.co.
The tool sets `HF_HUB_DISABLE_XET=1` so downloads use plain HTTPS from huggingface.co.

## Run

    npm run voices -- <caseId>            # render new/changed clips
    npm run voices -- <caseId> --dry-run  # list what would render, no Python needed
    npm run voices -- <caseId> --force    # re-render everything
    npm run voices -- <caseId> --only a,b # just these clips
    npm run voices -- <caseId> --prune    # also delete mp3s no line uses any more
    npm run voices -- --case-dir /path/to/case   # a case folder outside cases/

Re-runnable: `assets/voice/manifest.json` keeps a hash of text + voice + speed + phone filter per clip;
unchanged clips are skipped. The manifest also records each clip's `seconds` (handy for the UI).

## In the story (ink)

    Sparrow, pick up... #speaker:Gran #voice:gran_01          voice note from Gran
    #call:lena                                                 incoming call (caller id)
    I've tried every depot. #incall #voice:lena_01             spoken by the caller, phone-filtered
    Hold on. #incall #speaker:Kai #voice:kai_03                another voice on the same call
    #endcall
    I'll go. #me #voice:me_01                                  the detective (voice key "me")
    It's the HTML. #speaker:Kai #voice:kai_04 #say:It's the H T M L.   speak different text

- `#say:<text>` speaks this instead of the shown line (pronunciation fixes, lines with ink logic).
- `#phone` forces the telephone band-pass (300-3400 Hz, compressed); `#nophone` turns it off.
  Lines tagged `#incall` get it automatically.
- `{name}` and other `{variables}` are filled from `voiceVars` in the case data; a variable with no
  value is dropped and punctuation tidied (`{name}, get in.` -> `Get in.`), since the player's name
  is not known at build time. Ink logic in braces (`{a|b}`) needs a `#say`.
- Clip names: letters, digits, `_`, `-`. One clip = one line; reusing a clip for different text is an error.

## Cutscene lines

Voiced lines of cutscenes (`cutscenes/<id>.json` or `"cutscenes"` in case.json) render the same way:
every shot line with `"voice": "<clip>"` and a `"speaker"` (cast from `voices`), `"say"` for a different spoken
text, `"phone": true` for the telephone filter. Clip names share one namespace with the story's clips.

## Voices in case data

Records of `archives` in case.json (the `search` kind) with `"voice": "<clip>"` render with their `speaker`'s
voice, as does any object inside an evidence config that has `voice` and `text`. `say` and `phone` work as on
cutscene lines. Same clip namespace as the story.

## Casting (case data)

In `case.json` (or the data `case.ts` builds), or a fallback `voices.json` in the case folder
(case data wins when both name a speaker):

    "voices": { "Gran": "older_woman", "lena": "woman_mature", "Kai": "am_puck",
                "Tomas": { "voice": "bm_george", "speed": 0.95 }, "*": "narrator" },
    "voiceVars": { "name": "" }

Keys are `#speaker` names, `#call` caller ids, `me`, or `*` (default). Values are a palette role,
a raw Kokoro voice id (any of the 50+ in the model card; `a*` American, `b*` British), or an object
`{ voice, speed?, phone?, lang? }`. A speaker with no voice stops the run with a clear message.

## Default palette (`palette.json`)

| role | Kokoro id | sounds like |
|---|---|---|
| narrator / woman_warm | af_heart | warm, clear American woman (Kokoro's best-rated voice) |
| woman_young | af_bella | bright, youthful American woman, 20s |
| woman_soft | af_nicole | hushed, close-mic; frightened voice notes |
| woman_mature | af_sarah | composed American woman, 40s-50s |
| older_woman | bf_emma x0.9 | older British woman, slower |
| woman_british | bf_isabella | crisp British woman |
| man_warm | am_michael | steady American man, 40s |
| man_deep | am_onyx | very low, slow-spoken American man |
| man_rough | am_fenrir | edgier American man |
| man_young | am_puck | lively younger American man |
| older_man | bm_george x0.92 | older British man, grave |
| man_british | bm_fable | British storyteller |

Measured median pitch: women 160-210 Hz, men 90-145 Hz, so casts stay distinguishable.
Kokoro has no child voices; for a teen, use woman_young / man_young with speed ~1.05.

## Output

Mono MP3, 24 kHz, 48 kbps (~6 KB per second of speech), silence trimmed with a 60 ms lead-in,
loudness matched to -18 LUFS (voice sits above music at -20 to -22 LUFS).

## Files

- `index.ts` CLI (Node/tsx): parse ink, resolve cast, hash, call the renderer, manifest.
- `extract.ts` pure ink line extractor (reusable by validators/tests).
- `render.py` Kokoro + ffmpeg renderer (stdin JSON in, JSON out).
- `palette.json` default cast roles. `setup.sh` venv setup.
