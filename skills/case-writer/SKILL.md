---
name: case-writer
description: Use when writing, planning or revising a detective case for the Nightdesk phone engine in this repo (cases/<id>/) - pitching a mystery, writing its bible, designing phone-native evidence (search, unlock, contradiction, timeline, casefile, trace), writing story.ink for the phone, writing cutscene JSON, casting Kokoro voices, writing art briefs, or checking a case before the owner plays it. Gives the house rules, the craft method and the production checklist so every case is consistent and needs no engine edits.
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
| Evidence kinds (search, unlock, contradiction, timeline, casefile, trace) | `docs/evidence-kinds-v3.md` (spec); exact configs in `docs/engine-blocks.md` once documented, else `src/blocks/evidence/v3/logic.ts` |
| Types of case.json (archives, terms, phone) | `src/engine/types.ts`, `src/blocks/cutscene/schema.ts` (read only; never edit `src/`) |
| Worked examples | `cases/sparrow/` (v3 phone mystery), `cases/velvet-room/cutscenes/cold_open.json` (cutscene), `cases/blue-hour/case.json` (phone section, web pages) |

Craft detail lives in `references/`: `mystery-craft.md` (story), `evidence-design.md` (evidence),
`ink-for-the-phone.md` (story file), `cutscenes.md` (films), `production.md` (files, voices, art, checks),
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
3. **Evidence is detective work on the phone.** He "hated" the abstract picture riddles ("definitely not
   interesting"). Evidence = something on the phone the player chooses to look at, notices something in, and
   uses as a move. Never a question we pose about a picture. Exactly one valid answer, solvable by anyone.
4. **Every solve changes the investigation**: opens a thread, a page, a person, a call, a new suspicion.
5. **The finale is a true meta** on the case file: it needs pieces from every chapter; the story never states
   the answer first.
6. **Cutscenes.** The story starts with a skippable cutscene; "cutscenes should be as cinematic as possible
   voice, music, sound effects". Seen cutscenes replay in order from the phone's Cutscenes app.
7. **The phone.** "A phone with apps and a chat app, notifications, browser", not one long conversation.
   Lines come one at a time; little text at once; characters send **voice notes**; **surprise calls**.
8. **Banned:** a ticking clock, an interrogation room, red string. Call them evidence and clues, never puzzles.
9. **Plug and play.** A new case needs only "new assets, a new storyline, and a few stuff"; never edit the
   engine for a case. If a case truly needs code, it is a plug-in (`plugins.ts`) through `src/plugin-api.ts`,
   and you should first ask whether the need is generic (then it belongs in a core block, built by an engineer).
10. **"Optimize for time."** Short lines, short chapters, first touch within 60 seconds of the opening film,
    no chores (no repeated clicking, no memory tests). Give milestones, never time estimates.
11. Phone audio: iPhones block autoplay until a tap. Never rely on sound starting by itself.

---

## 2. Workflow (do the steps in order)

1. **Pitch** (references/mystery-craft.md). Three loglines, each with hook, twist, why it suits a phone. Pick
   one with the owner if he is available; otherwise pick and say why.
2. **Bible** (`docs/<case>-bible.md`, template `templates/bible.md`). Truth first: the true timeline to the
   minute, then what each character believes and says, then the twist and its fair clues, then the chapter plan,
   then the evidence list for every chapter, then the finale. Write the whole case's bible before chapter 1.
3. **Evidence design** (references/evidence-design.md). For each item: kind, what the player notices, the one
   answer and why nothing else fits, what stops guessing, what changes when it is solved. Write the clue cards.
4. **Phone design**: which phone the player holds, its apps, threads, contacts, albums, web pages
   (references/production.md, "case.json").
5. **story.ink** (references/ink-for-the-phone.md). One chapter at a time; read it aloud; cut.
6. **Cutscenes** (references/cutscenes.md). Opening film first (45-75 s, 6-9 shots); others only where a film
   beats a message.
7. **Voices**: cast in case.json `voices`, then `npm run voices -- <id>` (references/production.md).
8. **Art briefs** (`docs/<case>-art-briefs.md`, template `templates/art-briefs.md`): every art key with exact
   contents, size, layers and the details evidence depends on.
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
- **Pacing.** Four chapters of 20-30 minutes, each: a cold open or call, two or three evidence items, a
  reveal, a hook. Chapter 1 hooks in the first minute. Every chapter ends on a question the player wants
  answered, ideally delivered by a surprise call or a message from someone unexpected.
- **Tone.** Dread over gore. Care with real harm: no self-harm content, no sexual violence, no harm to
  children; coercive control and violence are written from their effect, not with relish.

## 4. Evidence in one page (details: references/evidence-design.md)

Kinds (spec: `docs/evidence-kinds-v3.md`; exact configs: `docs/engine-blocks.md`):
`search` (an archive searched with words the player noticed), `unlock` (passcode, pattern, password,
security question, with lockout), `contradiction` (pick the false line of a statement and attach the item
that proves it), `timeline` (order events by their metadata), `casefile` (fill blanks with collected terms,
checked in batches; also the finale), `trace` (link an anonymous handle to a person with two independent
pieces). Plus message forensics on messages (deleted, edited, read times, voice-note background).

Every item must pass these five tests (write the answers in the bible):
1. **One answer.** Name the answer and say why every near miss fails. If two readings fit, change the
   evidence, not the hint.
2. **Noticing.** The input comes from a detail elsewhere on the phone (a word, a time, a face, a sound),
   never from the prompt. The prompt says what the item *is*, not what to find ("Daniel's account of Thursday
   night", not "Which line is a lie?").
3. **Anti-brute-force.** Search: the key needs a term only evidence gives (`findBy`), 5 results max. Unlock:
   facts not free digits, lockout. Contradiction: line and item checked as a pair. Timeline and casefile:
   whole or batch checks.
4. **It changes the investigation.** Solving opens a door: a person reacts, a call comes, a thread or page
   appears, a suspect moves. If the only result is a clue card, redesign it.
5. **It is the story.** The item exists in this world for a reason (a server log, a police note, a husband's
   account). No abstract optics, no ciphers nobody would write.

Hints: 3 to 6, from a nudge about *where to look* to nearly the answer. Clue cards: short, factual, one
deduction each; they feed the finale.

## 5. Writing for the phone in one page (details: references/ink-for-the-phone.md)

- One line = one message bubble = one beat. 4 to 18 words is the norm; 30 is the ceiling. People text in
  fragments. Never paste a paragraph.
- Before the first evidence: at most about 120 words. The player should touch something within 60 seconds
  of the opening film.
- Route by thread (`#thread:`, or a character's default thread), move the clock (`#time:`), send links to
  in-game web pages (`#link:`), photos and documents (`#photo:`, `#doc:`), voice notes (`#voice:`), calls
  (`#call:` then `#incall` lines, `#endcall`). Hand over evidence with `#evidence:<id>` on a short line.
- Give each character a texting voice (punctuation, length, emoji or none, typos) and keep it; typos and
  habits can be clues, so log them in the bible.
- Voice notes for feeling, texts for facts, calls for surprises. A call interrupts: use it at most once or
  twice a chapter, and never to re-explain a solve.
- Never announce a solve twice. The clue card says what was found; the story reacts (a person flinches, a
  new door opens).

## 6. Before the owner plays (checklist)

Run, fix, repeat until clean (details and what each catches: references/production.md):

0. Before voices exist: `npx tsx --import ./tools/ink-loader.mjs skills/case-writer/scripts/check-case.mts <id>`
   (checker + playthrough on both choice paths, with stand-in clips). Placeholder art with the final keys lets
   it run before illustrators deliver.
1. `npm run validate` (every case) - knots, tags, threads, links, art, clips, evidence reachability.
2. `npm run voices -- <id> --dry-run`, then `npm run voices -- <id>` on a machine set up with
   `bash tools/voices/setup.sh`.
3. `solutions.json`, then `npm run hashes -- <id>`.
4. `npm test` - the case is validated and played end to end on both choice paths.
5. Headless phone run (390 x 844) of the built app with no console errors (`npm run build`, then the
   engineers' headless script), and the cutscene preview: `npm run dev`, then
   `/tools/cutscene-preview/?case=<id>&id=<cutscene>`.
6. A hand-played run with sound on, as a stranger: is the first touch inside 60 s? Did any line make you
   scroll? Did you ever not know what you could do next? Is any answer reachable by guessing?
7. Rules sweep: section 1, line by line.

## 7. Notes from use (keep adding)

See `references/lessons.md`: what writing Sparrow taught (search matching, case-file values, locker ids,
story vs cutscene sounds, partial builds), engine gaps found, and fixes. Add to it every time you use the skill.
