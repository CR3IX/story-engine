# Lessons from using this skill (keep adding, newest first)

## Applying blocks v6 to Sparrow (hook, clarity, ambient, social, tone, recap; Dec 29, 2026)

- **The formats were in the code before the doc**: `src/engine/social.ts`, `ambient.ts`, `tone.ts`, `recap.ts` and
  `checksV6.ts` open with a comment that is the spec. Read them when `docs/engine-blocks.md` lags.
- **Hook = a pair the player taps, then a reply that names it.** Two pictures in the first lines (the last screen with
  "Opened 23:48", the police note with "23:36") and a single choice "Wait. Look at the times." land the "wait, that's
  wrong" inside the 120-word budget. Don't put the hook's numbers on the chapter card: it pre-chews the moment; ask a
  plainer question there and put the sharp one on a `#recap` line.
- **The 120-word budget counts every choice branch**, and a choice counts twice (its bracket and its `#me` line). For
  the intro, prefer one-option replies; cut words, not turns.
- **Tone**: `* [Reply. #tone:Daniel-1]` (tag inside the brackets) so the next line can react; branch with
  `{ - tone_Daniel < 0: ... - else: ... }`; add at most one line per branch so pacing holds on every path; never put a
  lead or clue inside a branch (the checker plays both ends of the range).
- **Ambient lines go after a knot's lead line** (they arrive quietly while the player works) and just before an odd
  message you want to stand out. Give the group's members `thread: "<id>"` so their lines route without `#thread`.
- **Social posts reuse existing art or are text only** (writers don't make art). A post whose photo is an evidence's
  `presentation.photo` presents that evidence; share it with `#share:<post>` and point the lead at it with
  `open: { app: "social", params: { post } }`.
- **Regex traps in the proof**: "she sent" matches `(he) sent` in the case file's "never says who sent" check.

## Finishing Sparrow (chapters 2-4) under the pacing rule (Dec 29, 2026)

- **Pacing v5 is engine-checked** (`src/engine/pacing.ts`, run by `npm run validate`): at most two incoming items,
  then a turn. Counts as incoming: messages and narration; as a tap action that resets the count: voice notes,
  photos, documents, links; as a turn: a choice, a solve, a call, a cutscene, a chapter card; neutral: `#me` lines
  and cues. Write knots as "one or two lines, then `* [reply]`", and end on the photo or link that carries the next
  item. Calls: alternate the caller with `#me` lines so no caller says three things in a row. Check early with
  `pacingIssues(def, source)` from a script: it gives the knot and line.
- **A solve abandons any open choice** (the session jumps to `after_<id>` with ink's `ChoosePathString`). So the line
  that presents the next evidence (its photo, link or lead) must come after the knot's last choice, or a fast player
  skips everything after that choice, clues included. The proof checks it for every item.
- **The finale knot must reach "Case closed" with no choice**: the case test's playthrough stops at `finishedAt`. Use
  turns that need no choice (a cutscene, a voice note) to keep its pacing.
- **Rewriting a chapter for pacing without re-rendering voices**: keep every voiced line's words exactly and add the
  turns around them (choices, `#me` call lines, which need no clip). The proof compares each voiced line with
  `assets/voice/manifest.json`; `npm run voices -- <id> --dry-run` must say the old clips are "unchanged".
- **Albums can't be hidden** (no `requires` on `phone.albums`), so a lock planned "over the Backup app" for chapter 3
  would sit in Photos from chapter 1. A browser page with `indexed: false`, reached only by a `#link`, and a
  `presentation.page` lock is the clean place for a later chapter's locked store.
- **Riddle-board on a page**: `presentation: { page, lock: false }` puts the examine card on the page; the board's
  `compare` tray can hold crops of the page picture plus another picture (`svg: "@art:<key>"`), which is how a
  two-picture mapping (door camera to portraits) fits one board.
- **Make the trap a word match and the answer a thing match.** The letters page works because three letters echo
  the clues' words ("dead slow", Lamplight, gulls) while only one portrait has the camera's three objects. Prove each
  decoy shares at most one object, and plant the answer twice (Vass's letter echoes Gull's own log).
- **Absences make good compare twists** ("her midnight trip is missing"): count 2 forces the player past the obvious
  added bar.
- **A clock in the picture fixes an overlay that lies**: keep the overlay's minutes right and its hour wrong, so the
  answer is unique (the church gives the hour, the stamp the minutes); reject the 12-hour reading ("At night?").
- **Remove old plants that now give an answer away**: chapter 1's sticky note "PIN (from Daniel): 0203" would have
  handed chapter 3's lock to the player; it was never drawn, so the brief was changed. Search briefs for every new
  answer before shipping.
- **Ambiguous dates need a second plant**: "2 · III" could be 3 February; Daniel's eulogy ("Every March... her day")
  settles the month, and the proof reads it from the cutscene JSON.
- **The meta's unstated answers**: put at least one deduction in the case file that no line states (Sparrow's 23:47
  message was Daniel's; he typed from the bedroom), and prove the story never says it.
- **Generate placeholders and regions from one data file** (coordinates once): the SVG, the case.json regions and the
  brief all agree, and the proof re-reads the SVG. Mark drawn things with ids and `data-*` attributes (bars, cables,
  waveform events) so the proof can parse them.
- **Voices for an anonymous number**: give `Unknown` a `voices` entry (Daniel's voice) so a voice note from the hidden
  number can be rendered without making it a second character.
- Chapter dates: there is no `#date` tag, so the lock screen keeps `phone.date` for the whole case; say the day on each
  chapter card instead.


## Rebuilding Sparrow chapter 1 as visual evidence (Dec 28, 2026)

The owner's v4 rules (visual, two presentations, never clueless, leads, doors, one burning question) arrived after
chapter 1 shipped with a search, a contradiction and a case file. What the rebuild taught:

- **Read `src/blocks/evidence/visual/logic.ts` and `src/engine/types.ts` first** if `docs/engine-blocks.md` lags:
  the exact fields (`picture`, `regions`, `presentation`, `door`, `leads`, `fact`) were there before the doc.
- **The checker wants a clue from every evidence.** With facts, that is easy: move the story's `#clue` for the
  item's own discovery onto the evidence (`item3` gives `opened_after`).
- **Presented evidence needs no `#evidence` tag**, and must not get one: a lock over an app is found at the start
  (gate it with `requires` if the story must come first), a photo's puzzle when its line arrives.
- **Tags alone on a line attach to the next line** (ink): `#photo:x #speaker:Agnes` on its own line merged into the
  next message. Give every photo line a few words of text.
- **Reuse rendered clips only for identical text.** New lines in a confession went out as texts between existing
  voice notes (a man typing the shameful part, then speaking) so no voice render was needed; calls' `#incall` lines
  need clips, so a call can only keep lines whose clips exist.
- **A window, not a point.** A photo between two messages fixes a window (23:19-23:20): accept every minute with
  `$any` and prove the window equals the accepted set.
- **Make the twist answer plausible and harmless.** The readable time on Daniel's screen (22:51) is the rusher's
  answer, and it wouldn't even break his alibi: the player feels the miss.
- **Plant the object in pictures before the inspect** (the mug in three images), and write it into each art brief
  identically ("Ruth's mug" paragraph), or the aha becomes a guess.
- **Patterns must span the grid** (all rows and columns) or a shape fits in several places; use `reversible`.
- **Raise `meta.version`** when evidence ids change, so old saves restart instead of resuming into knots that no
  longer exist.
- `scripts/check-case.mts` now reports "reached the chapter N stop" for a partial build instead of "did not finish".
- The old `strip` helper in puzzle checks (`/#[a-z]+(:[^#\n]*)?/`) swallows the next line when lines are joined
  with spaces; strip `#recap`/`#title` values to the next tag and other tags to one word, and join with newlines.

## Writing Sparrow chapter 1 (Dec 28, 2026)

The v3 evidence kinds landed in `src/blocks/evidence/v3/` while chapter 1 was being written. Until
`docs/engine-blocks.md` documents them, `src/blocks/evidence/v3/logic.ts` (config types and checks) and
`src/engine/types.ts` (`ArchiveRecord`, `TermDef`, `PhoneConfig`) are the reference. Read them before writing
configs; don't invent field names from the spec. What tripped me, so it doesn't trip you:

**Search**
- Archives live at the top of case.json (`"archives": { "<id>": { "title", "records": [...] } }`); the evidence
  only points at one (`"config": { "archive": "<id>", "cap": 5 }`). The solution is the key record's id; opening
  it solves the item. There is no "key" flag and no start view: the list is empty until the player types.
- Matching is whole words, no stemming: **every** query word must be in the record (text, title, speaker, date),
  and if the record has `findBy`, the query must also contain one of those words. So the key record must contain
  every word of the phrase that points at it. Sparrow's first key said "the fourth one sings" while Daniel said
  "the step that sings": typing Daniel's phrase found nothing. Fixed by putting "the step that sings" in the key.
- Words shorter than `minLength` (default 3) are dropped from queries: "13", "1 Dec" and times like "23:48"
  (split into "23" and "48") don't search unless you lower `minLength`.
- Results are oldest first in archive order: list records chronologically.
- Give every record a `title`: the record screen shows the title, else the character's name, else "Record"
  (speakers who aren't characters, like an anonymous caller, show as "Record" without one).
- Metadata the player must notice (read or opened times) goes in the `date` string, e.g.
  `"Thu 10 Dec, 23:47 · opened 23:48"`. It is searchable too.
- `terms` on a record are collected when it is opened; `requires` hides a record until a later chapter.
- The `archive` app shows search evidence on the home screen; rename it with `phone.names` (`"archive":
  "Lamplight"`) and dock it.

**Contradiction**
- Locker ids: `photo:<art>` (every `#photo:` and `#doc:` and album picture), `clue:<id>`, `rec:<recordId>`
  (opened archive records), `msg:<id>` (a message tagged `#item:<id>`). Solution `{ "line", "item" }`.
- When two items carry the same proof (a screenshot and the log record it shows), accept both with
  `{ "$any": [ {...}, {...} ] }` in solutions.json; `npm run hashes` writes `altHashes`.

**Case file**
- Blanks are `{id:kind}` inside sentences; groups are checked whole. Each blank has exactly one value, compared
  after upper-casing and stripping spaces and punctuation, so "Marek Lind" is not "Marek". Use
  `"typing": false` (chips of collected terms only) and make each answer exactly a term's `text`.
- Terms (`"terms": [{ id, text, kind, aliases }]`) are collected by tapping them in any text: messages,
  transcripts, pages, notes, clue cards. Not in images: if a fact lives in a document picture, also say the
  term in a message.
- Give each blank kind two or three decoy terms. With `termStyle: "marked"` every occurrence is underlined, so
  keep the list short and skip names that appear in every line (the victim's).
- A chapter page should be mostly deduction (page 1: "back door" from the police note, "wine glass" from
  "six years sober"); one recap blank at most.

**Story and phone**
- `#sfx:` in ink knows only the core UI sounds (`message`, `paper`, `clue`, `ring`, ...) and `assets/sfx/`. The
  cinematic kit (`phone_buzz`, `door_creak`, `rain`...) is for cutscenes only. A new message already makes a
  sound; don't add one.
- Lines after an `#evidence:` line still arrive. Use it: hand over the archive, then let a voice note in another
  thread bring the word the player needs (it arrives as a notification while they are searching).
- Every character is a contact from the start, including an "Unknown number" that writes only at the end.
- A cutscene line's `speaker` only needs a `voices` entry, so the victim can speak in films without becoming a
  contact.
- `voices` entries of the form `{ "voice": ... }` are not clips; the check script ignores them.

**Partial builds** (engine support landed Dec 28, at Sparrow chapter 1's release)
- Ship chapter by chapter with `meta.chapters` (whole case) and `meta.released` (this build). End the last released
  chapter on a stop line `Chapter 2 · Title #title:Coming soon #chapter:2` then `-> DONE`, in that chapter's last
  `after_<evidence>` knot. No evidence is `final` until the last chapter, and `finale` isn't needed until then;
  the checker and the case tests play to the stop. Don't hide the case.
- When the next chapter ships: the stop line becomes the first line of knot `chapter_2` (`#title #chapter:2`), the
  previous chapter ends with `-> chapter_2`, `released` goes up, and `meta.version` stays the same, so saves
  waiting at the stop carry over and resume at `chapter_2`.
- `npm run voices` now renders voices inside archives (`speaker` + `voice` + `text`, optional `say`, `phone`) and
  any voiced object in an evidence config.
- `"contact": false` on a character keeps an anonymous number out of Contacts until it writes or calls.
- `#sfx:` in the story may now use the shared cinematic kit too (the checker used to refuse it).
- `scripts/check-case.mts` validates and plays a case with stand-in clips, so you can check everything before
  voices are rendered.

**Craft**
- Agnes's first ask came to ~116 words before the first evidence: the budget is tight. Cut greetings, let the
  opening film carry the setting, and give the client one question ("Was he a stranger?") instead of a briefing.
- The symmetry trap is real: "someone read it at 23:48 while Daniel slept" could also mean "an intruder", which
  would make the chain line the false one. A police note confirming the chain from the crew's side made the
  contradiction unique.
- Write the bible's later chapters against the shipped kinds, not the spec: two chapter 4 items had to be
  re-specified (one search key per item; a recording became a second archive of one-minute segments).
