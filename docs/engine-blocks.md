# Engine blocks and case format (v2, Dec 26, 2026; updated with what was built)

## Standing rule (Pranav, Dec 26, 2026)
Everything we build must be generalizable and plug-and-play: blocks should port into a brand-new game, not only new cases. Always optimize for the effort of adding a new case: a new case should need only new assets, a new storyline and settings, reusing the engine. When a case needs something special, it adds a custom plug-in through the extension point without changing the engine core. Never miss this.

## Layers (as built)
- `src/engine/` core: types, block registry, loader, session, runtime, answers, save store. No UI, no case knowledge. React appears only as a type.
- `src/blocks/`: reusable blocks, each a self-contained module registered by id in `src/blocks/index.ts` (the core registry). Story blocks render a moment in the feed or take over the screen; evidence kinds are interactive (riddle, caseboard, board, code, pattern, order, pick, assemble).
- `src/audio/`: music (Web Audio, gapless loop, 1.6 s crossfade, ducking under voice and calls, volume and mute remembered), voice clips (one at a time), sounds (shared library in `public/audio/sfx/` with synthesized fallbacks).
- `src/phone/`: the phone shell (Dec 28, 2026), the case's UI: device frame, lock screen, home screen (app grid, case widget, dock), status bar with the in-game clock, notification banners, app layers with transitions, edge-swipe back, home bar, takeovers (calls, cutscenes) and chapter cards. `routing.ts` (pure) decides the thread or app of every feed entry and when the next one may arrive; `config.ts` resolves and checks case.json `"phone"`; `useDelivery.ts` drip-feeds; `AppScreen.tsx` is the chrome apps share. Knows nothing about any case or any app's insides.
- `src/apps/`: the standard phone apps, each a self-contained module registered by id in `src/apps/index.ts` (called from `src/blocks/index.ts`, so the core registry holds them): messages, phone, browser, notes, evidence, board, photos, cutscenes, settings.
- `src/ui/`: the library, the name prompt and `App` (opens a case on the phone).
- `src/plugin-api.ts`: the public extension point and the only engine module a case may import.
- `cases/index.ts`: discovers `cases/*/case.json` with `import.meta.glob`; never edited per case.
- `cases/<id>/`: `case.json`, `story.ink`, `assets/` (art, voice, music, sfx), `solutions.json` (dev only), optional `plugins.ts(x)`.

Decision: case data is `case.json`, not `case.ts`. JSON cannot hold code or imports, so "content only" is enforced by the format itself; tools (voices, hashes, validator, a future editor) read and write it without a TypeScript runtime; types in `src/engine/types.ts` describe it. Code a case needs goes in `plugins.ts(x)`, where the boundary test checks its imports. (`.tsx` is accepted so plug-ins can use JSX.)

## Story format
ink, one line per feed entry. The first tag on a line that names a registered (non-cue) story block claims the line; cue tags (music, sfx, pause) run alongside; modifiers (speaker, me, note, recap, clue, endcall, say, phone, nophone, plus any a plug-in declares) are read by blocks. Unknown tags fail validation. Tags alone on a line attach to the next line (ink's rule).
- plain line: narration. `#speaker:Name` message bubble (Name keys `characters` in case.json). `#me` the detective's line.
- `#voice:<clip>` voice note from #speaker: play button, waveform bar, timer, transcript. Clip = `assets/voice/<clip>.mp3`. Never plays by itself (zero autoplay, docs/pacing-v5.md): the player taps play; it holds the feed until it has been played (the thread shows "Play the voice note to go on"), then a longer pause; a missing clip "plays" for the transcript's reading time.
- `#call:<Name>` incoming call: full-screen ring (caller art, name, role), Answer / Decline. Following `#incall` lines are folded into the call and play in order with captions and audio (music ducked); `#endcall` optional. The feed keeps a call-log card: Replay, or Call back after a decline.
- `#photo:<art>` image message or polaroid; `#doc:<art>` document card; both open full screen with zoom.
- `#title:<kicker>` chapter card (line text is the title) with `#recap:` text; on the phone it is an interstitial (full screen, it waits for a tap), and the recap is kept in Notes.
- Phone tags: `#thread:<id>` routes the line to a Messages thread; `#time:HH:MM` sets the in-game clock; `#link:<url>` is a link preview that opens the case's page in Browser.
- `#evidence:<id>` hands over evidence (card with Examine). `#clue:<id>` gives a clue from the story.
- `#music:<track>` / `#music:off`, `#sfx:<id>`, `#pause:<ms>`.

Delivery: entries are appended at once and delivered one at a time (`save.delivered`) with a typing / recording / "sending a photo" indicator, at a human pace (next section). On reopen: delivered lines show at once, the last music cue resumes, an unresolved call rings again.

## Human pace (Dec 29, 2026; spec: docs/pacing-v5.md; code: src/engine/pacing.ts, src/phone/useDelivery.ts)
Owner: "Maximum of two from the other side... there should be zero autoplay... I should be able to slowly read through it as a human being, and the next one shouldn't appear immediately." Pure rules, every case, tuned in case.json `"pacing"` (all optional): `maxIncoming` (2), `wpm` (230), `minMs` (1800), `beatMs` (600), `afterVoiceMs` (2200), `pictureMs` (1400), `replyPauseMs` (1200), `typingCps` (16), `minTypingMs` / `maxTypingMs` (900 / 3600), `check` (true).
- **Turn roles** (`turnRole`): `incoming` (a view block: text, narration), `action` (incoming, and the player can tap it: voice, photo, doc, evidence, link; held blocks by default), `turn` (choice entries, solves, takeovers such as calls and cutscenes, interstitials such as chapter cards), `none` (`#me` lines, cues, engine notes, `#burst` lines). A block declares its own with the `turn` option.
- **Runtime** (`mayDeliver`): after `maxIncoming` counted items since the player's last turn the next counted item waits; a held item (a voice note) waits for its play whatever the count. The player's tap actions (open a photo, document or link, examine, replay, play a voice note) are recorded as `save.shell.phone.actedAt` (the delivered count then). The Messages thread shows the block's `nudge` ("Open the photo to go on"), or Continue when nothing can be tapped.
- **Timing** (`deliveryPlan`): reading time of the last item shown (`readingMs`: words at `wpm` plus a beat, at least `minMs`; pictures longer; after a voice note `afterVoiceMs`; after the player's reply `replyPauseMs`), counted from its arrival, the opening of its thread or a tap action (then only a beat), then the typing indicator for the block's `pace` or `typingMs` (proportional to the text). A re-render never restarts typing. Text speed multiplies everything.
- **Checker** (`checkPacing`, run by checkCase; `inkSource` adds line numbers): plays every entry knot (intro, after_*, finale, chapter_*) down every choice path and reports each line that would be incoming item 3 with no turn between, as an error with knot and story.ink line. `"check": false` makes it one warning (hidden samples). `#burst` opts a line out.
- **No overload**: nothing arrives while a call, chapter card, cutscene, photo viewer or the control panel is open; notifications chime once and then stack quietly.

## Full screen and the control panel (Dec 29, 2026)
- `src/ui/fullscreen.ts`: `fullscreenRoute()` is `api` (Fullscreen API: Android, desktop, iPad), `home` (iPhone Safari: Add to Home Screen) or `none` (opened from the Home Screen, already full screen). The library's Play tap and the lock screen's swipe call `enterFullscreen()` (and lock portrait where allowed). On iPhone the first Play shows `HomeScreenSheet` (Share, Add to Home Screen, open Nightdesk); the library footer offers it again.
- PWA: manifest `display: "fullscreen"`, `display_override: ["fullscreen", "standalone"]`, `orientation: "portrait"`; `index.html` has `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-title`, `black-translucent` status bar and `viewport-fit=cover`; the phone shell pads with `env(safe-area-inset-*)`.
- `src/phone/ControlPanel.tsx`: pull the in-game status bar down 28 px (or tap it, or Enter) and the panel slides down: Mute, Full screen / Exit full screen (iPhone: the Home Screen steps; hidden in standalone), Music and Voices volume, Text speed (Slow, Normal, Fast; shared with Settings), Back to the case library. Swipe it up, tap outside or Escape to close.

## The phone shell (Dec 28, 2026)
Owner's direction: "a phone with apps and a chat app, notifications, browser", replacing the single conversation.
- **Routing** (`src/phone/routing.ts`, pure, tested): `#thread:<id>`; else a block registered with `app` goes to that app (calls → `phone`), takeovers and interstitials (cutscenes, chapter cards) and cue-only lines to no thread; else a `#speaker` line to `characters.<Name>.thread ?? Name`; else (`#me`, narration, evidence handed over without a speaker) the next line with a speaker in the same story step, else the conversation before it (after a call: the caller's). Choices go to that conversation. Engine events: new evidence → `evidence`, story clues → `notes`. Earlier entries never change thread when the story grows (look-ahead stops at a solve or a choice).
- **Delivery** (`deliveryMode`): `wait` while the page is hidden or a takeover / chapter card is up; `live` into the open thread (typing indicator); `notify` into any other thread or app (banner with sound, badge, lock-screen card), after which that conversation waits until the player opens it (one unread line at most); the detective's own lines go out `quiet` (no banner). So notifications arrive only while the phone is on screen, never while the player is away.
- **Shell state** lives in `save.shell.phone` (read markers per thread / app, play time, arrival time of every entry), so badges and the clock survive a reload. The in-game clock is `phone.clock` (case.json) plus play time, reset by any `#time` tag.
- **Apps are plug-and-play**: `registry.registerApp(id, { name, icon, tint?, View, badge? })`. Standard apps are registered in the core registry; a case's `plugins.ts` adds its own through `registerApp` (in its own registry, like blocks). An app's `View` gets `AppProps` (`id`, `params`, `phone: PhoneApi`, `ctx`, `session`, `save`); `PhoneApi` opens apps (`open(app, params)`), goes back / home, reads routing (`routes`, `threadList`, `unread`, `seen` / `markSeen`), the clock (`clock`, `timeOf`), plays takeovers (`openTakeover`, `playTakeover(block, value)`) and posts banners. Story blocks reach the shell through `ctx.openApp(app, params)` (e.g. a link card opening Browser).
- **case.json `"phone"`** (all optional): `apps` (order), `dock` (up to 4), `wallpaper`, `lockWallpaper`, `clock`, `date`, `carrier`, `threads` (`{ name, art?, members? }`), `defaultThread`, `albums`, `browser` (`home`, `bookmarks`, `pages` of blocks: heading, text, image, link, results). Defaults: every standard app that has something to show, a thread per character. The checker reports unknown apps (an app another case registered counts as unknown), dock entries not in apps, missing art, unknown `#thread` and `#link` targets, unknown thread members, page links to missing pages.
- **Cutscenes app**: lists `save.cutscenes` in order and plays one through the registry's story block for tag `cutscene` (its Takeover) with `playTakeover('cutscene', id)`; it knows nothing else about cutscenes.
- **Proof**: The Blue Hour configures its phone with content only (group thread, wallpaper, clock, six web pages, one `#link`, a few `#thread` / `#time` tags); The Quiet Vault adds a Cameras app with `registerApp` and docks it; `tests/phone.test.ts` covers the registry, routing, delivery, app lists, plug-in apps, phone checks and web search; a headless run plays The Blue Hour start to finish on the phone.

## Evidence and clues
- Evidence = `{ id, kind, title, prompt, thumb?, config, answerHash, clues[], hints[3..6], requires?, final?, wrongFeedback? }`. Strings `"@art:<key>"` inside config resolve to art. Player-facing words are evidence, examine, clue, never puzzle.
- Evidence opens when the story hands it over (`#evidence`) and its `requires` hold; evidence the story never hands over opens by itself once its `requires` hold (that is how the case board appears).
- Solving reveals its clues `{ id, title, text, art? }` at once; story clues appear when their line is delivered. Clues live on the Clue sheet until the case closes.
- Finale: kind `caseboard`, `final: true`: all collected clues as pinned cards (tap to expand), optional scene, the final question and answer slots (shared `AnswerSlots`). No red string, no timer. The v1 `board` (pin clues on picture details) remains available as another kind.

## Generic evidence options (added for The Blue Hour, usable by any case)
All are config options on existing kinds; no case knowledge in `src/`. Pure geometry lives in `src/blocks/ui/draw.ts`, shared UI in `src/blocks/ui/Compare.tsx`; both are re-exported by the plug-in API.
- **Draw layer tools** (`draw` on riddle and scene pick): `true` is the free highlighter; `{ "tool": "line" }` draws straight lines; `{ "from": [x, y], "ray": true, "max": 4 }` anchors every line at a point and runs it on to the edge of the scene, or of a `bounds` box such as the walls of a plan (sightlines from a camera, a lamp, a window). `max` keeps the newest lines, `label` names the button.
- **Scene pick** (`pick` with `scene` + `regions`): tap parts of one picture instead of tiles. Regions are rectangles `{x,y,w,h}`, circles `{cx,cy,r}` or polygons `{points}`, each with an optional `label` and a `response` said when a wrong pick includes it. `count` is shown ("Find 4"). Draw, Zoom and Compare work as in a riddle.
- **Compare tray** (`compare` on riddle and scene pick): `{ title, items: [{ id, label, crop: [x,y,w,h], svg?, edge? }] }`. Tap any two to see them side by side at one scale; `edge: "right"` goes on the left so two torn edges face each other; Swap and Clear.
- **Scene variants** (riddle `variants` + `sceneLabel`): switch between versions of a scene (lit from the other side, before and after).
- **Case board cards and clue strip** (caseboard `cards`, `cardColumns`, `clueStrip`): candidate cards the player taps to strike out (a note, never checked; Zoom per card), and every clue as a chip in a strip pinned to the bottom of the screen, readable while the cards and the answer stay in view.
- **Voice note with a photo**: a line with both `#voice` and `#photo` shows the photo in the voice bubble.
- Checker: a config `@art:` key that doesn't resolve is now reported by name (the loader leaves it as written); region lists and case board cards are checked.

Why config options and not plug-ins: each is a presentation tool any visual case can want (sightlines, edge matching, many candidates on one board). Built once in the core blocks they are tested, look like the rest of the game and cost a new case nothing but data. A plug-in is still the place for a mechanic only one case uses.

## Audio
- Music: `#music:<id>` resolves to `assets/music/<id>.*` in the case, else the shared `public/audio/music/<id>.mp3` (made by `npm run music`); missing tracks are silent and only warn in validation.
- Cinematic sound kit (shared, CC0, `npm run music`): ambience loops rain, city_night, wind, drone, heartbeat, clock_tick, neon_buzz, gutter, room_tone; one-shots thunder, thunder_far, footsteps, door_creak, door_slam, stair_creak, floor_creak, chain_rattle, drip, riser, reverse_swell, whoosh, whip, impact, sub_hit, phone_buzz, glass, glass_break, key_click, lighter; score `noir_theme` and `score_drone` (beds) and score cues `piano_steps`, `strings_rise`, `stinger`, `shimmer` (music, one-shots for shot `score`). Usable from cutscenes and from `#sfx:<id>` (the checker accepts them in the story since Dec 28; a new message already makes a sound, so don't add one).
- Voices: `npm run voices -- <id>` (tools/voices, Kokoro) reads `voices` in case.json and renders every `#voice` line and every voiced cutscene line, including `#incall` lines (telephone band-pass by default), to `assets/voice/<clip>.mp3`; re-runnable by hash. The validator fails if a `#voice` line has no clip.
- Offline: the service worker precaches js, css, svg, png, jpg, webp, mp3, ogg, m4a and json (up to 20 MB per file).

## Chapter releases (Dec 28, 2026)

`meta.chapters` (the whole case) and `meta.released` (this build). `#chapter:<n>` on a story line marks where chapter
n starts; when n > released it is the release stop: the session records `save.awaiting = { chapter, at }`, the
phone shows a "coming soon" sheet after the line's card, the library shows "Chapter 1 of N" and "Chapter 2 coming
soon". A partial build has no `final` evidence and needs no `finale` knot; the checker requires the stop line, and
for every released chapter n >= 2 that a `#chapter:n` names, a knot `chapter_<n>`. When a later build releases
the chapter (same `meta.version`), `CaseSession.open` resumes a waiting save at `chapter_<n>`
(`src/engine/session.ts`, `resumeRelease`). Tests: `tests/chapters.test.ts`.

## Cutscenes (block `cutscene`, src/blocks/cutscene/)
A cinematic, skippable full-screen film authored as data. Played by `#cutscene:<id>` on a story line (the line's text is the label of its replay card in the feed), or before the first line when case.json sets `"openingCutscene": "<id>"`. Every cutscene the player reaches is appended once to `save.cutscenes` (ordered ids) when its line is delivered; the phone's Cutscenes app lists them and replays one through the block's `Takeover`. Helpers for shells: `seenCutscenes(def, save)`, `cutsceneInfo(def, id)` (title, blurb, thumbnail), `CutscenePlayer` (props `def`, `id`, `onEnd(outcome)`).

**Where:** `cases/<id>/cutscenes/<cutsceneId>.json` (one file per cutscene, picked up by folder convention), or inline under `"cutscenes"` in case.json. JSON, like the rest of a case: content only. Full types: `src/blocks/cutscene/schema.ts`.

**Format** (times in ms, positions in percent of the frame):
- Cutscene: `title`, `blurb?`, `thumb?`, `aspect?` (width / height, default 9/16; the frame is letterboxed inside any screen), `bars?` (extra cinema bars, % of height), `open?` (the picture opens from a slit, default true), `fadeOut?` (default 1200), `music?` (a bed: `{ id, from?, to?, at?, volume?, fadeIn?, fadeOut? }`, ducked under speech to `duck`, default 0.45), `ambience?` (beds of sound ids, e.g. rain from the first shot to `"to": "stage"`), `effects?` (overlays on every shot, e.g. grain, vignette), `shots`.
- Shot: `id?`, `duration?` (ms, or `"auto"`/omitted: follows its voice lines + `tail`, default 1100, at least 1.8 s), `lead?` (first line's start, default 500), `bg?`, `in?` (`{ type, ms }`: `cut`, `crossfade`, `black`, `white`, `wipe-left|right|up|down`, `iris`; crossfades and wipes overlap the previous shot, black and white dip through the colour at the cut), `camera?`, `layers`, `lines?`, `sfx?`, `titles?`, `type?`, `effects?`, `kind?` (a plug-in shot).
- Camera: `from` / `to` poses `{ x, y, zoom, rotate }`, `ease` (`cinematic`, `dolly`, `push`, `creep`, `inOut`, `in`, `out`, `linear` or any CSS easing), `drift` (handheld, % of frame), `shake` (`{ amp, at, dur, freq }` or a list).
- Layer: `art` (key in assets/art; SVG or image) or `fill` (colour or gradient), `depth` (0 = far, doesn't move with the camera; 1 = moves with it; >1 = foreground moving faster: parallax), `box?` (`{ x, y, w, h }` %, default: the whole frame with bleed), `fit?`, its own move `from` / `to` poses (`x, y, scale, rotate, opacity, blur`) with `at`, `dur`, `ease`, `blend?` (screen for light, multiply for shade), `motion?` (`flicker`, `sway`, `breathe`, `pulse`, `float`, or a plug-in motion; `{ "id": "flicker", "period": 3900 }`).
- Line: `text` (the subtitle, always shown), `speaker` (a `voices` / `characters` key; the character's name is shown), `voice` (clip in assets/voice, rendered by `npm run voices`), `say?`, `phone?`, `at?` / `gap?` / `dur?`, `volume?`. With a clip the line lasts exactly as long as the clip.
- Sound cue (`sfx`): `{ id, at, volume, loop, dur, fadeIn, fadeOut, pan, rate }`. Ids resolve to the case's assets/sfx, a plug-in sound, then the shared kit in `public/audio/sfx/`.
- Title card: `{ text, kicker?, sub?, at, dur, style: main | place | chapter, align }`. Typing: `{ text, at, speed, hold, sound: "key_click", align }` (one key sound per character).
- Effects: `rain` (intensity, angle, color, speed), `grain`, `vignette`, `flash`, `lightning`, `fog` (y, intensity, color), `dust`, `lightleak`, `glow` (x, y, r, color, period), `tint` (color, opacity, blend); each with `at` / `dur` inside its shot.

**Film language (Dec 28, 2026; every option is optional, older cutscenes play exactly as before):**
- *Depth:* `depth` up to 3 (things passing the lens; >1 moves faster than the camera). `haze: { color, amount }` lays a colour over a layer's own shape (atmospheric perspective: far planes sink into the rain). `soft` is a layer's out-of-focus version: an art key (a pre-blurred image, cheapest) or a blur radius (SVG art is re-rendered blurred once at load; raster art gets a static CSS blur). `focus: { from, to, at, dur, ease }` racks between sharp (0) and soft (1) by crossfading the two copies: nothing blurs live. `clip: true` clips a layer's art to its box (a shape passing behind a window).
- *Camera:* `keys: [{ at, x, y, zoom, rotate, ease }]` is a path with holds (crane up, push then settle), overriding from / to; `handheld` (percent, 0.05 to 0.3) adds an operator's slow sway and small jitter. Parallax comes from each layer's depth, so a crane needs bigger numbers than a layer's move (y 20 moves a depth 0.45 plane 9%).
- *Transitions:* `whip-left` / `whip-right` (both shots slide with a horizontal smear, default 420 ms), `match` (a quick dissolve while the new shot settles from `scale` around `x`, `y`). Any `in` can carry `stinger` (a sound on the cut) and `riser` (a sound that ends exactly on the cut).
- *Editing rhythm:* cutscene `bpm`; a shot can last `beats` and a cue can sit on a `beat`.
- *Light:* effects `practical` (a lamp, a pendant, a screen: hot core and wide halo, `flicker` "bulb" / "candle" / "fluorescent"), `rays` (god rays from x, y at an `angle`, `spread`, `count`, swaying), `sweep` (a band of light crossing the frame), `grade` (per-shot colour grade from blend layers: `lift` tints the blacks, `tint`, `highlights`, `top` / `bottom`, `contrast`), `lens` (rain drops on the glass, some running), `breath`; `rain` takes `layers` 1 to 4 (3 adds a fine far mist, 4 big soft streaks at the lens) and `splash` (y percent of a band where drops hit the ground; `splashH`, `splashSize`); `dust` takes `count`, `size`, `near` (big soft motes), `box`, `mask`, `dir`. Layer motions `stutter` (irregular flicker), `buzz` (`times`, `dur`, `amp`: a phone vibrating), `drift`, `pass` (one crossing from x0, y0 to x1, y1); `motion` can be a list to stack them. Any effect with a numeric `depth` rides the camera like a layer (rays from a lamp in the picture), drawn at `z` among the layers.
- *Sound:* shot `score` cues are music tracks (case assets/music, then the shared music) on the music bus, ducked under speech; cues take `align: "end"` (at = when the sound ends: a riser into a cut), `beat`, `lowpass`, `highpass`; beds take `pan`, `lowpass` (the same rain heard from inside), `highpass` and `duck` (their own level under speech; music ducks to `duck` by default, beds only when asked). A layer's `sfx` is foley tied to its own move (`at` counts from the move's start), an effect's `sfx` is tied to the effect (thunder after the lightning).
- *Phones:* lighting, blur and texture belong in the art (bake them; WebP layers are fine), effects only animate transforms and opacity, and effect textures (rain, grain, rays, dust) are drawn once into bitmaps instead of being SVG filters on every paint.
- *Fixed:* a shot that comes in on a cut (or under a dip) is mounted early to decode but stays hidden until its first frame (it used to show 0.7 s early).
- *Review:* `node tools/cutscene-render/render.mjs <case> <cutscene> out.mp4 [--from --to --tail --fps --width --scale --stills]` (dev server running) captures frames with deterministic seeking and muxes the player's own offline mixdown (`window.__cutscene.mix(from, to)`), so the video sounds exactly like the game. Painted layers: `node tools/art/paint.mjs <scene.js> <outDir>` (Canvas 2D in Chromium, saved as WebP with alpha; helpers in tools/art/paintkit.js; example tools/art/scenes/sparrow-opening.js).

**Playback:** full screen, the frame keeps its aspect and the rest is black (natural letterbox). All motion is Web Animations on transforms and opacity (GPU), each registered on one cutscene clock, so pause, resume and seek move everything together and a resync every second keeps picture on time. Art is shown as decoded images (SVG as data URLs), preloaded with every sound before the first frame. Sound runs on the Web Audio clock from the same timeline (voices, one-shots, loops with fades, music ducked under speech), honours the game's mute and volumes, and silences the game's music while it plays. Captions are always on. Tap to pause (Resume / Skip cutscene); hold Skip for 0.75 s (a tap shows "Hold to skip"); Space pauses, Escape opens the pause menu; it pauses when the page is hidden. A story cutscene (the takeover) always waits on its "Tap to play" poster, preloading behind it (zero autoplay, the `gate` prop); a replay starts at once, unless sound is still locked, when it shows "Tap to play" first. The takeover closes with outcome `answered`, so the story moves on whether it was watched or skipped; the feed keeps a "Watch again" card.

**Plug-ins:** `registerCutsceneEffect(id, Component)` adds an overlay effect or a shot `kind`; `registerCutsceneMotion(id, (params, shotMs) => ({ keyframes, options, origin? }))` adds a layer motion. Components get `CutsceneEffectProps` and animate with `useCutsceneAnimation(ref, make, zero)` so they pause and seek with the film. Both live in the case's registry (`Registry.registerExtension`), can't replace core ones, and the checker knows them.

**Checks:** the case checker validates every cutscene (format, transitions, shot references, and that every art key, voice clip, sound, music track, effect, motion and shot kind exists; `#cutscene:` tags and `openingCutscene` must name a cutscene). `tests/cutscene.test.ts` covers timing, ducking, validation, save recording, the voices tool and the demo.

**Authoring loop:** `npm run dev`, open `/tools/cutscene-preview/?case=<caseId>&id=<cutsceneId>` (`&t=<ms>` freezes a frame, `&loop` repeats); `window.__cutscene` has `seek`, `pause`, `play`, `timeline` and `audio()`. Render voices with `npm run voices -- <caseId>` (cutscene lines are found automatically).

**Demo:** `cases/velvet-room/cutscenes/cold_open.json` ("Rain on Colaba", ~38 s, 6 shots, opening cutscene of The Velvet Room): rain-soaked street with a flickering neon sign and lightning, Rosa in the spotlight, the empty safe at ten to three with a riser into a hard cut, the mirror photograph on an impact and camera flash, Rosa at the window over a heartbeat, and the detective's desk phone buzzing into the title card. Art is layered SVG in `assets/art/vr_cs_*.svg`, voices by Kokoro, score `noir_theme`, sound from the shared kit.

## Plug-in API (extension point, as built)
```ts
export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => { ... })
```
- `registerStoryBlock(tag, Component | null, options?)` with options `kind` ('view' | 'cue'), `collect`, `Takeover`, `hold`, `pace` (typing time), `wait`, `cue`, `indicator`, `modifiers`, `turn` (turn role for pacing), `read` (reading time), `nudge` (what the phone says while it waits for a tap).
- `registerEvidenceKind(id, { logic: { serialize, check?, authorConfig? }, View, label? })`.
- `registerSound(id, urlOrFunction)`; `asset(path)` gives the URL of a file in the case's assets.
- `registerApp(id, { name, icon, tint?, View, badge? })`: a phone app; list its id in case.json `phone.apps`. `AppScreen` / `AppHeader` give it the standard chrome.
- `registerCutsceneEffect(id, Component)` and `registerCutsceneMotion(id, motion)`: cutscene effects / shot kinds and layer motions (see Cutscenes).
- Registrations go into the case's own child registry: no leaks between cases, core blocks cannot be replaced, tags must be lower-case.
- Also exported for plug-in authors: prop types (`StoryBlockProps`, `TakeoverProps`, `EvidenceViewProps`, `BlockContext`), `Art`, `AnswerSlots`, `Viewer`, `sfx`, `normalize`, `lettersOnly`.

## Proof of plug-and-play (done)
- Two very different sample cases, content only: `velvet-room` (noir: text, voice notes, a call, photo, document, three riddles, case board) and `quiet-vault` (heist: registers the `#cctv` story block, the `safedial` evidence kind and a sound through `plugins.tsx`). Zero engine edits for either; `src/` never names them.
- Automated checks (Vitest, 25 tests): every case validates (knots, every tag resolves to a core or plug-in block, every referenced asset exists, every #voice line has a clip, every evidence handed over or auto-unlocked, every clue obtainable, hashes match solutions) and plays end to end at the runtime level on both first-choice and last-choice paths; the disk loader and the bundle loader build identical cases; no case file imports from `src/` except the plug-in API; plug-ins stay in their case and can't replace core blocks; checker negative tests.
- Headless phone run (390 x 844) plays both cases in the built app with no console errors.

## How to add a new case (checklist)
Kept in README.md: write case.json (optionally its `"phone"` section) and story.ink, add art, pick music, `npm run voices -- <id>`, write solutions.json and `npm run hashes -- <id>`, add plugins.ts only if needed, `npm test`. No engine edits.

## Evidence kinds v3: detective work on the phone (Dec 28, 2026)
Spec: `docs/evidence-kinds-v3.md`. Six generic kinds plus term collection and message forensics, all configured by case content only (core never names a case). Code: `src/blocks/evidence/v3/` (logic.ts is the pure side: config types, serialize, checks, lockout rules, derived hashes), `src/blocks/ui/Terms.tsx`, forensics in `src/blocks/story/messages.tsx` and `voice.tsx`, the evidence locker in `src/engine/runtime.ts` (`lockerItems`), lockouts in `src/engine/guard.ts`. Tests: `tests/kinds.test.ts`. Demo: `cases/kinds-demo` (hidden from the library; open with `#case-kinds-demo`).

### Shared rules (all six kinds)
- **Answers are hashed** like every kind (`answerHash` from `solutions.json` via `npm run hashes`). Kinds that give partial feedback get derived hashes written by the same command (`lineHash`, `slotHashes`, `groupHashes`), so no answer is ever in plain text.
- **Several right answers**: write the solution as `{ "$any": [main, other, ...] }`. `npm run hashes` writes `answerHash` from the first and `altHashes` from the rest; the checker verifies each.
- **Lockouts** (anti-brute-force): any kind may take `"tries"`, `"cooldown"` (seconds), `"growth"` (each later lockout lasts this many times longer) and `"cooldownLine"` in its config. After `tries` wrong answers in a row the session refuses answers for `cooldown` seconds (refused tries are not mistakes). The state is in `save.guard`, so a reload doesn't reset it. `unlock` defaults to 3 tries / 30 s / growth 2; the other kinds have no lockout unless the case sets one. Every wrong try is a mistake (rating).
- **App context**: each kind opens full screen (`layout: "full"`) in an app: the evidence's `"app"`, else the kind's default (`search` → `archive`, `casefile` → `notes`), else the Evidence app. Any app hosts evidence through `phone.open(app, { evidence: id })`; the shell shows the evidence over that app with the app's name on Back. Hints sit behind the `?` button; a solve shows its clues in a bottom sheet.
- **`"opens"`** (any kind): `{ "app": "photos", "params": { ... }, "label": "Open Photos" }` adds a button to the solved sheet that goes there.
- **`"flags"`** on evidence: flags set when it is solved (e.g. `["backup"]` lets a deleted message be recovered).
- **The evidence locker** (what `contradiction` and `trace` present): `clue:<id>` (clues held), `photo:<art>` (photos and documents delivered, photos in unlocked albums), `msg:<id>` (lines tagged `#item:<id>`, once delivered and not deleted), `rec:<id>` (archive records the player opened). Kinds can limit it with `"present": ["clue", "photo", "msg", "rec"]`.
- **Checker**: each kind's config is checked with the case (`logic.check(config, def)`), and each written solution too (`logic.checkSolution`): e.g. a presented item the player can never hold, a casefile word that is no collectable term.

### `search`: a searchable archive (Her Story)
```json
"archives": {
  "line": { "title": "Line archive", "records": [
    { "id": "r5", "speaker": "Sparrow", "date": "12 Nov, 23:47", "text": "Are you still there, Ruth?",
      "title": "optional", "voice": "clip_in_assets_voice", "art": "art_key",
      "findBy": ["definately"], "requires": { "clues": ["x"] }, "terms": ["blue_tin"] }
  ] }
},
"evidence": [{ "id": "archive", "kind": "search", "app": "archive",
  "config": { "archive": "line", "cap": 5, "title": "Line archive", "placeholder": "Search words", "minLength": 3 } }]
```
Solution: the key record's id (`"r5"`). Search matches whole words (every query word must appear in the record's text, title, speaker or date), shows at most `cap` (default 5) oldest first with the word highlighted, and says how many more matched. `findBy` keeps a record out of results unless the query has one of those words (so a common word can't reach the key early); `requires` keeps it out until the requirement holds. Opening a record plays its clip, puts it in the locker and gives its `terms`; opening the key record solves the evidence (checked against the hash, nothing recorded for other records). Collected terms are offered as chips. The Archive app (`archive`, renamable with `phone.names`) holds every `search` by default and opens straight into it when it holds one.

### `unlock`: a lock screen, app lock, locked note or security question
```json
{ "id": "phone_lock", "kind": "unlock", "app": "photos",
  "config": { "lock": "pin", "length": 4, "owner": "Ruth's phone", "hint": "Hint: our day (DDMM)", "wallpaper": "@art:wall",
              "tries": 3, "cooldown": 30, "growth": 2, "cooldownLine": "Too many tries.",
              "opens": { "app": "photos", "params": {}, "label": "Open Photos" } },
  "flags": ["backup"] }
```
`lock`: `pin` (keypad, `length` 3 to 8; solution `"1108"`), `password` (field; solution a word), `question` (`"question": "Name of your first pet?"`; solution a word; case, spaces and punctuation ignored), `pattern` (`rows`, `cols`, `smudges`, `reversible`; solution the dot list `[0,4,8]`). `chips: false` hides the collected-term chips on password and question locks. Where the lock sits: `phone.locks: { "<app>": "<evidenceId>" }` puts it over a whole app (opening the app shows the lock until solved; Done then opens the app), `phone.albums[].lock` over an album, `phone.browser.pages[].lock` over a web page, or the story hands it over with `#evidence`. Evidence that a lock names counts as reachable for the checker.

### `contradiction`: present the contradiction (Phoenix Wright)
```json
{ "id": "statement", "kind": "contradiction", "app": "messages",
  "config": { "statement": { "speaker": "Daniel", "source": "Statement · 13 Nov", "title": "optional",
      "lines": [ { "id": "l1", "text": "Ruth went up to bed around ten.", "time": "optional", "speaker": "optional" },
                 { "id": "l2", "text": "I was asleep by eleven." } ] },
    "present": ["clue", "photo", "msg", "rec"],
    "feedback": { "wrongItem": "That doesn't prove it's false.", "wrongLine": "Is that the line that's wrong?" } } }
```
Solution: `{ "line": "l2", "item": "msg:readlog" }` (several proving items: `$any`). Only the pair is checked; `lineHash` (written by `npm run hashes`) lets a wrong try say only whether the line was right. Unlimited tries unless the config adds a lockout.

### `timeline`: put events in order
```json
{ "id": "night", "kind": "timeline",
  "config": { "items": [ { "id": "call", "title": "Ruth's last call ends", "time": "23:2?", "text": "optional", "art": "optional_art",
                           "info": [ { "label": "Started", "value": "23:15" } ] } ],
              "slots": ["First", "", "", "Last"], "start": ["read", "stairs", "sparrow", "call"], "feedbackAfter": 2 } }
```
Solution: the ids in order. Drag a card by its handle or tap two cards to swap them; `info` rows open in a details sheet (like photo metadata). Checked whole; from the `feedbackAfter`-th wrong try (default 2) a wrong try says "N of M are in the right place" (from `slotHashes`), never which.

### `casefile`: the case file in Notes (Golden Idol), also the finale form
```json
{ "id": "file", "kind": "casefile", "final": true, "requires": { "clues": ["a", "b"] },
  "config": { "title": "Case file", "typing": false, "wrongLine": "Not all of these are right.",
    "groups": [ { "id": "who", "title": "Who", "sentences": ["{writer:person} wrote to the line as {handle:person}."] },
                { "id": "when", "title": "When", "sentences": ["Ruth fell at {fell:time}.", "Her phone read his message at {read:time}."] } ] } }
```
Solution: `{ "writer": "Daniel", "handle": "Sparrow", "fell": "23:39", "read": "23:48" }` (case, spaces and punctuation ignored). A blank is `{id}` or `{id:kind}`; the kind filters the chips (term `kind`). The player taps a blank, then a collected term (or types, unless `"typing": false`, the finale's rule: then the checker requires every answer to be a collectable term of the blank's kind). When every blank of a group is filled the group is checked (`groupHashes`): right locks it green, wrong says only `wrongLine` and counts a mistake (and a step toward a lockout if set). When every group is locked the evidence is solved. Opens in Notes, which lists hosted case files.

### `trace`: link an anonymous handle to a person
```json
{ "id": "sparrow", "kind": "trace",
  "config": { "handle": { "name": "Sparrow", "sub": "Anonymous · types, never speaks", "art": "optional_art" },
              "people": ["Daniel", "Gull", "Marek"], "need": 2, "present": ["clue", "photo", "msg", "rec"],
              "wrongLine": "Those don't both point to them." } }
```
Solution: `{ "person": "Daniel", "items": ["clue:typo", "photo:kd_wifi"] }`, items in any order; other valid pairs with `$any`. `people` defaults to every character.

### Terms (collectable words)
```json
"terms": [ { "id": "blue_tin", "text": "blue tin", "kind": "object", "aliases": ["the tin"] } ],
"termStyle": "marked"
```
Any text on the phone (messages, voice transcripts, call captions, web pages, clue cards, archive records, statements, timeline details) shows terms: `marked` (default) underlines them and a tap collects; `hidden` shows nothing and a long-press collects (elsewhere it says "Nothing worth noting there."). Collected terms live in `save.terms` and in Notes (Words, grouped by kind); kinds that need input offer them as chips. The story can give terms with `#term:<id>[,<id>]` (when the line is delivered), records with `"terms"`. Matching ignores case, needs whole words and prefers the longest form; the checker rejects a form shared by two terms.

### Message forensics (modifiers on any message line)
| tag | effect |
| --- | --- |
| `#deleted` | "This message was deleted" in place of the text (never recoverable) |
| `#deleted:<gate>` | the same, with **Recover** once the gate holds: `clue:<id>`, `flag:<id>`, `evidence:<id>` (solved), `term:<id>` or a bare flag; recovered lines are kept in `save.recovered` |
| `#edited:<earlier> \| <later>` | an **Edited** label; tap shows the earlier versions (oldest first, separated by ` \| `; write `\|` in ink) |
| `#read:HH:MM` | a read receipt under the bubble |
| `#bg:<clip or sound>` on a `#voice` line | a **Background** layer: plays the room sound alone (a voice clip, a case sound, or the shared kit) |
| `#bgtext:<caption>` | what the background sounds like (terms in it can be collected) |
| `#item:<id>` | puts the line in the evidence locker as `msg:<id>` |

The checker validates gates, read times, item ids (unique), background sounds and `#term` ids.

### Phone additions
- `phone.locks` (app → evidence), `phone.albums[].lock`, `phone.browser.pages[].lock`, `phone.names` (app renames, e.g. `{ "archive": "Line archive" }`).
- Core app `archive` (shown by default only when some evidence opens in it). Banners, the case widget and the Evidence list open evidence in its app.

## Visual evidence v4: the puzzle where it lives, and on its own board (Dec 28, 2026)
Spec (the owner's rules, in his words): `docs/visual-evidence-v4.md`. Every puzzle is visual at its heart; how it is
brought up can change: in the phone where it naturally lives, or laid out as an exact visual puzzle on a board. Never
clueless (an examine marker, the detective's note, an input that says what it wants, leads that say where to look),
and every solve opens the next door. All generic blocks configured by case content; core never names a case.
Code: kinds in `src/blocks/evidence/visual/` (`logic.ts` is the pure side, one view per kind, `ui.tsx` shared
pieces: `Picture` with zoom/pan/taps in picture units, `Rings`, `Wants`, `Line`, `pictureSvg`), the two
presentations in `src/apps/evidence/VisualDetail.tsx`, tiered hints and the door in `src/apps/evidence/shared.tsx`,
presentations / leads / doors (pure) in `src/engine/visual.ts`, the marker and examine card in
`src/blocks/ui/Examine.tsx`, Notes > Open leads in `src/apps/notes/Notes.tsx`, styles in
`src/blocks/evidence/visual/visual.css`. Tests: `tests/visual.test.ts`. Demo: `cases/kinds-demo` (hidden; Iris's
thread), open with `#case-kinds-demo`.

### The kinds (layout "visual": each view gets `mode` "phone" or "board" and draws the picture and the input)
Every visual config may also set `"question"` (shown over the picture), `"wants"` (what the input wants, overriding
the kind's own words), `"rules"` (rule cards on the board) and the lockout fields `"tries"`, `"cooldown"`,
`"growth"`, `"cooldownLine"`. `"@art:<key>"` resolves to the art (SVG keeps its viewBox as the unit of regions; a
raster image takes `"size": [w, h]`). Answers are hashed (`npm run hashes`), with derived hashes for "N of M" feedback.

| kind | config, in one line | solution | default lockout | the input wants |
| --- | --- | --- | --- | --- |
| `inspect` | `{ "picture": "@art:k", "question": "...", "regions": [{ "id", "label", "x","y","w","h" \| "cx","cy","r" \| "points", "response" }], "count": 1, "miss": "Nothing there." }` | `"tin"` (or `["tin","clock"]`) | 3 tries / 20 s, doubling | "Tap 1 detail" |
| `visual-unlock` | `{ "lock": "pin" \| "pattern" \| "wheels" \| "pictures" \| "slider" \| "word", "length": 4, "picture": "@art:fridge", "pictureLabel": "...", "owner": "...", "title": "...", "hint": "...", "wallpaper": "@art:w" }` + per lock: `rows`/`cols`/`smudges`/`reversible`; `"wheels": ["012", "0123456789", ":", "012345", "0123456789"]`; `"pictures": [{ "id", "art", "label" }]`; `"slider": { "min", "max", "step", "unit", "start" }` | `"2409"`, `[0,4,8]`, `"23:39"`, `["cat","door","tin"]`, `19`, `"sparrow"` | 3 tries / 30 s, doubling | "4 digits", "Turn 4 wheels", "Tap 3 pictures in order", "Set the dial (°C)" |
| `compare` | `{ "pictures": [{ "art": "@art:mon", "label": "Monday" }, { "art": "@art:thu", "label": "Thursday" }], "modes": ["side","slider","onion","flicker"], "regions": [...], "count": 2, "miss": "..." }` | `["chain","rack"]` | 3 tries / 20 s | "Tap 2 differences" |
| `sequence` | `{ "items": [{ "id", "art": "@art:s1", "label", "caption" }], "slots": ["First", "...", "Last"], "start": [...], "feedbackAfter": 2, "odd": true, "oddLabel": "Doesn't fit" }` | `["a","b","c","d"]`, with `odd`: `{ "order": [...], "odd": "e" }` | none | "Put 4 pictures in order and set 1 aside" |
| `match` | `{ "left": [{ "id", "art", "label", "caption" }], "right": [...], "leftTitle": "Voice notes", "rightTitle": "Rooms", "feedbackAfter": 2 }` | `{ "v1": "kitchen", "v2": "hall" }` | none | "Match 3 pairs" |
| `riddle-board` | the `riddle` config (`scene`, `format`, `keys`, `draw`, `compare`, `variants`, `feedback`...) | `"SPARROW"` | none | "7 letters" |

Details:
- `inspect`: tap anywhere; a tap on a region marks it (a ring; the region's `label` shows in the bar), a tap on
  nothing says `miss` and costs nothing; "This is it" checks. A wrong pick says the picked region's `response` (or
  the evidence's `wrongFeedback`) and costs a try. Regions are written in the picture's own units (an SVG's viewBox),
  the smallest region under the finger wins. Pinch, double tap, the zoom button or the wheel zoom (up to `zoom`, 4).
- `visual-unlock`: in the phone it is the lock screen over what it guards (wallpaper, owner, title, the wants chip,
  tries left, the cooldown); on the board the picture the answer is read from (`picture`) sits above the lock.
  A PIN checks on the last digit, a pattern on lifting the finger, pictures on the last tap, wheels and slider on Open.
- `compare`: side by side (each picture zooms), a slider wiping between two, an overlay with a strength slider, or a
  flicker every half second; more than two pictures get chips to pick the pair. Rings show on every picture.
- `sequence`: tap a picture, then another, to swap; the magnifier opens one full size; with `odd`, tap one, then
  the "Doesn't fit" tray. Checked whole; from the `feedbackAfter`-th wrong try "N of M are in the right place"
  (`slotHashes`), never which.
- `match`: tap a left card, then its partner on the right (pairs share a colour and a number; tap a pair to undo);
  "right" may hold spares. From the `feedbackAfter`-th wrong try "N of M pairs are right" (`pairHashes`).
- `riddle-board`: the classic visual riddle (`RiddleView`) as a visual kind, so it gets both presentations.
- Kinds declare `lock: true` (`visual-unlock`, and the v3 `unlock`), their `rules`, and `logic.wants(config)`.
  A plug-in kind with `layout: "visual"` gets both presentations for free.

### Dual presentation (evidence `"presentation"`)
```json
"presentation": { "photo": "kd_kitchen", "note": "This photo bothers me. Look at the counter." }
"presentation": { "app": "browser", "note": "Her browser wants a code. She kept codes on the fridge." }
"presentation": { "album": "kitchen", "lock": false, "note": "Something about this list." }
"presentation": { "page": "cctv.example/hall", "marker": "CCTV", "note": "Two nights, same camera." }
```
Give one place (or none: the evidence lives on its board, in the Evidence app).
- `photo` (art key): the photo carries the examine marker wherever it shows: in Photos (Recents and albums) and in
  any chat attachment (`#photo` / `#doc` of that art). Tapping it opens the puzzle in the phone, inside Photos. The
  evidence is handed over when that photo's line is delivered (or when it is in an open album), no `#evidence` needed.
- `app`: a lock over the whole app (as `phone.locks`); found from the start (its `requires` still apply).
- `album` / `page`: with `"lock": true` (the default for lock kinds) the album or page stays shut until solved; with
  `"lock": false` an examine card (picture, marker, the note, Examine) sits at the top of it.
- `note`: the detective's own note, shown with the marker, on the examine card and over the puzzle. `marker`: the
  examine card's kicker.
- The phone presentation (any app but Evidence): dark and full screen, Back to the app, the note, the question, the
  view, hints behind `?`, and a **Board** button that opens the same puzzle on its board (`evidence` app,
  `{ id, board: true }`). The board: "Evidence board", the title, the question card with the wants chip, the note,
  the picture in a frame, rule cards, tiered hints inline, and "Where it was found" back to the place. The Evidence
  app always shows visual evidence on its board. Both share the draft, so work carries across.

### Leads (case.json `"leads"`, story tag `#lead:<id>`)
```json
"leads": [
  { "id": "fridge", "text": "Her browser code is on the fridge.", "evidence": "fridge_lock" },
  { "id": "cctv", "text": "The building's camera site, in her browser.", "evidence": "hallway" },
  { "id": "list", "text": "Check the kitchen album again.", "open": { "app": "photos", "params": { "album": "kitchen" } }, "until": "evidence:note" }
]
```
A lead is given by a story line tagged `#lead:<id>` (a character's message, or the detective's note: `#note` or
`#me`; the message carries a "Lead · <app>" chip that opens the place, "Lead followed" once cleared) or by a solve
(`"door": { "lead": "<id>" }`, announced by a "New lead" banner). It badges the app it points to until the player has been there,
is listed first in **Notes > Open leads** with that app's icon and who gave it, opens the exact place on tap (where
its `evidence` lives: the photo as the puzzle in Photos, the locked app, the album, the page, else the board; or its
own `open`), shows on the home widget as the next step, and clears when its evidence is solved (or its `until` gate
holds). Saved in `save.leads`. Helpers: `visibleLeads`, `openLeads`, `leadPlace`, `leadsInto`, `placeOf`.

### Every solve opens the next door (evidence `"door"`) and one-line facts
```json
"door": { "kind": "voice" }
"door": { "kind": "call" }
"door": { "kind": "open", "open": { "app": "photos", "params": { "album": "kitchen" } } }
"door": { "kind": "lead", "lead": "list", "delay": 900 }
```
A solve shows a short stamp (a check, one line per fact, any new lead), then within `delay` ms (default 1100) the
phone goes through the door: `voice` to the conversation the next story line arrives in (the after_<id> knot's
voice note or message), `call` back out so the call (`#call` in after_<id>) rings over the phone, `open` to the
place (defaults to the album / page / app the evidence locked), `lead` back with a banner for the new lead. Default:
`open` for a lock over a place, else `voice`. Leads named by the door are given at the solve. No explanatory clue
card interrupts: a clue with `"fact": "One line."` shows as that one line in the stamp and on the clue sheet (Notes
lists facts as one-line rows above any older clue cards). Non-visual evidence gets the same behaviour when it sets
`"door"`; without one it keeps its solved sheet.

### Plug-ins
A plug-in kind registered with `layout: "visual"` (and `lock`, `rules`, `logic.wants`) gets both presentations,
leads and doors from the shell. The API also exports `Picture`, `Rings`, `Ripple`, `Wants`, `Line`, `RegionShape`,
`pictureSvg`, `regionAt`, `unitOf`, `ExamineMark`, `ExamineCard`, `LeadChips`, `VISUAL_LOGIC`, `rulesOf`,
`formatWants`, `placeOf`, `leadPlace`, `openLeads`, `visibleLeads`, `doorOf` and the config types.

### Checker (tools/checkCase.ts, `checkVisual` in src/engine/visual.ts)
Each kind's config and solution (`logic.check`, `logic.checkSolution`: regions, counts, lock shapes, wheel symbols,
slider steps, every item once, pairs to real items); a presentation names one place that exists (art in assets,
an app, a `phone.albums` id, a `phone.browser.pages` url) and a photo the story or an album shows; doors name known
apps and leads; leads point somewhere, clear somehow, are given (a `#lead` tag or a door) and every `#lead` names a
lead. Presented evidence counts as reachable (no `#evidence` needed); the playthrough finds it like the player does.

## Blocks v6: a lived-in phone, tone, recaps, a clean ending (Dec 29, 2026; spec with the owner's words: docs/blocks-v6.md)
Owner (voice): "the world has to react to me, not the world shouldn't throw its reaction on me." "small choices change
tone, not the ending." "every chapter ending on a cliffhanger is fine. But once the case is solved, it shouldn't end
in a cliffhanger." Hook: the first real "wait, that's wrong" within about two minutes. All five are generic, content
configured, and need no plug-in. Code: `src/engine/social.ts`, `ambient.ts`, `recap.ts`, `tone.ts`, `checksV6.ts`;
UI: `src/apps/social/`, `src/phone/Recap.tsx`. Demo: `cases/kinds-demo` (Book club thread, Social app, Agnes's tone,
recaps). Tests: `tests/blocks-v6.test.ts`.

### 1. The `social` app (case.json `"social"`; app id `social`, a standard app whenever the case has posts or stories)
```json
"social": {
  "accounts": {
    "ruth.hale": { "name": "Ruth Hale", "character": "Ruth", "art": "avatar_ruth", "bio": "Night line volunteer.",
                   "followers": 212, "following": 188, "verified": false }
  },
  "posts": [
    { "id": "p_quiet", "account": "ruth.hale", "photo": "kd_kitchen", "photos": ["more", "art"], "caption": "Kettle on.",
      "time": "Thu 23:30", "location": "Linden Court", "likes": 11, "likedBy": ["bea.reads"], "tags": ["daniel.hale"],
      "comments": [{ "account": "bea.reads", "text": "Save me a biscuit!", "time": "Thu 23:34", "likes": 1 }],
      "evidence": "kitchen", "hidden": true, "after": "clue:x", "ambient": false }
  ],
  "stories": [
    { "id": "s_daniel", "account": "daniel.hale", "photo": "kd_hall_thu", "text": "Long night.", "time": "Thu 23:58",
      "location": "Linden Court", "hidden": true, "after": "flag:x", "until": "evidence:night", "minutes": 45, "ambient": false }
  ]
}
```
- Handles are lower-case letters, digits, `.` and `_`. An account's avatar is its `art`, else its `character`'s art,
  else initials. Posts list newest first; one id space for posts and stories.
- Visibility: shown from the start unless `hidden`; a hidden one shows when a line tagged `#post:<id>`,
  `#share:<id>` (posts) or `#story:<id>` (stories) has been delivered. `after` (a gate: `clue:x`, `flag:x`,
  `evidence:x`, `term:x`) must hold too. A story expires once `until` holds, or `minutes` in-game minutes after it
  showed (the phone's clock).
- A post is an **evidence presentation** when it names `"evidence"`, or when one of its photos is an evidence's
  `presentation.photo`: the photo carries the examine marker (while the evidence is open) and a tap opens the puzzle.
  A post on show from the start hands its evidence over at once; a hidden one when its reveal line arrives (like a
  photo). Use a lead with `"open": { "app": "social", "params": { "post": "<id>" } }` to point at it.
- Screens (app params): `{}` the feed (stories row with rings, posts), `{ "account": "<handle>" }` a profile (posts
  grid, Tagged tab), `{ "post": "<id>" }` one post with every comment, `{ "story": "<id>" }` a story. Comment authors,
  likers and tagged people open their profiles (comments introduce people). Stories advance on a tap only.
  Likes are the player's gesture (kept in `save.shell.social.liked`, no effect on the case). Rename the app with
  `phone.names.social`. The icon badge counts posts and stories revealed since the player last looked.
- Story tags: `#post:<id>` / `#story:<id>` are cues (they ride on any line, no turn); `#share:<id>` is a shared-post
  card in a message (turn role `action`, nudge "Open the post"); a tap opens the post in the app.
- Checker: accounts, handles, art, characters, posts (photo or caption, evidence that exists and has a photo),
  comments, gates, stories (photo or text, `minutes` above 0), and every `#post` / `#story` / `#share` id.

### 2. Ambient threads (the lived-in phone)
```json
"phone": { "threads": { "bookclub": { "name": "Book club", "members": ["Bea", "Tom"], "ambient": true } } }
```
Lines routed to an ambient thread (by `#thread:<id>`, or a speaker whose `characters.<Name>.thread` is it), and any
line tagged `#ambient`, are stamped `#ambient` when they enter the feed. They: never count toward or wait for the
player's turn (turn role `none`, also in the pacing checker) and may arrive while a voice note waits; never become
the conversation that narration and replies join; arrive live with typing when their thread is open, otherwise
quietly (`deliveryMode` "quiet": no banner, no sound) after a soft gap (`pacing.ambientMs`, default 2600) and never
make the story wait for the thread to be opened; never restart the story's reading clock; count at most one unread
on any badge. They take no choices (a reply in the thread is a `#me #thread:<id>` line). Checker: an ambient line
that carries `#evidence`, `#clue` or `#lead` is an error; a case with no ambient content (no ambient line, no social
post or story marked `"ambient": true`) gets the warning `lived-in: ...`.

### 3. The recap card
```json
"recap": { "after": 20, "newSession": false, "kicker": "Where you left off" }     // or "recap": false
```
Back after `after` minutes away (page hidden or case closed; the phone keeps `save.shell.recap.at` up to date every
30 s and on hide), or on every reopen with `newSession: true`, one card shows before anything is delivered: the
kicker, the case title and one line, tap to continue. The line is the latest of: a `#recap:<line>` the player has
seen on any story line (a chapter card's, or a knot's first line), and the `fact` of the first clue of the evidence
solved last. With neither, or before the first line, or after the case closed, no card. Checker: unknown settings;
a knot's `#recap` over 24 words warns (`recap: ...`; a chapter card's recap may be longer).

### 4. Tone choices
```ink
VAR tone_Daniel = 0
* [I'm sorry for your loss. #tone:Daniel+1]
* [I have some questions. #tone:Daniel-1]
- {tone_Daniel < 0:Fine. Ask.|Thank you. Ask me anything.} #speaker:Daniel
```
```json
"tone": { "range": [-2, 2], "cold": { "at": -1, "delay": 1.5, "style": true }, "warm": { "at": 1, "delay": 0.9, "style": true }, "characters": ["Daniel"] }
```
- `#tone:<Name>+N` / `-N` (several: `#tone:Daniel+1 Agnes-1`; bare name = +1) on a choice (inside the brackets: the
  very next lines see it) or on a line moves that character's attitude in `save.tone`, clamped to `range`, and sets ink
  `tone_<Name>` and `tone_<name>` (declare the one you use).
- Cue: while a character is at or below `cold.at` their lines carry `#mood:cold`, at or above `warm.at` `#mood:warm`
  (stamped at entry; a writer may set `#mood` on a line). The typing time is multiplied by `delay` (slower when cold,
  quicker when warm) and with `style` the bubble gets a faint cool or warm edge (`.row.mood-cold` / `.mood-warm`).
- Never gates evidence or the ending: the checker plays every entry knot with every declared `tone_*` at the bottom
  and at the top of the range and fails the case (`tone: knot "..." hands over different things...`) if the evidence,
  clues, leads, flags or chapters differ. Unknown characters in `#tone` and bad `#mood` values are errors.

### 5. The hook and the clean ending (checker warnings, tools/checkCase.ts via `checkV6`)
- `hook:` the intro (first choice each time, the opening cutscene's shot durations included) reaches its first "wait,
  that's wrong" moment (an `#evidence`, `#clue`, `#lead`, `#deleted`, `#edited`, a photo or post that presents
  evidence) after about 120 s of reading, or never.
- `ending:` after the final solve (`finale`, any path) the story hands over evidence, gives a lead, starts a chapter,
  brings in someone who never spoke before, has a cliffhanger line ("to be continued", "unknown number", "one more
  thing", "it's not over"...) or ends on a question. Not checked while chapters are still unreleased.
- `tests/cases.test.ts` treats these advice warnings like pacing ones: hidden samples with `"pacing": { "check": false }`
  are exempt; every other case must be clean.

## Fix pass (Dec 29, 2026: docs/bugs-2026-12-29.md and the case writer's engine gaps)
All generic; no case is named in `src/`.
- **Solves never drop an open choice.** When evidence is solved while the story still offers a reply, its knot
  (`after_<id>`, or `finale`) is queued in `save.queued` and runs once that conversation has no reply open
  (`CaseSession.runQueued`). A voice door with nothing new yet takes the player back to the open reply. Writers no
  longer have to put the next item after a knot's last choice.
- **The finale may offer replies after the solve.** `finishedAt` is still set by the final solve; the "Case closed"
  card waits until no reply is open, and the checker's playthrough plays the finale's choices out.
- **Burning question per chapter:** case.json `"questions": { "1": "Who opened Sparrow's last message?" }`, shown on
  that chapter's card and in Notes > The case so far. A card is chapter n by its `#chapter:n` tag, else by its place
  among the `#title` cards (`src/engine/chapters.ts`; the checker rejects unknown chapter numbers).
- **In-game date:** `#date:<text>` on any line sets the lock screen's date from that line on (default `phone.date`);
  on a chapter card's line it is also shown on the card.
- **Albums can be hidden:** `phone.albums[].requires` (same shape as evidence `requires`) hides the album, its photos
  and anything presented in it until it holds; `lock` still shows it locked. The checker checks the names.
- **Interrupted audio never stalls** (iPhone: lock, app switch, a real call, Siri). `audio.playVoice(url, onTime,
  onPause)` reports a pause it didn't ask for and returns `resume()`; `usePlayer` has a `paused` state whose next
  `play()` resumes. Voice is paused when the page is hidden. Voice notes show "Continue", calls "Call paused · Tap to
  continue" (timer and bars stop). The audio context is resumed on return to the page and on the next tap, and the
  music restarts (`audio.revive()`).
- **Calls hung up early** close as `cut` (`unheard(outcome)` in runtime: `declined` or `cut`): "Call ended early",
  Call back, and the story holds as for a missed call.
- **Cutscene pause card:** a tap anywhere resumes; Skip is at the bottom and asks for a second tap.
- **Answer slots:** the caret stays at the end; `resetKey` (the riddle and case board pass the mistakes count) makes
  the next key after a wrong check start a new answer. Riddles show their lockout (`cooldownLine`, countdown).
- **Phone presentation of visual evidence** shows what the answer wants and the case's own `rules`.
- **Screens:** a solve's door into the screen below pops instead of stacking a copy (`src/phone/stack.ts`); evidence
  opened at its place (`{ evidence }`) closes a sub-view its draft had open (`open`); `placeOf` uses the kind's app.
- **Badges:** photos and story clues read in their conversation are not "new" in Photos and Notes (`src/phone/read.ts`).
- **Build:** case files go to `assets/case-<folder>/`; the service worker precaches only cases the library lists
  (hidden ones are cached when opened); art SVGs ship once (inline; plug-ins asking `asset("art/x.svg")` get a data URL).
