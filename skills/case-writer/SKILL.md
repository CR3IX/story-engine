---
name: case-writer
description: Use when writing, planning or revising a detective case for the Nightdesk phone engine in this repo (cases/<id>/) - pitching a mystery, writing its bible, designing visual evidence that lives on the phone and on a board (inspect, visual-unlock, compare, sequence, match, riddle-board, with leads and doors; search, contradiction, timeline, trace and casefile as supporting steps), proving each puzzle has one answer, writing story.ink for the phone, writing cutscene JSON, casting Kokoro voices, writing art briefs, or checking a case before the owner plays it. Gives the house rules, the craft method and the production checklist so every case is consistent and needs no engine edits.
---

# Case writer: building a mystery on the Nightdesk phone

You are writing a case: a self-contained mystery the player solves on an in-game phone in 1 to 2 hours.
The engine already exists. A case is **content only**: `case.json`, `story.ink`, `cutscenes/*.json`,
`assets/`. Your job is story, evidence and settings, never engine code.

Read these before you write anything, because they change as engineers build and the skill points at them
instead of copying them:

| what | where |
|---|---|
| Owner's standing rules, feedback history | this file, section 1 (and `docs/rethink-2026-12-28.md` for why) |
| Story tags, phone config, cutscene format, plug-in API | `docs/engine-blocks.md`, `README.md` |
| Owner's evidence rules (visual, two presentations, never clueless, leads, doors, burning question) | `docs/visual-evidence-v4.md`; craft in `references/evidence-design.md` |
| Visual kinds (inspect, visual-unlock, compare, sequence, match, riddle-board), presentation, leads, door, facts | `docs/engine-blocks.md` "Visual evidence v4"; else `src/blocks/evidence/visual/logic.ts`, `src/engine/visual.ts` |
| Supporting kinds (search, unlock, contradiction, timeline, casefile, trace) | `docs/evidence-kinds-v3.md` (spec); configs in `docs/engine-blocks.md`, else `src/blocks/evidence/v3/logic.ts` |
| What a good visual riddle is (the quality bar) | `docs/research.md`, last section (real Thinky Dailies visual riddles) |
| Types of case.json (archives, terms, phone) | `src/engine/types.ts`, `src/blocks/cutscene/schema.ts` (read only; never edit `src/`) |
| A lived-in phone (social app, ambient threads, recap card, tone choices, hook, clean ending) | `docs/blocks-v6.md` (owner's words), `docs/engine-blocks.md` "Blocks v6"; craft in `references/lived-in-phone.md` |
| Worked examples | `cases/sparrow/` (chapter 1: three visual items + a search; proof `tools/puzzle-checks/sparrow.ts`), `cases/velvet-room/cutscenes/cold_open.json` (cutscene), `cases/blue-hour/case.json` (phone section, web pages) |

Craft detail lives in `references/`: `mystery-craft.md` (story), `evidence-design.md` (evidence),
`ink-for-the-phone.md` (story file), `lived-in-phone.md` (social, ambient threads, recaps, tone, hook, ending), `cutscenes.md` (films), `production.md` (files, voices, art, checks),
`lessons.md` (format gotchas found by using this skill: read it before writing configs). Templates are in
`templates/`; `scripts/check-case.mts` checks a case before its voices exist. Read the reference for the step
you are on.

---

## 1. The owner's standing rules (non-negotiable)

Quoted where they are his words. A case that breaks one of these is not done, however good it reads.

1. **Global, impersonal.** No named country; names from many origins; nothing Tamil- or India-specific
   ("It has to feel like global"). The player is the outside detective: "it should not be personal" (no dead
   relative, no backstory for the player, nobody the player loves in danger).
2. **"An awesome mystery like a silent patient."** A psychological core, a twist that recontextualises what
   the player already read, dread, stakes. Not a heist, not a puzzle box with a story stapled on.
3. **Puzzles are visual, made of the story's own things.** "i would still like the puzzles to be visual kind": every
   puzzle is a picture the player looks at and notices something in (a photo, a screenshot, a lock screen, a page).
   He "hated" The Blue Hour's abstract picture riddles ("definitely not interesting") because they were tricks
   stapled to a story; a visual puzzle here is the case's own object (her phone's lock, his photo of her, the stairs)
   at the Thinky Dailies bar (`docs/research.md`, last section). Exactly one valid answer, solvable by anyone,
   multi-step, with a twist that stops a rusher, brute force resisted.
4. **Two presentations.** "how it is brought up can change ... It can actually come up as an exact visual puzzle
   lined up on a board as well": each puzzle lives where it would on the phone (`presentation`) and on its board.
5. **Never clueless.** "it shouldnt feel wierd or clueless when its on the phone", "how do i know where to look": an
   examine marker, the detective's note, an input that says what it wants, and a **lead** given in-world.
6. **Every solve opens the next door within seconds** (his "agreed"): a voice note, a call, an unlocked app or
   album, a new lead. No explanatory clue cards; the clue sheet gets one line (`fact`).
7. **One burning question per chapter**, on the chapter card, answered or turned by the chapter's evidence.
8. **The finale is a true meta** on the case file: it needs pieces from every chapter; the story never states
   the answer first.
9. **Cutscenes.** The story starts with a skippable cutscene; "cutscenes should be as cinematic as possible
   voice, music, sound effects". Seen cutscenes replay in order from the phone's Cutscenes app.
10. **The phone.** "A phone with apps and a chat app, notifications, browser", not one long conversation.
   Lines come one at a time; little text at once; characters send **voice notes**; **surprise calls**.
   "i want the ui to look clean like an iphone": anything a case draws as phone UI (screens in photos, web pages,
   lock screens, app icons) stays clean and minimal in our own original style, never Apple's icons or assets.
11. **Banned:** a ticking clock, an interrogation room, red string. Call them evidence and clues, never puzzles.
12. **Plug and play.** A new case needs only "new assets, a new storyline, and a few stuff"; never edit the
   engine for a case. If a case truly needs code, it is a plug-in (`plugins.ts`) through `src/plugin-api.ts`,
   and you should first ask whether the need is generic (then it belongs in a core block, built by an engineer).
13. **"Optimize for time."** Short lines, short chapters, first touch within 60 seconds of the opening film,
    no chores (no repeated clicking, no memory tests). Give milestones, never time estimates.
14. Phone audio: iPhones block autoplay until a tap. Never rely on sound starting by itself.

---

## 2. Workflow (do the steps in order)

1. **Pitch** (references/mystery-craft.md). Three loglines, each with hook, twist, why it suits a phone. Pick
   one with the owner if he is available; otherwise pick and say why.
2. **Bible** (`docs/<case>-bible.md`, template `templates/bible.md`). Truth first: the true timeline to the
   minute, then what each character believes and says, then the twist and its fair clues, then the chapter plan,
   then the evidence list for every chapter, then the finale. Write the whole case's bible before chapter 1.
3. **Evidence design** (references/evidence-design.md). Per chapter: the burning question, then three or four
   visual items. For each: where it surfaces and its lead, the board, the picture (exact contents), the answer
   format, the solution chain, the twist, why one answer, brute-force guard, tiered hints, the door, a one-line fact.
   Then **prove** them in `tools/puzzle-checks/<case>.ts` (ALL CHECKS PASS) before writing the story.
4. **Phone design**: which phone the player holds, its apps, threads, contacts, albums, web pages
   (references/production.md, "case.json").
5. **story.ink** (references/ink-for-the-phone.md). One chapter at a time; read it aloud; cut.
6. **Cutscenes** (references/cutscenes.md). Opening film first (45-75 s, 6-9 shots); others only where a film
   beats a message.
7. **Voices**: cast in case.json `voices`, then `npm run voices -- <id>` (references/production.md).
8. **Art briefs** (`docs/<case>-art-briefs.md`, template `templates/art-briefs.md`): every art key with exact
   contents, size, layers and the details evidence depends on. Evidence pictures get coordinates in the picture's
   units, the twist detail called out, and a "must not show" list; ship placeholder SVGs with that geometry.
9. **Check** (section 6). Then hand-play it yourself as a stranger would.

Build a chapter at a time and stop at a clear "Chapter N coming soon" when only part is ready; the owner
wants to play early (rethink, section 4).

---

## 3. Story in one page (details: references/mystery-craft.md)

- **The engine of a mystery is a gap between what happened and what the player is told.** Write the true
  timeline first, to the minute; every statement in the game is someone's version of it.
- **The twist recontextualises.** The best twist changes the meaning of lines the player has already read
  (in Sparrow, Ruth's kind replies were messages to the detective). Test: list five lines from chapter 1 that
  read differently after the twist. If you can't, the twist is a surprise, not a twist.
- **Fair play.** Every fact the solution needs is on the phone before the finale, findable by noticing. Plant
  each key clue twice, in different apps. A clue may mislead by context, never by lying in narration.
- **Suspects.** Three to four, each with a secret that makes them look guilty and a reason the player can
  clear them by evidence (not by the story saying so). The culprit is in chapter 1, likeable and helpful.
- **Unreliable statements.** Characters lie, misremember and protect people; each lie is a future
  contradiction item. Narration (lines with no speaker) never lies.
- **Pacing.** Four chapters of 20-30 minutes, each: one burning question, a cold open or call, three or four
  visual evidence items (plus at most one supporting step), a
  reveal, a hook. Chapter 1 hooks in the first minute. Every chapter ends on a question the player wants
  answered, ideally delivered by a surprise call or a message from someone unexpected.
- **Tone.** Dread over gore. Care with real harm: no self-harm content, no sexual violence, no harm to
  children; coercive control and violence are written from their effect, not with relish.

## 4. Evidence in one page (details: references/evidence-design.md)

Visual kinds (rules `docs/visual-evidence-v4.md`; configs `docs/engine-blocks.md`, "Visual evidence v4"):
`inspect` (tap the detail in a picture), `visual-unlock` (a lock whose answer is read from a picture elsewhere: PIN,
pattern, wheels, pictures, slider, word), `compare` (two pictures of one view: tap what changed), `sequence` (order
pictures), `match` (connect pictures to pictures), `riddle-board` (a picture and a typed answer, Thinky-style).
Every item sets `presentation` (where it lives: a photo, a lock over an app, an album or a page; the board comes
free), a `lead` (case.json `leads` + `#lead:<id>` on the line that gives it), a `door` (what opens within seconds)
and gives a clue with a one-line `fact`. Supporting steps (search, contradiction, timeline, trace) may sit between
visual items; the casefile is the finale's form.

Every item must pass these tests (write them in the bible; prove 1-3 in the puzzle-check script):
1. **One answer.** Name it; enumerate the answer space; every near miss fails for a visible reason.
2. **Noticing, with a twist.** The input comes from something seen elsewhere on the phone; three to five steps; a
   rushed reading gives a plausible wrong answer that the engine rejects with a kind line.
3. **Anti-brute-force.** Lockouts (`tries`, `cooldown`, `growth`) or batch checks; compute the cost.
4. **Never clueless.** A lead that says where to look, the detective's note, an input that says what it wants.
5. **It opens a door.** Within seconds a person reacts, a call rings, an app or album opens, a lead appears. If the
   only result is a fact on the clue sheet, redesign it.
6. **It is the story.** The picture would exist without the game (a police photo, a husband's snapshot, a lock).

Hints: 3 to 6, tiered from where to look to nearly the answer. The question asks what the investigation needs
("When did he take this?"), never the trick.

## 5. Writing for the phone in one page (details: references/ink-for-the-phone.md)

- One line = one message bubble = one beat. 4 to 18 words is the norm; 30 is the ceiling. People text in
  fragments. Never paste a paragraph. At most 2 incoming lines, then the player's turn (section 5b).
- Before the first evidence: at most about 120 words. The player should touch something within 60 seconds
  of the opening film.
- Route by thread (`#thread:`, or a character's default thread), move the clock (`#time:`), send links to
  in-game web pages (`#link:`), photos and documents (`#photo:`, `#doc:`), voice notes (`#voice:`), calls
  (`#call:` then `#incall` lines, `#endcall`). Visual evidence needs no handover: send the photo it lives on and
  tag the line that points there with `#lead:<id>`. (`#evidence:<id>` remains for items with no presentation.)
- Each after_<id> knot opens with someone reacting or a call (the door), and moves the case on.
- Give each character a texting voice (punctuation, length, emoji or none, typos) and keep it; typos and
  habits can be clues, so log them in the bible.
- Voice notes for feeling, texts for facts, calls for surprises. A call interrupts: use it at most once or
  twice a chapter, and never to re-explain a solve.
- Never announce a solve twice. The clue card says what was found; the story reacts (a person flinches, a
  new door opens).

## 5b. Human pace (the owner's rule; details: references/ink-for-the-phone.md "Human pace")

> "one more major opinion, which will turn a 4 out of 10 to a 8 out of 10 is, so I was being overloaded with
> information... a human texts with me. He doesn't rapidly send like a bunch of texts autoplay the voice notes and
> stuff. So there should be zero autoplay... it should be written in a way that I have to do something so that I'm
> engaged in it. Let's say one text comes from there. I respond to that. Then the next comes. Maximum of two from
> the other side. Or with a note. So it should be in the speed of human... And apply it everywhere. I shouldn't be
> context overloaded at any point in the game." (the owner, Dec 29, 2026; docs/pacing-v5.md)

- **At most 2 incoming lines in a row, then the player's turn.** Incoming = a message, a photo, a voice note,
  narration from the other side. The player's turn = a reply (`* [Go on.]`, `* [Send it.]` are fine), a tap
  action (a `#voice:` note, a `#photo:`, a `#doc:`, `#evidence:` or `#link:` line: the player taps it), a call
  (`#call:` rings and waits for Answer), a chapter card or a cutscene. The detective's own `#me` lines don't count.
- `npm run validate` fails a case that breaks it, naming the knot and the story.ink line: `pacing: knot "intro",
  story.ink line 20: "..." is incoming item 3 in a row`. Fix it by giving the player a reply or a tap before it,
  or by merging two short lines. Every choice path is checked.
- At runtime the phone never delivers a 3rd incoming line before the player acts; it shows "Play the voice note
  to go on" / "Open the photo to go on" (or a bare Continue for a broken case). Don't rely on that: write turns.
- Zero autoplay: voice notes play on tap (and hold the story until played), calls ring until answered,
  cutscenes wait on "Tap to play", chapter cards wait for a tap. Nothing you write starts sound by itself
  except `#music` and `#sfx` cues.
- Reading time is automatic (230 words a minute plus a beat, at least 1.8 s; a short human pause after the
  player's reply, then typing proportional to the length). Don't add `#pause` to slow the chat down; use it
  only for a dramatic beat.
- Opt-out, rarely: `#burst` on a line makes it neither count nor wait (a cutscene-like rush, e.g. a flood of
  group messages at the moment of a reveal). Each use needs a reason in the bible. A case can tune the rule in
  case.json `"pacing": { "maxIncoming": 2, "wpm": 230, "minMs": 1800 }`; keep the defaults.

## 5c. A lived-in phone, tone and a clean ending (blocks v6; details: references/lived-in-phone.md)

> "See, I answered before the next one comes in. Is not a must for every message, but you try to make it more
> human. The goal is my context should not get overloaded. As a human being, I cannot read so fast. I have to go
> through stuff slowly. And the world has to react to me, not the world shouldn't throw its reaction on me."
> "never autoplay a voice note here." He picked "small choices change tone, not the ending", and turned down
> characters reacting to what he digs into, a final accusation scene, messages deleted while he watches, time of day
> mattering, and a notebook. "every chapter ending on a cliffhanger is fine. But once the case is solved, it
> shouldn't end in a cliffhanger." (the owner, Dec 29, 2026; docs/blocks-v6.md)

- **The hook rule.** The first real "wait, that's wrong" moment comes within about two minutes: evidence, a photo
  or post to examine, a deleted or edited message, a lead. No long reading before doing ("Cool, crack it"). Name
  things plainly the first time ("I didn't know what light watch is"). The checker warns `hook:`.
- **Ambient threads.** Give the phone a life: a group chat about a cake, a dentist reminder, the bakery's post.
  Mark the thread `"ambient": true` in `phone.threads` (or a line `#ambient`); its lines arrive quietly, never take
  a turn, never interrupt. Never a clue in them (checker error). The checker warns `lived-in:` when a case has none.
- **Social app.** case.json `"social"`: accounts, posts (photo, caption, time, location, likes, comments, tagged
  people) and stories that expire. A post can be evidence (`"evidence"`, or its photo is the evidence's
  `presentation.photo`). Hidden posts and stories are revealed by `#post:<id>`, `#share:<id>`, `#story:<id>`.
- **Recap card.** After a break the player sees one line: write `#recap:<one line>` on the first line of each knot
  that changes the picture (about 20 words), and plain `fact`s on clues.
- **Tone.** `* [I'm sorry. #tone:Daniel+1]` / `* [Questions first. #tone:Daniel-1]`, `VAR tone_Daniel = 0`, and branch
  wording only: `{tone_Daniel < 0:Ask, then.|Thank you.}`. Never gate evidence, clues, leads or the ending on tone
  (the checker plays both ends and fails the case if anything differs).
- **The clean-ending rule.** Chapters may end on cliffhangers; once the case is solved it ends cleanly: no new
  evidence, lead, chapter or stranger, no closing question, no "to be continued". The checker warns `ending:`.

## 6. Before the owner plays (checklist)

Run, fix, repeat until clean (details and what each catches: references/production.md):

0. Before voices exist: `npx tsx --import ./tools/ink-loader.mjs skills/case-writer/scripts/check-case.mts <id>`
   (checker + playthrough on both choice paths, with stand-in clips). Placeholder art with the final keys lets
   it run before illustrators deliver.
1. `npm run validate` (every case) - knots, tags, threads, links, art, clips, evidence reachability, and human
   pace (at most 2 incoming lines before the player's turn; section 5b).
2. `npm run voices -- <id> --dry-run`, then `npm run voices -- <id>` on a machine set up with
   `bash tools/voices/setup.sh`.
3. `solutions.json`, then `npm run hashes -- <id>`.
4. `npm test` - the case is validated and played end to end on both choice paths.
5. Headless phone run (390 x 844) of the built app with no console errors (`npm run build`, then the
   engineers' headless script), and the cutscene preview: `npm run dev`, then
   `/tools/cutscene-preview/?case=<id>&id=<cutscene>`.
6. A hand-played run with sound on, as a stranger: is the first touch inside 60 s? Did any line make you
   scroll? Did you ever not know what you could do next? Is any answer reachable by guessing?
7. Puzzle proof: `npx tsx tools/puzzle-checks/<id>.ts` prints ALL CHECKS PASS.
8. Rules sweep: section 1, line by line.
9. Blocks v6 sweep (section 5c): no `hook:`, `lived-in:`, `ending:`, `recap:` warnings and no `tone:` errors in
   `npm run validate`; the first doubt inside two minutes; ambient lines carry no clue; the finale closes cleanly.

## 7. Notes from use (keep adding)

See `references/lessons.md`: what writing Sparrow taught (search matching, case-file values, locker ids,
story vs cutscene sounds, partial builds), engine gaps found, and fixes. Add to it every time you use the skill.
