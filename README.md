# Nightdesk: detective case engine (v2)

A phone-first, offline web engine for self-contained detective cases. The story arrives on the player's
"phone": messages one line at a time, voice notes, an incoming call, photos and documents, all over
background music. The player **examines evidence** to find **clues**; every clue stays on the **Clue sheet**
until the case is solved; the finale pins every clue to one **case board** and asks the final question.

Works on phones and desktops, installs to the home screen, runs offline once loaded (art, voices and music
are precached). Saves stay on the device (IndexedDB) behind a small storage interface, so sync can come later.

## The standing rule

> Everything we build must be generalizable and plug-and-play: blocks should port into a brand-new game,
> not only new cases. Always optimize for the effort of adding a new case: a new case should need only new
> assets, a new storyline and settings, reusing the engine. When a case needs something special, it adds a
> custom plug-in through the extension point without changing the engine core. Never miss this.

How the code keeps that promise, checked by tests on every run:

- A case is a folder of **content**: `case.json` (data), `story.ink` (story), `assets/` (art, voice, music, sfx).
  The library finds it by folder convention; no list to edit, no engine file to touch.
- The only code a case may have is an optional `plugins.ts` (or `plugins.tsx`), and the only engine module it
  may import is `src/plugin-api.ts` (`tests/plugin-boundary.test.ts`).
- The engine never names a case, its plug-in tags or kinds (same test). Both sample cases were added with zero
  engine edits; one of them brings its own story block and evidence kind.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (and a LAN address for your phone)
npm test           # engine tests, every case validated and played end to end, the plug-in boundary
npm run validate   # checks every case folder (also runs before every build)
npm run build      # validate, then build the offline-ready app into dist/
npm run voices -- <caseId>   # render #voice lines with Kokoro TTS (one-time setup: bash tools/voices/setup.sh)
npm run hashes -- <caseId>   # write answer hashes into case.json from solutions.json
```

For a sub-path host such as GitHub Pages: `BASE=/repo-name/ npm run build`.

## Architecture

```
src/engine/       pure core, no UI, no case knowledge
  types.ts          CaseData (case.json), CaseDef (loaded case), CaseSave, feed entries
  registry.ts       block registry: story blocks, evidence kinds, sounds; core + per-case child registries
  loader.ts         builds a CaseDef from a folder's parts (same code for the app and for Node tools)
  session.ts        one player in one case: story -> feed entries, delivery counter, solving, hints, saves
  runtime.ts        pure rules: found / locked / open / solved, clues, auto-unlock of the case board
  answers.ts        canonical answers + sha256 hashes (answers never ship in plain text)
src/story/        ink adapter: lines come out as { text, tags }; tag meaning lives in the registry
src/blocks/       the reusable building blocks, registered by id in src/blocks/index.ts
  story/            text, voice, call (+ full-screen takeover), photo, doc, evidence card, title; cues: music, sfx, pause
  evidence/         riddle, caseboard, board (pins), code, pattern, order, pick, assemble
  ui/               Art, AnswerSlots, Viewer: shared pieces (also offered to plug-ins)
src/audio/        music (gapless loop, crossfade, ducking, remembered volume/mute), voice clips, sfx
src/ui/           the shell: library, case screen (Story / Evidence / Clues tabs), drip-feed delivery, sheets
src/plugin-api.ts the public extension point (the only engine import a case may use)
cases/index.ts    folder discovery with import.meta.glob (bundles and precaches every asset)
cases/<id>/       content only
tools/            checkCase (validator + runtime playthrough), validate, hashes, voices (Kokoro), music
```

**Feed and delivery.** When the story runs, the session turns ink lines into feed entries at once (the first
tag that names a registered block claims the line; cue tags ride along). The UI then *delivers* them one at a
time with a typing / recording indicator and reading-time pacing, only while the Story tab and the page are
visible and nothing is open on top. Tap to skip. A voice note holds the next line until it finishes (it autoplays
after the first tap, as browsers require). A call takes over the screen; decline it and the call log offers
"Call back", so nothing is lost. Evidence and story clues stay hidden until the feed has delivered the moment
they were handed over. A badge counts lines waiting while the player is on another tab.

**Evidence options.** Scene-based kinds share a draw layer (free highlighter, straight lines, or sightlines
anchored at a point), Zoom, a compare tray (two details side by side) and scene variants; `pick` can use tappable
regions on one scene; the case board can lay out candidate cards to strike and pin every clue to a strip along the
bottom. Details in `docs/engine-blocks.md`.

**Evidence and clues.** Each evidence item has a kind (core or plug-in), a hashed answer, 3 to 6 hints, and the
clue ids it gives. The final item (`"final": true`, usually kind `caseboard`) opens by itself when its
`requires` hold (typically every clue) and shows all collected clues as pinned cards above the final question.

**Why case.json and not case.ts.** Case data is JSON because the rule is "content only": JSON cannot contain
code or imports, so a case can't quietly depend on engine internals; writers and tools (voices, hashes,
validator, a future editor) can read and rewrite it without running TypeScript; and the TS types in
`src/engine/types.ts` still describe it exactly. Anything that genuinely needs code goes in `plugins.ts`,
where the boundary test can see it.

**Assets.** `cases/<id>/assets/art/*.svg|png|jpg|webp` (referenced by key, file name without extension; inside
evidence configs as `"@art:<key>"`), `assets/voice/<clip>.mp3` (from `npm run voices`), `assets/music/<id>.mp3`
(optional; otherwise `#music:<id>` uses the shared library in `public/audio/music/`, and a missing track plays as
silence), `assets/sfx/<id>.mp3` (becomes `#sfx:<id>`). Vite bundles everything, the service worker precaches it.

## Story tags (ink)

| tag | block | what the player sees |
| --- | --- | --- |
| *(none)* | text | narration, centred |
| `#speaker:Name` | text | a message bubble from that character (`characters` in case.json) |
| `#me` | text | the detective's own bubble |
| `#voice:<clip>` | voice | a voice note with waveform, timer and transcript (the line's text) |
| `#call:<Name>` | call | the phone rings full-screen; following `#incall` lines play in order with captions and audio; `#endcall` optional |
| `#photo:<art>` | photo | an image message (with `#speaker`) or a polaroid; tap to zoom |
| `#doc:<art>` | doc | a document card; tap to read |
| `#evidence:<id>` | evidence | hands over evidence: a card with Examine |
| `#title:<kicker>` | title | a chapter card; `#recap:<text>` adds a recap line |
| `#clue:<id>` | (engine) | gives a clue from the story (e.g. inside a call) |
| `#music:<track>` / `#music:off` | cue | switches the background track (crossfade) |
| `#sfx:<id>` | cue | plays a sound (core, `assets/sfx/`, or a plug-in sound) |
| `#pause:<ms>` | cue | an extra beat before the line |
| `#say:` `#phone` `#nophone` | (voices tool) | spoken-text override and telephone filter for `npm run voices` |

Tags on a line of their own attach to the next line (ink's rule), so cues placed above a line run as it arrives.
Knots: `intro`, `after_<evidenceId>`, `finale`. Choices (`* [text]`) appear as reply buttons. ink may declare
`EXTERNAL give(clue)`, `flag(name)`, `solved(evidenceId)`, `has(clue)`; `VAR name` receives the player's name.

## Plug-in API

```ts
// cases/<id>/plugins.ts(x)
import { definePlugins, type StoryBlockProps, type EvidenceViewProps } from '../../src/plugin-api';

export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => {
  registerStoryBlock('radio', RadioMessage, { modifiers: ['freq'] });  // #radio:<art> #freq:101.4
  registerEvidenceKind('combo', { logic: { serialize: (a) => String(a) }, View: ComboLock });
  registerSound('clunk', asset('sfx/clunk.mp3'));
});
```

Registrations land in that case's own registry (no leaks between cases; core blocks can't be replaced). Options
for story blocks: `kind: 'cue'`, `collect` (fold following tagged lines in, like calls), `Takeover`
(full-screen component), `hold` (feed waits for `done()`), `pace`, `wait`, `indicator`, `modifiers`. Plug-ins may
reuse `Art`, `AnswerSlots`, `Viewer` and `sfx` from the API so they look and sound like the rest of the game.
The validator treats plug-in tags and kinds exactly like core ones. See `cases/quiet-vault/plugins.tsx`.

## How to add a new case (checklist)

1. `mkdir cases/<new-id>` and write `case.json` (`"format": 2`, `meta.id` = folder name, characters, voices,
   clues, evidence with `"answerHash": ""`). Copy `cases/velvet-room/case.json` as a template.
2. Write `story.ink` with knots `intro`, `after_<evidenceId>` for each evidence item, and `finale`.
3. Put art in `assets/art/` (cover, avatars, evidence scenes, photos, documents).
4. Pick music: `#music:<id>` from `public/audio/music/` (or drop tracks in `assets/music/`).
5. `npm run voices -- <new-id>` renders every `#voice` line into `assets/voice/`.
6. Write `solutions.json` (never bundled), then `npm run hashes -- <new-id>`.
7. Only if the case needs something new: add `plugins.ts(x)` using `src/plugin-api.ts` only.
8. `npm test` (the case is discovered, validated, and played end to end automatically). No engine edits.

## Cases

- **The Blue Hour** (first in the library; content only, no plug-ins): a forged painting at an auction house,
  nine evidence items and a case board of ten lots. Uses the scene pick, the sightline tool, the compare tray and
  the case board's lot cards and clue strip, all as config.

## Sample cases (both content only)

- **The Velvet Room** (noir, Bombay 1958): messages, voice notes, an incoming call with a declinable log,
  photo and document, three visual riddles (a doctored setlist, a mirrored photograph, a rotary-dial redial
  card) and a case board finale. Real Kokoro voices.
- **The Quiet Vault** (heist): registers a `#cctv` story block (a live camera feed with ticking timestamp)
  and a `safedial` evidence kind (a hundred-number vault dial) through `plugins.tsx`, plus its own sound.

`cases/two-loops` and `cases/sample-study` are engine-v1 content kept in the repo but unlisted (they have no
case.json, so discovery skips them).
