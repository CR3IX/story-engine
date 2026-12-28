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
- `#voice:<clip>` voice note from #speaker: play button, waveform bar, timer, transcript. Clip = `assets/voice/<clip>.mp3`. Autoplays live after the first user gesture and holds the feed until it ends; a missing clip "plays" for the transcript's reading time.
- `#call:<Name>` incoming call: full-screen ring (caller art, name, role), Answer / Decline. Following `#incall` lines are folded into the call and play in order with captions and audio (music ducked); `#endcall` optional. The feed keeps a call-log card: Replay, or Call back after a decline.
- `#photo:<art>` image message or polaroid; `#doc:<art>` document card; both open full screen with zoom.
- `#title:<kicker>` chapter card (line text is the title) with `#recap:` text; on the phone it is an interstitial (full screen, tap or 4 s), and the recap is kept in Notes.
- Phone tags: `#thread:<id>` routes the line to a Messages thread; `#time:HH:MM` sets the in-game clock; `#link:<url>` is a link preview that opens the case's page in Browser.
- `#evidence:<id>` hands over evidence (card with Examine). `#clue:<id>` gives a clue from the story.
- `#music:<track>` / `#music:off`, `#sfx:<id>`, `#pause:<ms>`.

Delivery: entries are appended at once and delivered one at a time (`save.delivered`) with a typing / recording / "sending a photo" indicator and reading-time pacing. On reopen: delivered lines show at once, the last music cue resumes, an unresolved call rings again.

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
- Cinematic sound kit (shared, CC0, `npm run music`): ambience loops rain, city_night, wind, drone, heartbeat, clock_tick, neon_buzz; one-shots thunder, footsteps, door_creak, door_slam, riser, whoosh, impact, phone_buzz, glass, glass_break, key_click, lighter; score `noir_theme` (music). Usable from cutscenes and from `#sfx:<id>`.
- Voices: `npm run voices -- <id>` (tools/voices, Kokoro) reads `voices` in case.json and renders every `#voice` line and every voiced cutscene line, including `#incall` lines (telephone band-pass by default), to `assets/voice/<clip>.mp3`; re-runnable by hash. The validator fails if a `#voice` line has no clip.
- Offline: the service worker precaches js, css, svg, png, jpg, webp, mp3, ogg, m4a and json (up to 20 MB per file).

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

**Playback:** full screen, the frame keeps its aspect and the rest is black (natural letterbox). All motion is Web Animations on transforms and opacity (GPU), each registered on one cutscene clock, so pause, resume and seek move everything together and a resync every second keeps picture on time. Art is shown as decoded images (SVG as data URLs), preloaded with every sound before the first frame. Sound runs on the Web Audio clock from the same timeline (voices, one-shots, loops with fades, music ducked under speech), honours the game's mute and volumes, and silences the game's music while it plays. Captions are always on. Tap to pause (Resume / Skip cutscene); hold Skip for 0.75 s (a tap shows "Hold to skip"); Space pauses, Escape opens the pause menu; it pauses when the page is hidden. If sound is still locked (no tap yet) it shows "Tap to play" first. The takeover closes with outcome `answered`, so the story moves on whether it was watched or skipped; the feed keeps a "Watch again" card.

**Plug-ins:** `registerCutsceneEffect(id, Component)` adds an overlay effect or a shot `kind`; `registerCutsceneMotion(id, (params, shotMs) => ({ keyframes, options, origin? }))` adds a layer motion. Components get `CutsceneEffectProps` and animate with `useCutsceneAnimation(ref, make, zero)` so they pause and seek with the film. Both live in the case's registry (`Registry.registerExtension`), can't replace core ones, and the checker knows them.

**Checks:** the case checker validates every cutscene (format, transitions, shot references, and that every art key, voice clip, sound, music track, effect, motion and shot kind exists; `#cutscene:` tags and `openingCutscene` must name a cutscene). `tests/cutscene.test.ts` covers timing, ducking, validation, save recording, the voices tool and the demo.

**Authoring loop:** `npm run dev`, open `/tools/cutscene-preview/?case=<caseId>&id=<cutsceneId>` (`&t=<ms>` freezes a frame, `&loop` repeats); `window.__cutscene` has `seek`, `pause`, `play`, `timeline` and `audio()`. Render voices with `npm run voices -- <caseId>` (cutscene lines are found automatically).

**Demo:** `cases/velvet-room/cutscenes/cold_open.json` ("Rain on Colaba", ~38 s, 6 shots, opening cutscene of The Velvet Room): rain-soaked street with a flickering neon sign and lightning, Rosa in the spotlight, the empty safe at ten to three with a riser into a hard cut, the mirror photograph on an impact and camera flash, Rosa at the window over a heartbeat, and the detective's desk phone buzzing into the title card. Art is layered SVG in `assets/art/vr_cs_*.svg`, voices by Kokoro, score `noir_theme`, sound from the shared kit.

## Plug-in API (extension point, as built)
```ts
export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => { ... })
```
- `registerStoryBlock(tag, Component | null, options?)` with options `kind` ('view' | 'cue'), `collect`, `Takeover`, `hold`, `pace`, `wait`, `cue`, `indicator`, `modifiers`.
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
