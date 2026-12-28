# Cinematic cutscenes in JSON

Format: the Cutscenes section of `docs/engine-blocks.md`; types in `src/blocks/cutscene/schema.ts`; worked
example `cases/velvet-room/cutscenes/cold_open.json`; second example `cases/sparrow/cutscenes/`.

The owner: "cutscenes should be as cinematic as possible voice, music, sound effects". Skippable (hold
Skip), captions always on, replayable from the Cutscenes app.

## When to use one

- **Opening** (always): 45-75 s, 6-9 shots. Place, dread, the impossible detail, the title. It must not give
  away the twist, and it should mean more on rewatch.
- **Mid-case**: only where film beats a message: a recording, a memory, a place the player can't open on the
  phone, a eulogy. 15-40 s, 3-5 shots.
- **Finale payoff**: the recording or the truth, after the last batch is solved.

## Shot grammar (write the shot list before the JSON)

For each shot: what we see (layers back to front), the camera move, the sound, the line or title. Aim for:

1. **Establish** (wide, slow creep, ambience): where and when. A typed caption ("Thursday, 23:41").
2. **Approach** (dolly in, footsteps or rain): toward the thing.
3. **Detail** (push, close): the object that matters (a phone buzzing violet on a stair).
4. **Voice** (hold, breathe motion): the victim's or a witness's voice over an empty place.
5. **Sting** (hard cut, impact or riser, shake): the impossible detail lands.
6. **Release** (crossfade, music swells): a face or a window; a second voice.
7. **Title** (black, whoosh + impact, main title card).
8. **Hand-off** (the detective's phone on a desk buzzing): leads into the first message.

Contrast drives cinema: wide after close, silence before a sting, slow push before a hard cut.

## Sound design recipe

- A music bed across the film (`music`), ducked under speech automatically. Shared tracks: `noir_low`,
  `noir_theme`, `tension`, `reveal` (`public/audio/music/`), or a case track in `assets/music/`.
- Ambience beds (`ambience`) that start and stop at named shots (`"to": "<shotId>"`): rain, wind, city_night,
  drone, heartbeat, clock_tick, neon_buzz.
- One-shots on frames (`sfx`): phone_buzz, footsteps, door_creak, door_slam, riser, whoosh, impact, glass,
  glass_break, key_click, lighter, thunder, notify. Use `rate` and `pan` to vary them (a door creak at rate 1.4
  is a stair tread).
- Put a riser under the approach and an impact on the cut. Silence (no bed) for one beat before the title.
- Lines: `speaker` must be in `voices`; `voice` is a clip id rendered by `npm run voices`; `phone: true` for a
  voice heard through a phone. Keep lines short: one sentence each.

## Picture recipe

- Frame 9:16 (`"aspect": 0.5625`). Each shot is 2-5 layers of art at different `depth` for parallax:
  0-0.3 background, 0.5-0.8 subject, 1.1-1.4 foreground (something close and dark: a banister, a lamp).
- Light layers with `"blend": "screen"` and a `flicker` or `pulse` motion; shade with `multiply`.
- Effects: `grain` and `vignette` on the whole film; `rain`, `fog`, `dust`, `glow` (a phone's light), `flash`
  (camera, sting), `lightning`, `lightleak` (memories), `tint` per shot.
- Camera: `creep` for dread, `dolly` for approach, `push` for a reveal, `cinematic` for the title; `drift` 0.2-0.35
  for handheld; `shake` only on an impact.
- Art keys: `<case>_cs_<shot>_<layer>` so illustrators can see what goes together.

## Timing

- Shots with lines can omit `duration` (they follow their lines plus `tail`). Silent shots: 3-8 s.
- Total 45-75 s for an opening. Count it: titles and type-ons need time to read.
- Transitions: `black` between places or times, `crossfade` within a scene, `cut` for a sting, `white` for a
  memory.

## Checks

- Validator: every art key, clip, sound, music, effect and transition must exist.
- Preview: `npm run dev`, `/tools/cutscene-preview/?case=<id>&id=<cutscene>&t=<ms>`.
- Watch it twice: once fresh, once knowing the twist. The second watch should chill.
