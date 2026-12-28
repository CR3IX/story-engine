# Evidence design with the v3 kinds

Spec: `docs/evidence-kinds-v3.md`. Exact configs: the kinds section of `docs/engine-blocks.md` once written;
until then `src/blocks/evidence/v3/logic.ts` (config types, checks, solution formats) and `src/engine/types.ts`
(`archives`, `terms`). Read those, never guess field names. If a kind you need doesn't exist yet, write its
config to the spec and list it under "Integration notes" in the bible for the engineer. `cases/sparrow/case.json`
shows real configs for search (with `archives`), contradiction and casefile (with `terms`); format gotchas are
in `lessons.md`.

## The rule

Evidence is something on the phone the player **chooses to look at, notices something in, and uses as a
move**: a search term, a code, a confrontation, a timeline slot, a name. It is never a question we pose about a
picture. Every item has a reason to exist in the story world (a server log, a police note, a backup).

## The five tests (write them in the bible for every item)

| test | ask yourself |
|---|---|
| One answer | What is the answer? List every near miss and why it fails. Would a lawyer find a second reading? |
| Noticing | Where does the input come from? It must be elsewhere on the phone, not in the prompt. |
| Anti-brute-force | What stops trying everything? (term-gated results, lockout, pair checks, batch checks) |
| Changes the case | What opens or moves when it is solved? A person, a call, a thread, a page, a suspicion. |
| It is the story | Would this thing exist if there were no game? |

## Per kind: how to design it

### search (an archive: messages, voice-note log, mail backup, the in-game web)
- **Corpus**: 20-40 items for a main archive. Real-feeling: dates, times, speakers, voice transcripts. Mix in
  other people (other callers, other senders) as natural decoys.
- **Orientation**: the list is empty until the player types, so the story must hand them a first word (a name,
  the handle) and the record dates must carry the metadata (`"Thu 10 Dec, 23:47 · opened 23:48"`).
- **Key items**: the one(s) that solve it. Gate each with `findBy` terms that only other evidence gives (a
  nickname, a misspelling, a private phrase). Never let an obvious word ("stairs" in a fall, "money" in a theft)
  surface the key. Keep the key's own wording free of obvious words.
- **Matching**: whole words, no stemming; every query word must be in the record, and a `findBy` word must be in
  the query. Put the exact words of the pointing phrase in the key record. Words under 3 letters are ignored.
- **Cap**: 5 results, oldest first. Make sure each `findBy` term matches the key within the first five.
- **Motivation**: a character asks the investigation's question ("Did he know her? Her house?"), not the
  search's question. Another piece of evidence carries the term, ideally said in passing by someone else.
- **Payoff**: opening the key changes something (a person must explain, a new fear).
- Archives can be searched again in later chapters for new keys (a second `search` item over the same corpus
  with new keys): Her Story's best trick is that the same database answers new questions.

### unlock (passcode, pattern, password, security question)
- The answer is a fact from evidence (a date, a name, a place), never four free digits.
- The hint on the lock is the owner's own (security question text, "Hint: the day I got my life back").
- Tries: 3, then a cooldown with a sly line. The player can't brute force a word.
- What it opens must be a reveal (a hidden album, deleted messages, a second phone).

### contradiction (pick the false line, attach the proof)
- The statement is 4-7 lines in the character's voice (a call transcript, a statement, a long message).
- Exactly one line is provably false with what the player holds; every other line is true or unprovable now.
  Check each line against every item the player could hold: no other line-plus-item pair may work.
- Watch the symmetry trap: if an item proves "A or B is false" (he slept, or the door wasn't locked), make the
  other side independently confirmed (a police note says the chain was on).
- The proving item is something they *received* (a photo, a document, a message) or a clue card.
- After solving, the person reacts in their own voice: a call, a voice note. Their account changes, and the
  new account must also be a lie or a half-truth the case can test later.

### timeline (order events by metadata)
- 6-10 cards. Most are pinned by metadata the player must open (photo info, log rows, read times, battery %,
  a clock in the background). One twist (a camera clock an hour slow, a photo shared later than taken) is the
  only way the rest fits.
- Checked whole; "N in the right place" only after two tries.
- The result is a gap: where the crime happened, or who could not have been there.

### casefile (fill blanks with collected terms; also the finale)
- Sentences with blanks (`{id:kind}`); answers are terms (case.json `terms`) the player collected by tapping
  text anywhere on the phone. Use `"typing": false`: each blank has one exact value, so free typing breaks on
  spellings ("Marek Lind" is not "Marek"). Group sentences into batches of two or three; a batch locks green
  only if all blanks are right.
- A batch must add a deduction no single item states (the wine glass was planted because she was sober).
  Pure recap batches are chores; keep at most one recap blank per batch.
- Chapter pages are short (one batch). The finale is long (four to six batches) and needs terms from every
  chapter; its last batch triggers the payoff.
- Make sure each answer term appears in text the player will see (not only inside an image), and give each
  blank kind two or three decoys.

### trace (unmask a handle)
- An anonymous handle, number or voice; the player attaches two independent pieces that each point to one
  person (a shared typo + a photo taken from that person's window). One piece alone is never enough.
- Only one person fits both pieces; test every cast member.
- Unmasking is a set-piece: the person's reaction (or the silence) is the payoff.

### Message forensics (features on messages, not a kind)
- Deleted messages ("This message was deleted", recoverable once a tool or backup is unlocked), edits,
  read/opened times, a renamed contact, voice-note background layers. Use them as carriers for the kinds above.

## Prompts, hints, clue cards, wrong feedback

- **Prompt**: what the item is, in one sentence, in the world's voice. Never the question.
- **Hints**: 3-6. First points where to look, last nearly gives it. Never introduce a new fact in a hint.
- **Wrong feedback**: specific and kind ("That shows she was alive at 23:21. Is that the line that's wrong?"),
  never "Wrong".
- **Clue card**: title of 3-6 words, text of one or two sentences: the fact and the deduction. It is what the
  player will reread in the finale.

## Anti-patterns (each sank a previous version)

- Picture tricks as gates: mirror writing, spoons, callipers, tape edges, glare. An observation may stay only
  if it yields a term, a code or a contradiction.
- Posing the question ("Which key was gone at 01:59?").
- Toll booths: typing an answer that unlocks only the next card.
- A fixed queue of handed-over items with nothing to dig through.
- Elimination grids as the finale.
- Announcing a solve four times (card, message, call, recap).
