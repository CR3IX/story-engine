# Engine blocks and case format (v2, Dec 26, 2026; updated with what was built)

## Standing rule (Pranav, Dec 26, 2026)
Everything we build must be generalizable and plug-and-play: blocks should port into a brand-new game, not only new cases. Always optimize for the effort of adding a new case: a new case should need only new assets, a new storyline and settings, reusing the engine. When a case needs something special, it adds a custom plug-in through the extension point without changing the engine core. Never miss this.

## Layers (as built)
- `src/engine/` core: types, block registry, loader, session, runtime, answers, save store. No UI, no case knowledge. React appears only as a type.
- `src/blocks/`: reusable blocks, each a self-contained module registered by id in `src/blocks/index.ts` (the core registry). Story blocks render a moment in the feed or take over the screen; evidence kinds are interactive (riddle, caseboard, board, code, pattern, order, pick, assemble).
- `src/audio/`: music (Web Audio, gapless loop, 1.6 s crossfade, ducking under voice and calls, volume and mute remembered), voice clips (one at a time), sounds (shared library in `public/audio/sfx/` with synthesized fallbacks).
- `src/ui/`: the shell (library, case screen with Story / Evidence / Clues tabs, drip-feed delivery hook, evidence sheet, viewer). Knows nothing about any case.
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
- `#title:<kicker>` chapter card (line text is the title) with `#recap:` text.
- `#evidence:<id>` hands over evidence (card with Examine). `#clue:<id>` gives a clue from the story.
- `#music:<track>` / `#music:off`, `#sfx:<id>`, `#pause:<ms>`.

Delivery: entries are appended at once and delivered one at a time (`save.delivered`) with a typing / recording / "sending a photo" indicator and reading-time pacing, only while the Story tab (or wide layout) and the page are visible and no sheet, call or viewer is open. A badge on the Story tab counts what is waiting. Tap the feed to skip a delay. On reopen: delivered lines show at once, the last music cue resumes, an unresolved call rings again.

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
- Voices: `npm run voices -- <id>` (tools/voices, Kokoro) reads `voices` in case.json and renders every `#voice` line, including `#incall` lines (telephone band-pass by default), to `assets/voice/<clip>.mp3`; re-runnable by hash. The validator fails if a `#voice` line has no clip.
- Offline: the service worker precaches js, css, svg, png, jpg, webp, mp3, ogg, m4a and json (up to 20 MB per file).

## Plug-in API (extension point, as built)
```ts
export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => { ... })
```
- `registerStoryBlock(tag, Component | null, options?)` with options `kind` ('view' | 'cue'), `collect`, `Takeover`, `hold`, `pace`, `wait`, `cue`, `indicator`, `modifiers`.
- `registerEvidenceKind(id, { logic: { serialize, check?, authorConfig? }, View, label? })`.
- `registerSound(id, urlOrFunction)`; `asset(path)` gives the URL of a file in the case's assets.
- Registrations go into the case's own child registry: no leaks between cases, core blocks cannot be replaced, tags must be lower-case.
- Also exported for plug-in authors: prop types (`StoryBlockProps`, `TakeoverProps`, `EvidenceViewProps`, `BlockContext`), `Art`, `AnswerSlots`, `Viewer`, `sfx`, `normalize`, `lettersOnly`.

## Proof of plug-and-play (done)
- Two very different sample cases, content only: `velvet-room` (noir: text, voice notes, a call, photo, document, three riddles, case board) and `quiet-vault` (heist: registers the `#cctv` story block, the `safedial` evidence kind and a sound through `plugins.tsx`). Zero engine edits for either; `src/` never names them.
- Automated checks (Vitest, 25 tests): every case validates (knots, every tag resolves to a core or plug-in block, every referenced asset exists, every #voice line has a clip, every evidence handed over or auto-unlocked, every clue obtainable, hashes match solutions) and plays end to end at the runtime level on both first-choice and last-choice paths; the disk loader and the bundle loader build identical cases; no case file imports from `src/` except the plug-in API; plug-ins stay in their case and can't replace core blocks; checker negative tests.
- Headless phone run (390 x 844) plays both cases in the built app with no console errors.

## How to add a new case (checklist)
Kept in README.md: write case.json and story.ink, add art, pick music, `npm run voices -- <id>`, write solutions.json and `npm run hashes -- <id>`, add plugins.ts only if needed, `npm test`. No engine edits.
