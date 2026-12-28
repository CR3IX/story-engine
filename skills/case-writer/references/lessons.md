# Lessons from using this skill (keep adding, newest first)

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
