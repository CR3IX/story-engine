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
  cutscene/         cinematic cutscenes: schema, timeline, clock, Web Audio scheduling, effects, player, checks
  evidence/         riddle, caseboard, board (pins), code, pattern, order, pick, assemble
  evidence/v3/      detective work on the phone: search, unlock, contradiction, timeline, casefile, trace
  ui/               Art, AnswerSlots, Viewer, Terms (collectable words): shared pieces (also offered to plug-ins)
src/audio/        music (gapless loop, crossfade, ducking, remembered volume/mute), voice clips, sfx
src/phone/        the phone shell (the case is played on an in-game phone): lock screen, home screen, status bar
                  with the in-game clock, banners, app transitions, back/home gestures; routing of story lines to
                  threads and apps (routing.ts, pure), delivery (useDelivery.ts), case.json "phone" (config.ts)
src/apps/         the standard phone apps, registered by id: messages, phone, browser, archive, notes, evidence, board,
                  photos, social, cutscenes, settings (plus the #thread, #time, #link, #post, #story and #share story tags)
src/ui/           library, name prompt, App (opens a case on the phone)
src/plugin-api.ts the public extension point (the only engine import a case may use)
cases/index.ts    folder discovery with import.meta.glob (bundles and precaches every asset)
cases/<id>/       content only
tools/            checkCase (validator + runtime playthrough), validate, hashes, voices (Kokoro), music
```

**The phone.** A case is played on an in-game phone that fills a phone's screen (and stands centred as a device
on tablets and desktops): a lock screen with the in-game time and notifications, a home screen with app icons, a
case widget and a dock, banners that slide in and open the right thread, badges, app transitions, edge-swipe back
and a home bar. Apps are plug-and-play: the registry holds the standard apps, a case's `plugins.ts` can add its
own with `registerApp`, and case.json `"phone"` picks which appear, their order, the dock and the wallpaper.

**Feed, threads and delivery.** When the story runs, the session turns ink lines into feed entries at once (the first
tag that names a registered block claims the line; cue tags ride along). The phone routes each entry
(`src/phone/routing.ts`): `#thread:<id>`, else the speaker's thread (`characters.<Name>.thread`, else their own),
and `#me` lines and narration join the conversation around them; calls belong to the Phone app, new evidence to
Evidence, story clues to Notes, chapter cards and cutscenes to no thread. Entries are *delivered* one at a time
with a typing / recording indicator and reading-time pacing: live into the open thread, or as a notification
(banner, badge, lock-screen card) into any other, after which that conversation waits for the player to open it.
Nothing arrives while the page is hidden or a call, chapter card, cutscene or photo is on screen. Tap a thread to
skip the reading wait (never the player's turn). Pacing is human (next section): at most two incoming items, then
the player's turn; nothing plays by itself; each item waits for the last one to be read. A call takes over the screen wherever the player is;
decline it and the Phone app offers "Call back", so nothing is lost. Evidence and story clues stay hidden until the
feed has delivered the moment they were handed over.

**Human pace** (spec with the owner's words: `docs/pacing-v5.md`; rules: `src/engine/pacing.ts`). The owner: "a human
texts with me... there should be zero autoplay... Maximum of two from the other side... I should be able to slowly
read through it as a human being." Every case gets it, tunable in case.json:

```json
"pacing": { "maxIncoming": 2, "wpm": 230, "minMs": 1800 }   // also beatMs, afterVoiceMs, pictureMs, replyPauseMs, typingCps, check
```

- *Turn-taking.* After `maxIncoming` incoming items (messages, narration, photos, voice notes, documents, links,
  evidence cards) the phone delivers nothing more until the player acts: a reply, or a tap on the voice note,
  photo, document, link or evidence. A voice note always holds the story until it is played. The thread says what
  it waits for ("Play the voice note to go on", "Open the photo to go on"; a bare Continue only for a story that
  breaks the rule). The detective's `#me` lines and cues don't count; calls, cutscenes, chapter cards and solves are
  turns. The case checker fails a story that breaks the rule on any choice path, naming the knot and the story.ink
  line. `#burst` on a line opts it out (cutscene-like rushes only); `"pacing": { "check": false }` turns a case's
  pacing errors into one warning (the hidden samples: Blue Hour, Velvet Room, Quiet Vault, kinds demo).
- *Zero autoplay.* Voice notes play on tap; calls ring until answered; a story cutscene waits on its "Tap to play"
  poster (it preloads behind it); chapter cards wait for a tap. Only background music and `#sfx` cues play by
  themselves.
- *Reading time.* The next item, and its typing indicator, wait for the last one to be read (230 words a minute
  plus a beat, at least 1.8 s; longer after a photo; 2.2 s after a voice note finishes), counted from when it
  arrived or its thread was opened. After the player's reply the other side pauses, then types for a time
  proportional to the line. Text speed (Slow / Normal / Fast) scales it all. Notifications stack quietly: one chime,
  then silence while more come in.

**Full screen.** The Play tap that opens a case (and the lock screen's swipe) enters full screen where the browser
has the Fullscreen API (Android Chrome, desktop, iPad). iPhone Safari doesn't let pages go full screen: the first
Play there offers an "Add to Home Screen" sheet (three steps); the PWA opens from the Home Screen full screen
(manifest `display: fullscreen` with `standalone` fallback, `apple-mobile-web-app-capable`, `viewport-fit=cover`,
safe-area insets). Pull down the in-game status bar (or tap it) for the **control panel**: mute, music and voice
volume, text speed, Full screen / Exit full screen (or the Home Screen steps on iPhone), Back to the case library.
It works the same in a tab, in full screen and from the Home Screen. Code: `src/ui/fullscreen.ts`,
`src/ui/HomeScreenSheet.tsx`, `src/phone/ControlPanel.tsx`.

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
| `#thread:<id>` | (phone) | puts the line in that Messages thread (a `phone.threads` id or a character); default: the speaker's |
| `#link:<url>` | link | a link preview in a message; tap opens that page of the case's in-game web in Browser |
| `#time:HH:MM` | (phone) | sets the in-game clock (status bar, lock screen, message times) from this line on |
| `#voice:<clip>` | voice | a voice note with waveform, timer and transcript (the line's text); plays on tap, and holds the story until played |
| `#burst` | (pacing) | the line neither counts toward nor waits for the player's turn (cutscene-like rushes only) |
| `#call:<Name>` | call | the phone rings full-screen; following `#incall` lines play in order with captions and audio; `#endcall` optional |
| `#photo:<art>` | photo | an image message (with `#speaker`) or a polaroid; tap to zoom |
| `#doc:<art>` | doc | a document card; tap to read |
| `#evidence:<id>` | evidence | hands over evidence: a card with Examine |
| `#title:<kicker>` | title | a full-screen chapter card; `#recap:<text>` adds a recap line (also kept in Notes) |
| `#chapter:<n>` | (engine) | marks where chapter n starts; for a chapter not released yet, the release stop ("Coming soon") |
| `#cutscene:<id>` | cutscene | a full-screen cinematic film (`cutscenes/<id>.json`); the feed keeps a Watch again card |
| `#clue:<id>` | (engine) | gives a clue from the story (e.g. inside a call) |
| `#term:<id>` | (engine) | gives a collectable term (word list in Notes) when the line arrives |
| `#lead:<id>` | (engine) | gives a lead (case.json `leads`): Notes > Open leads, a badge on the app it points to, cleared on solve |
| `#post:<id>` / `#story:<id>` | (social) | reveals a hidden social post / story when the line arrives (rides on any line) |
| `#share:<id>` | share | a shared social post in a message; tap opens it in the Social app (and reveals it) |
| `#ambient` | (phone) | the line is ambient: quiet, no turn, never the conversation (whole threads: `phone.threads.<id>.ambient`) |
| `#tone:<Name>+1` / `-1` | (tone) | on a choice (inside the brackets) or a line: moves that character's attitude; ink `tone_<Name>` |
| `#mood:cold` / `warm` | (tone) | the line's tone cue (stamped by the engine from the attitude; a writer may set it) |
| `#recap:<line>` | (recap) | on any line: the one line the recap card shows after a break (also on chapter cards) |
| `#item:<id>` | (locker) | puts the message in the evidence locker as `msg:<id>` (to present or attach) |
| `#deleted` / `#deleted:<gate>` | (forensics) | "This message was deleted"; with a gate (`clue:x`, `flag:x`, `evidence:x`, `term:x`) a Recover button once it holds |
| `#edited:<earlier>` | (forensics) | an Edited label with the earlier versions (several: ` \| ` between them) |
| `#read:HH:MM` | (forensics) | a read receipt under the bubble |
| `#bg:<clip or sound>` `#bgtext:<caption>` | (forensics) | a voice note's Background layer: the room sound alone, and what it is |
| `#music:<track>` / `#music:off` | cue | switches the background track (crossfade) |
| `#sfx:<id>` | cue | plays a sound (core, `assets/sfx/`, or a plug-in sound) |
| `#pause:<ms>` | cue | an extra beat before the line |
| `#say:` `#phone` `#nophone` | (voices tool) | spoken-text override and telephone filter for `npm run voices` |

Tags on a line of their own attach to the next line (ink's rule), so cues placed above a line run as it arrives.
Knots: `intro`, `after_<evidenceId>`, `finale`. Choices (`* [text]`) appear as reply buttons. ink may declare
`EXTERNAL give(clue)`, `flag(name)`, `solved(evidenceId)`, `has(clue)`; `VAR name` receives the player's name.

## Blocks v6: a lived-in phone, tone, recaps, a clean ending

Spec with the owner's words: `docs/blocks-v6.md`; exact JSON and rules: the v6 section of `docs/engine-blocks.md`;
demo: `cases/kinds-demo` (`#case-kinds-demo`). The owner: "the world has to react to me, not the world shouldn't
throw its reaction on me"; "small choices change tone, not the ending"; once the case is solved, no cliffhanger.

```json
"social": { "accounts": { "<handle>": { "name": "...", "character": "Ruth", "art": "k", "bio": "...", "followers": 212, "following": 188, "verified": true } },
            "posts":   [{ "id": "p1", "account": "<handle>", "photo": "k", "caption": "...", "time": "Thu 23:30", "location": "...",
                          "likes": 11, "likedBy": ["<handle>"], "tags": ["<handle>"], "comments": [{ "account": "<handle>", "text": "...", "time": "2h" }],
                          "evidence": "<id>", "hidden": true, "after": "<gate>", "ambient": true }],
            "stories": [{ "id": "s1", "account": "<handle>", "photo": "k", "text": "...", "time": "...", "hidden": true, "until": "<gate>", "minutes": 45 }] },
"phone":  { "threads": { "bookclub": { "name": "Book club", "members": ["Bea", "Tom"], "ambient": true } } },
"recap":  { "after": 20, "newSession": false, "kicker": "Where you left off" },
"tone":   { "range": [-2, 2], "cold": { "at": -1, "delay": 1.5, "style": true }, "warm": { "at": 1, "delay": 0.9, "style": true } }
```

- **Social** (app `social`): feed with story rings, profiles (posts grid, Tagged), posts with photos, caption, time,
  location, likes, comments and tagged people, stories that expire (`until` gate or `minutes`) and advance only on a
  tap. A post is an evidence presentation (`evidence`, or a photo that is an evidence's `presentation.photo`).
  `#post:<id>`, `#story:<id>` and `#share:<id>` reveal hidden ones.
- **Ambient threads**: lines arrive gently (no banner, no sound, one unread at most), never count toward turn limits,
  never interrupt, never take the conversation. The checker warns (`lived-in:`) when a case has no ambient content.
- **Recap card**: back after a break, one line (the latest `#recap:` seen, or the last solve's clue `fact`), tap to go on.
- **Tone**: `#tone:Daniel+1` choices move an attitude (ink `tone_Daniel`); cold characters reply slower, warm ones a
  little quicker, with a faint bubble edge. The checker fails tone that changes evidence, clues, leads or the ending.
- **Checker advice**: `hook:` the first "wait, that's wrong" later than about two minutes; `ending:` the story after
  the final solve sets up a new mystery.

## Releasing a case chapter by chapter

A case can ship one chapter at a time. In case.json `meta`, `"chapters": 4` is how many the whole case will have and
`"released": 1` how many this build plays. The story marks where each chapter starts with `#chapter:<n>` (usually
on its `#title` line). In a partial build the line of the first unreleased chapter is the **release stop**:

```ink
Chapter 2 · The Regulars #title:Coming soon #chapter:2 #recap:...
-> DONE
```

The phone shows the card, then an "End of chapter 1 · Chapter 2 of 4 is coming soon" sheet; the home widget and the
library ("Chapter 1 of 4", "Chapter 2 coming soon") say the same. No evidence is `final` until the last chapter
ships (the checker enforces it, `finale` isn't required, and the checker and tests play to the stop instead of
"Case closed"). When chapter 2 ships: move the stop line to the top of a new knot `chapter_2` (as `#title #chapter:2`),
end chapter 1 with `-> chapter_2`, raise `released`, and **keep `meta.version`**: a save waiting at the stop
resumes at knot `chapter_2` with its feed, clues and evidence intact (if the old ink state can't load into the new
story, the story state restarts and the save still carries over).

## Evidence kinds v3: detective work on the phone

Evidence is something on the phone the player chooses to look at, notices something in, and uses as a move
(spec: `docs/evidence-kinds-v3.md`; exact JSON for each kind: the v3 section of `docs/engine-blocks.md`;
demo: `cases/kinds-demo`, open it with `#case-kinds-demo`). Each kind opens full screen in its app (`"app"` on
the evidence, or the kind's default), answers are hashed, wrong tries are counted and can lock out.

| kind | config, in one line | solution |
| --- | --- | --- |
| `search` | `{ "archive": "<id in case.json archives>", "cap": 5 }` (records: `id`, `text`, `speaker`, `date`, `voice`, `art`, `findBy`, `requires`, `terms`) | the key record id |
| `unlock` | `{ "lock": "pin" \| "password" \| "question" \| "pattern", "length": 4, "question": "...", "hint": "...", "owner": "...", "wallpaper": "@art:x", "tries": 3, "cooldown": 30, "opens": { "app": "photos" } }` | `"1108"`, a word, or a dot list |
| `contradiction` | `{ "statement": { "speaker": "X", "source": "...", "lines": [{ "id": "l1", "text": "..." }] }, "present": ["clue","photo","msg","rec"] }` | `{ "line": "l2", "item": "msg:readlog" }` |
| `timeline` | `{ "items": [{ "id": "a", "title": "...", "time": "23:2?", "art": "x", "info": [{ "label": "Taken", "value": "23:39" }] }], "slots": [...], "start": [...], "feedbackAfter": 2 }` | the ids in order |
| `casefile` | `{ "groups": [{ "id": "who", "title": "Who", "sentences": ["{who:person} wrote as {handle:person}."] }], "typing": false }` | `{ "who": "Daniel", "handle": "Sparrow" }` |
| `trace` | `{ "handle": { "name": "Sparrow", "sub": "..." }, "people": ["A", "B"], "need": 2 }` | `{ "person": "A", "items": ["clue:x", "photo:y"] }` |

Also: `"terms"` (collectable words: tap underlined words anywhere; chips in every kind that takes input),
`"archives"`, `"flags"` on evidence (set on solve), `phone.locks` / album `lock` / page `lock` (a lock over an app,
an album or a page), `phone.names` (rename an app), `phone.icons` (case art as an app's icon), several right answers as `{ "$any": [...] }` in solutions.json,
and lockouts on any kind with `"tries"`, `"cooldown"`, `"growth"`.

## Visual evidence v4: in the phone, and on a board

Every puzzle is visual (spec, the owner's rules: `docs/visual-evidence-v4.md`; exact JSON and details: the v4 section
of `docs/engine-blocks.md`; demo: Iris's thread in `cases/kinds-demo`). A case picks per puzzle where it lives on the
phone (`"presentation"`); the same puzzle always opens on its own **board** too (picture, what the answer looks like,
rule cards, tiered hints: nudge, focus, near-answer). The input always says what it wants.

| kind | config, in one line | solution |
| --- | --- | --- |
| `inspect` | `{ "picture": "@art:k", "question": "...", "regions": [{ "id", "label", "x","y","w","h", "response" }], "count": 1, "miss": "..." }` | `"tin"` |
| `visual-unlock` | `{ "lock": "pin" \| "pattern" \| "wheels" \| "pictures" \| "slider" \| "word", "length": 4, "picture": "@art:fridge", "owner": "...", "wheels": [...], "pictures": [...], "slider": { "min", "max", "unit" } }` | `"2409"`, `"23:39"`, `["a","b","c"]`, `19` |
| `compare` | `{ "pictures": [{ "art", "label" }, { "art", "label" }], "modes": ["side","slider","onion","flicker"], "regions": [...], "count": 2 }` | `["chain","rack"]` |
| `sequence` | `{ "items": [{ "id", "art", "label" }], "slots": [...], "odd": true }` | `["a","b","c"]` or `{ "order": [...], "odd": "e" }` |
| `match` | `{ "left": [{ "id", "art", "label" }], "right": [...], "leftTitle": "...", "rightTitle": "..." }` | `{ "v1": "kitchen" }` |
| `riddle-board` | the `riddle` config (`scene`, `format`...) | `"SPARROW"` |

```json
"presentation": { "photo": "kd_kitchen", "note": "This photo bothers me. Look at the counter." }   // marker in Photos and chat
"presentation": { "app": "browser", "note": "..." }                    // a lock over an app
"presentation": { "album": "kitchen", "lock": false, "note": "..." }   // album (lock, or an examine card on top)
"presentation": { "page": "cctv.example/hall", "note": "..." }         // Browser page (lock, or an examine card)
"door": { "kind": "voice" | "call" | "open" | "lead", "open": { "app", "params" }, "lead": "<id>", "delay": 1100 }
"leads": [{ "id": "fridge", "text": "Her browser code is on the fridge.", "evidence": "fridge_lock" }]   // #lead:fridge
"clues": [{ "id": "c", "title": "...", "text": "...", "fact": "One line for the clue sheet." }]
```

Leads are in-world pointers (a character's message or the detective's note tagged `#lead:<id>`, or a solve's door):
they badge the app they point to, list in Notes > Open leads with its icon, open the exact place, and clear on solve.
Every solve opens the next door within about a second (a voice note's conversation, a call, the unlocked
album/app/page, a new lead); clues with a `fact` become one line on the clue sheet instead of a card.

## Cutscenes

A case can open with a cinematic cutscene and play more with `#cutscene:<id>`: layered art with camera moves and
parallax, transitions, Kokoro-voiced lines with subtitles, a music cue, ambience and sound effects, title cards and
typed captions. Skippable (hold Skip, or tap to pause and choose Skip), captions always on, replayable from the feed
and from the phone's Cutscenes app (`save.cutscenes` lists them in the order seen). Full format: the Cutscenes
section of `docs/engine-blocks.md`; types in `src/blocks/cutscene/schema.ts`.

How to author one:

1. Draw layered art into `assets/art/` (e.g. a 900 x 1600 SVG per depth plane: sky, buildings, street, foreground).
2. Write `cutscenes/<id>.json`: shots with `layers` (`art`, `depth`), a `camera` move, an `in` transition, `lines`
   (`speaker`, `voice`, `text`), `sfx` from the shared kit (`public/audio/sfx`), `effects` (rain, fog, lightning,
   grain...), `titles`; `music` and `ambience` beds across shots.
3. `"openingCutscene": "<id>"` in case.json plays it before the first line; or tag a story line `#cutscene:<id>`.
4. `npm run voices -- <caseId>` renders the voiced lines; shots without a `duration` follow their lines.
5. `npm run dev` and open `/tools/cutscene-preview/?case=<caseId>&id=<id>` to watch and scrub (`&t=<ms>`).
6. `npm test` validates it (every art key, clip, sound, effect and transition) with the rest of the case.

## The phone (case.json "phone", all optional)

```json
"phone": {
  "apps": ["messages", "phone", "browser", "notes", "evidence", "board", "photos", "settings"],
  "dock": ["messages", "phone", "browser", "notes"],
  "wallpaper": "wallpaper", "lockWallpaper": "wallpaper",
  "clock": "07:52", "date": "Friday", "carrier": "",
  "threads": { "staff": { "name": "Ashgrove's", "members": ["Felix", "Ines"] } },
  "defaultThread": "staff",
  "albums": [{ "id": "scene", "title": "Crime scene", "photos": ["bay_floor"] }],
  "browser": { "home": "", "bookmarks": ["site.example"], "pages": [
    { "url": "site.example/page", "site": "Site", "title": "A page", "keywords": ["word"],
      "blocks": [{ "type": "heading", "text": "..." }, { "type": "text", "text": "..." },
                 { "type": "image", "art": "key", "caption": "..." }, { "type": "link", "url": "site.example", "text": "..." },
                 { "type": "results", "items": [{ "url": "...", "title": "...", "snippet": "..." }] }] } ] }
}
```

Characters are contacts from the start; `"contact": false` on a character keeps them out of Contacts until they
have written or called (an anonymous number that turns up later). Without it a case gets every standard app that has something to show (Browser only with pages or `#link`,
Cutscenes only with cutscenes), the default dock, a thread per character and the default wallpaper. Route a
character's lines to a group with `"thread": "<id>"` on the character. Standard apps: **Messages** (threads,
replies are the story's choices), **Phone** (call log, call back, contacts), **Browser** (the case's pages and a
search over them; no real internet), **Notes** (clue sheet, to-do, the case so far), **Evidence** (examine),
**Case board** (the final evidence), **Photos** (every picture received, plus albums), **Cutscenes** (replay seen
cutscenes), **Settings** (music, voices, mute, text speed, restart; the control panel has the same controls). The checker reports unknown apps, threads,
pages and art.

## Plug-in API

```ts
// cases/<id>/plugins.ts(x)
import { definePlugins, type StoryBlockProps, type EvidenceViewProps } from '../../src/plugin-api';

export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => {
  registerStoryBlock('radio', RadioMessage, { modifiers: ['freq'] });  // #radio:<art> #freq:101.4
  registerEvidenceKind('combo', { logic: { serialize: (a) => String(a) }, View: ComboLock });
  registerSound('clunk', asset('sfx/clunk.mp3'));
  registerApp('radio', { name: 'Radio', icon: RadioIcon, tint: '#223', View: RadioApp });  // then list "radio" in phone.apps
  registerCutsceneEffect('snow', Snowfall);  // cutscene overlay or shot kind: "effects": [{ "id": "snow" }]
  registerCutsceneMotion('spin', (p, ms) => ({ keyframes: [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], options: { duration: ms } }));
});
```

Registrations land in that case's own registry (no leaks between cases; core blocks can't be replaced). Options
for story blocks: `kind: 'cue'`, `collect` (fold following tagged lines in, like calls), `Takeover`
(full-screen component), `hold` (feed waits for `done()`), `pace` (typing time), `wait`, `indicator`, `modifiers`,
`turn` (how the line counts for turn-taking: `incoming`, `action`, `turn`, `none`), `read` (reading time it needs),
`nudge` (what the phone says while it waits for the player to tap it). Plug-ins may
reuse `Art`, `AnswerSlots`, `Viewer` and `sfx` from the API so they look and sound like the rest of the game.
A plug-in app's View gets `AppProps` (`phone`, `ctx`, `session`, `save`, `params`) and can use `AppScreen` /
`AppHeader` to look like the standard apps; `badge(props)` puts a number on its icon. The Quiet Vault adds a
Cameras app this way.
The validator treats plug-in tags and kinds exactly like core ones. See `cases/quiet-vault/plugins.tsx`.

## How to add a new case (checklist)

1. `mkdir cases/<new-id>` and write `case.json` (`"format": 2`, `meta.id` = folder name, characters, voices,
   clues, evidence with `"answerHash": ""`). Copy `cases/velvet-room/case.json` as a template.
2. Write `story.ink` with knots `intro`, `after_<evidenceId>` for each evidence item, and `finale`.
3. Put art in `assets/art/` (cover, avatars, evidence scenes, photos, documents).
4. Pick music: `#music:<id>` from `public/audio/music/` (or drop tracks in `assets/music/`).
5. `npm run voices -- <new-id>` renders every `#voice` line into `assets/voice/`.
6. Write `solutions.json` (never bundled), then `npm run hashes -- <new-id>`.
7. Optional: a `"phone"` section in case.json (apps, dock, wallpaper art, start time, group threads, web pages).
8. Only if the case needs something new: add `plugins.ts(x)` using `src/plugin-api.ts` only.
9. `npm test` (the case is discovered, validated, and played end to end automatically). No engine edits.

## Cases

The library shows only cases without `meta.hidden`; open it with `?all=1` (e.g. `/?all=1`) to see every case,
hidden ones included (marked Hidden).

- **Sparrow** (the library's only listed case; content only): a volunteer on a night listening line found dead at
  the foot of her stairs. Released chapter by chapter (chapter 1 of 4): a search archive of her line's log with her
  voice replies, a contradiction on the husband's account, a case-file page, an opening film and a training film.
  Bible: `docs/sparrow-bible.md`.
- **The Blue Hour** (hidden; content only, no plug-ins): a forged painting at an auction house,
  nine evidence items and a case board of ten lots. Uses the scene pick, the sightline tool, the compare tray and
  the case board's lot cards and clue strip, all as config. Its phone (case.json `"phone"`): a staff group chat
  (Felix, Ines, Margit, Yuki) beside private threads, a harbour wallpaper, the clock from 07:52, and six web pages
  (the auction house, the lot, phone bidding, a news story, the painter, the insurer) linked from a message.

## Sample cases (both content only, hidden from the library)

- **The Velvet Room** (noir, Bombay 1958): opens with a 38-second cutscene (`cutscenes/cold_open.json`), then messages, voice notes, an incoming call with a declinable log,
  photo and document, three visual riddles (a doctored setlist, a mirrored photograph, a rotary-dial redial
  card) and a case board finale. Real Kokoro voices.
- **The Quiet Vault** (heist): registers a `#cctv` story block (a live camera feed with ticking timestamp)
  and a `safedial` evidence kind (a hundred-number vault dial) through `plugins.tsx`, plus its own sound.
  It also adds its own phone app, **Cameras** (every camera feed shared so far), with `registerApp`, and puts it
  in the dock from case.json.

`cases/two-loops` and `cases/sample-study` are engine-v1 content kept in the repo but unlisted (they have no
case.json, so discovery skips them).
