# Production: files, case.json, voices, art briefs, checks

Exact formats change; the sources of truth are `README.md`, `docs/engine-blocks.md` and `src/engine/types.ts`.
Use `cases/sparrow/` as the template for a v3 phone mystery, `cases/blue-hour/case.json` for web pages.

## The case folder (content only)

```
cases/<id>/
  case.json            data: meta, characters, voices, phone, clues, evidence, openingCutscene
  story.ink            the story (knots intro, after_<evidenceId>, finale)
  cutscenes/<cs>.json  one file per film (picked up by folder convention)
  solutions.json       plain answers, never bundled (tests and npm run hashes)
  assets/art/          <key>.svg|png|jpg|webp (avatars, photos, docs, wallpaper, cutscene layers)
  assets/voice/        <clip>.mp3 written by npm run voices (never by hand)
  assets/music/        optional case tracks (#music:<id>)
  assets/sfx/          optional case sounds (#sfx:<id>)
  plugins.ts(x)        only if a mechanic is truly case-specific (src/plugin-api.ts only)
docs/<id>-bible.md        the bible
docs/<id>-art-briefs.md   briefs for illustrators
```

No engine file names a case; discovery is by folder. Never edit `src/`, `cases/index.ts` or tests for a case.

## case.json essentials

- `"format": 2`; `meta`: `id` (= folder), `version` (bump when evidence changes shape; not when a new chapter is added, or saves won't carry over), `title`, `blurb` (2
  sentences, no spoiler), `minutes` `[60, 120]`, `difficulty`, `cover`, `order`; `hidden: true` keeps a
  work-in-progress out of the library (still checked; the library's `?all=1` shows it); `chapters` (whole case)
  and `released` (this build) ship it chapter by chapter (README, "Releasing a case chapter by chapter").
- `me`: the detective's display name ("You").
- `characters`: keyed by the name used in `#speaker` / `#call`: `name`, `art`, `role` (shown on calls), `color`,
  `thread` (default thread), `contact: false` (not in Contacts until they write or call). Every character is also a contact in the Phone app, so an anonymous caller is a
  character too.
- `voices`: speaker key → Kokoro voice (see below).
- `openingCutscene`: id of `cutscenes/<id>.json`.
- `clues`: `{ id, title, text, fact?, art? }`. Every clue must be given by some evidence or a `#clue:` tag; every
  evidence gives at least one. `fact` is the one line the clue sheet and the solve stamp show (no clue card).
- `evidence`: `{ id, kind, title, prompt, thumb, config, answerHash: "", clues, hints (3-6), requires?, final?,
  wrongFeedback?, app?, flags?, presentation?, door? }`. Exactly one `final: true` (in a partial build, none).
  `presentation` (visual kinds): where it lives, one of `photo` / `app` / `album` / `page`, plus `note` (the
  detective's note) and `marker`. `door`: `{ kind: voice | call | open | lead, open?, lead?, delay? }`.
- `leads`: `[{ id, text, evidence?, open?, until? }]`, given by `#lead:<id>` on a story line or by a door. `"@art:<key>"` strings in config resolve to art.
  `app` picks where it opens (search defaults to the `archive` app, casefile to Notes); `flags` are set on solve
  (e.g. one that lets `#deleted` messages be recovered).
- `terms`: collectible words `{ id, text, kind, aliases? }` (kinds: person, place, time, object, or any word) and
  `termStyle` (`marked` underlines them, `hidden` needs a long-press).
- `archives`: searchable records by archive id (`{ title, records: [{ id, text, title, speaker, date, voice?,
  art?, requires?, findBy?, terms? }] }`), used by `search` evidence.
- `solutions.json`: the plain answer per evidence id; `{ "$any": [main, other] }` for several accepted answers.

### The phone section

```json
"phone": {
  "apps": ["messages", "phone", "browser", "notes", "evidence", "photos", "cutscenes", "settings"],
  "dock": ["messages", "phone", "browser", "notes"],
  "wallpaper": "wallpaper", "lockWallpaper": "lock",
  "clock": "21:40", "date": "Saturday", "carrier": "",
  "threads": { "<id>": { "name": "Shown name", "members": ["A", "B"] } },
  "defaultThread": "<id or character>",
  "albums": [{ "id": "scene", "title": "Police photos", "photos": ["<art>", "<art>"] }],
  "browser": { "home": "<url>", "bookmarks": ["<url>"], "pages": [ { "url", "site", "title", "keywords", "indexed", "blocks" } ] }
}
```

- Decide whose phone the player holds. Usually the detective's own phone, with the victim's phone or archive
  opened as evidence. Say it in the bible.
- `apps`: list only what the case uses; the board app only if the finale uses the case board; `archive` for a
  search archive on the home screen. `names` renames apps (`{ "archive": "Lamplight" }`). `locks` puts an
  `unlock` evidence over an app; albums and web pages take a `lock` too.
- Web pages are case data (no real internet). Use `.example` domains or invented ones that can't be real.
  Pages are found by search (`keywords`) unless `"indexed": false`. A page is evidence carrier, not lore dump:
  3-6 blocks.
- Albums hold pictures the player has "on the phone" from the start (police photos the coordinator sent).
- The checker reports unknown apps, dock entries not in apps, missing art, unknown `#thread` / `#link`
  targets, page links to missing pages.

## Voices (Kokoro)

`tools/voices/README.md` has everything. In short:

- Cast in `voices`: a palette role (`woman_warm`, `woman_soft`, `woman_mature`, `older_woman`,
  `woman_british`, `man_warm`, `man_deep`, `man_rough`, `man_young`, `older_man`, `man_british`) or a raw
  Kokoro id (`af_heart`, `bf_emma`, `bm_fable`, `am_onyx`...) or `{ "voice": "bf_emma", "speed": 0.92 }`.
- Cast for contrast: no two speakers in a scene on the same voice; mix American and British voices for a
  global feel; the victim gets the warmest, clearest voice (the player will listen to her most).
- Every `#voice` line, every `#incall` line from a caller, and every cutscene line with `voice` is rendered by
  `npm run voices -- <id>` (`--dry-run` first lists them). Calls are phone-filtered automatically.
- Voiced lines inside case data are rendered too: archive records (`speaker`, `voice`, `text`, optional `say`
  and `phone`) and any object in an evidence config with `voice` and `text`. Voice notes stay clean; calls get the
  phone filter; set `"phone": true` on a cutscene line or record that is heard down a phone line.
- Setup once per machine: `bash tools/voices/setup.sh` (needs Python 3.10-3.12, ffmpeg, huggingface.co).

## Art briefs

One section per art key (template: `templates/art-briefs.md`). For each: file name, size and format, what it
shows exactly (every object, its position, the light), the details that evidence depends on (a time on a
screen, a sticker on a window, a typo), what must **not** appear (spoilers), and the style. Cutscene layers:
one key per depth plane, transparent PNG or SVG at 900 x 1600, with notes on bleed (the camera moves up to
about 10%). Keep text on images legible at phone size (min 28 px at 900 wide).

House style (`docs/art-direction.md` for older notes): clean, modern, iPhone-like UI for anything on a
screen; photographic or painterly-realistic for photos; cinematic, low-key lighting for cutscenes.

## Checks (what each catches)

| step | catches |
|---|---|
| `npx tsx --import ./tools/ink-loader.mjs skills/case-writer/scripts/check-case.mts <id>` | everything below the voices line, with stand-in clips: run it before voices exist |
| `npm run validate` | ink compile errors, unknown tags, missing knots, threads, links, art, clips, music, evidence never handed over, clues never given, cutscene format |
| `npm run voices -- <id> --dry-run` | lines without a cast voice, clip id reuse |
| `npm run hashes -- <id>` | writes answer hashes from solutions.json (needs the kinds registered) |
| `npm test` | the case plays end to end on both choice paths, every clue collected, finale told |
| `npx tsx tools/puzzle-checks/<id>.ts` | each puzzle's one answer, rushed readings rejected, brute-force cost, leads, doors, first-touch budget (you write it; see `sparrow.ts`) |
| headless run, cutscene preview | layout, timing, console errors |
| hand play, sound on, as a stranger | first touch under 60 s, no scrolling walls, nothing guessable, every hook lands |
