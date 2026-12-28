# Evidence design: visual puzzles where they live on the phone

The owner's rules for evidence (Dec 28, 2026, `docs/visual-evidence-v4.md`), his words in quotes: "i would still
like the puzzles to be visual kind", "but how it is brought up can change", "It can actually come up as an exact
visual puzzle lined up on a board as well", "it shouldnt feel wierd or clueless when its on the phone", "how do i know
where to look". He agreed that "every solve opens the next" door.

Exact configs: `docs/engine-blocks.md`, section "Visual evidence v4" (kinds table, presentation, leads, door, facts).
Pure side, if the doc lags: `src/blocks/evidence/visual/logic.ts`, `src/engine/visual.ts`, `src/engine/types.ts`
(`Presentation`, `DoorDef`, `LeadDef`, `ClueDef.fact`). Read those, never guess field names. Worked example:
`cases/sparrow/` chapter 1 (`item3`, `last_photo`, `mug`) and its proof `tools/puzzle-checks/sparrow.ts`.

## The six rules (a case that breaks one is not done)

1. **Visual at heart.** Every puzzle is a picture the player looks at (a photo, a screenshot, a page, a drawing, a
   lock screen, a waveform) and notices something in. Not a text search, not a typed riddle. Supporting steps of
   other kinds (search, contradiction, timeline, trace, casefile) may sit around the visual core, and the casefile is
   the finale's form, but each chapter's puzzles are visual. Sparrow chapter 1: three visual items and one search.
2. **Two presentations, one puzzle.** In the phone, where it would live (a photo in Photos or a chat, a lock over an
   app or album, a page in the Browser), marked to examine; and the same data on its own **board** (picture, the
   input's format, rule cards, hints). You write it once: `presentation` names the place; the board comes free.
3. **Never clueless.** An examine marker; the detective's own note on it (`presentation.note`: "Her screen is in the
   shot."); an input that says what it wants (4 digits, a time, a pattern, tap 1 detail); and a **lead** that says
   where to look, given in-world.
4. **Every solve opens the next door within seconds**: a voice note, a call, an unlocked app or album, a new lead
   (`door`). No explanatory clue card: the clue's `fact` is one line on the clue sheet, after the door has opened.
5. **One burning question per chapter**, the one the player is dying to answer ("Who opened his message at
   23:48?"), on the chapter card and in Notes, and answered (or turned) by the chapter's evidence.
6. **Exactly one valid answer, solvable by anyone, multi-step noticing, brute force resisted** (lockouts or batch
   checks), proved by a script (below).

Why visual again after he "hated" The Blue Hour's picture riddles: those were puzzle-book tricks (a spoon flips an
image, a calliper) pinned to a story, posed as questions, answered into a box. What he wants is the Thinky Dailies
quality of a visual riddle **made of the story's own things** (her phone's lock, his photo of her, the stairs where
she fell), found where they would really be, and paid off by the investigation moving.

## The quality bar: real Thinky Dailies visual riddles (`docs/research.md`, last section)

- **The art is the puzzle.** Every clue is drawn, not written. Most details are honest decoration.
- **The input says the format** (a time, 4 digits, a pattern, tap 1): work back from it.
- **A mapping between two parts is the aha**: his photo's screen onto her log; a shard onto a mug; grease onto a
  grid. Often across two pictures.
- **A late twist step stops the rusher** (the phone is upside down; the newest message is at the bottom, half
  hidden; the police marked the wrong thing). Write down the rushed answer: it must be wrong, and it should be a
  *plausible* answer, not gibberish, so the player learns to look again.
- **The answer is real**: a pattern she'd draw, a time, a thing. A wrong reading gives a wrong-but-meaningful answer.
- Difficulty 2-3 of 5; three to five steps; 2-6 minutes each.

## Designing one item (write every field in the bible's evidence section)

| field | what to write |
|---|---|
| where it surfaces | the app and place (`presentation`), which lead points there, who gives the lead in-world |
| board | what the board shows besides the picture (compare tray, rule cards, gallery) |
| the picture | exactly what it must show for illustrators: positions in the picture's units, text, what must NOT be in it |
| answer format | what the input shows ("A time (HH:MM)", "A pattern on 3 × 3 dots", "Tap 1 detail") |
| solution chain | the noticing steps, numbered, each a thing visible on the phone |
| twist | the rushed reading, and why it fails |
| one answer | every near miss and why it fails; why a second reading is impossible |
| brute force | tries, cooldown, growth; the size of the answer space |
| hints | 3-6, tiered: where to look, what to look at, the mapping, nearly the answer (never the answer) |
| door | `door.kind` and what the after_<id> knot does in its first lines |

The question (`config.question`) asks what the picture answers, in the investigation's words ("When did Daniel take
this?"), never the trick ("What time does the screen show?"). The note says where to look, not what to see.

## Per kind

All kinds: `"question"`, `"wants"`, `"rules"`, lockout `"tries"`, `"cooldown"`, `"growth"`, `"cooldownLine"`. Pictures
are `"@art:<key>"`; regions are in the SVG's viewBox units (rasters take `"size"`). Placeholder SVGs with the final
keys and the puzzle-critical geometry let everything run before art lands.

### inspect (tap the detail)
- One picture, 6-10 regions: the answer and honest look-alikes, each wrong region with a gentle `response` that
  never names the answer. Regions must not overlap (the smallest under the finger wins, but don't rely on it).
- The answer is small but unmistakable at full zoom, and differs from everything else by two properties (Sparrow's
  shard: the only china, the only violet). Put a decoy that shares one property (the desk lamp shares the lamp motif).
- The rusher's tap is the obvious, labelled thing (the police marker). Make it a region with a response.
- Brute force: lockout every 3 wrong taps, growth 3 (ten regions cost six minutes to sweep).
- The object the answer refers to must be **planted earlier, in pictures** (the mug on her desk in his photo, in the
  training film, in Agnes's photo), so the aha is recognition, not information.

### visual-unlock (a lock read from a picture elsewhere)
- The lock lives over what it guards (`presentation.app` / `album` / `page`), in the real phone's look. The picture
  the answer comes from is shown on the board and sent in a chat, never on the lock itself (no `smudges` on a lock
  whose smudges are the puzzle).
- The answer follows from the picture by steps, with a twist (an upside-down phone; a Roman month on a chip). A
  pattern's shape must span the grid (all rows and columns) so it can sit only one way; use `reversible: true` unless
  the picture really shows a direction.
- Prove: the intended reading fits exactly one answer; the rushed, mirrored and turned readings are other answers.
- Default lockout 3 tries / 30 s doubling. What it opens is a reveal (`door: open`), not a toll booth.

### riddle-board (a picture and a typed answer)
- For a time, a number or a word read from a picture. `format` makes the input say what it wants (`_ _ : _ _` with
  `keys: digits` says "A time (HH:MM)").
- A `compare` tray (crops, or another picture via `svg: "@art:<key>"`) lets the board hold both halves of a mapping.
- When the picture fixes a window, not a point (between two messages), accept every minute of it with `$any`, and
  prove the window equals the accepted set.
- `feedback` per likely wrong answer (canonical form: "2251"), each a nudge that never contains an accepted answer.
- Add a lockout (`tries: 3`): a typed answer has no default.

### compare (two pictures of the same view)
- Same framing, different times (two nights, two copies of a page, two app screenshots). Regions are shared. The
  differences are the story (the hall lit 23:31-23:50); the look-alikes are things that stayed the same.
- `count` = the true differences; never leave an unintended difference in the art (brief it: "identical except").

### sequence (order pictures)
- Pictures ordered by what they show (a clock in the frame, a light, rain), checked whole; `odd: true` when one can't
  belong. Only use it when the order itself is the deduction; when the deduction is an offset (a camera an hour
  slow), a riddle-board time on one still is cleaner.

### match (connect pictures to pictures)
- Two or more pairs; every left item has exactly one right partner, and spares on the right. If there is only one
  real link, use inspect or compare instead.

## Leads, doors, facts and the burning question

- **Leads** (`"leads"` in case.json, `#lead:<id>` on the line that gives it): one per item, given by a character in
  passing or by the detective's own line, worded as a pointer to a place ("Okafor's photo of the stairs. She was
  going to make tea."). It badges the app, lists in Notes > Open leads and opens the exact place.
- **Doors** (`"door"`): `open` for a lock (straight into what it opened); `voice` when the after_<id> knot's first
  line is someone reacting; `call` when it rings at once. The after_<id> knot's **first line** is someone talking or a
  call, never narration, and it moves the case: a confession, a new suspect, the next lead. Never restate the solve.
- **Facts** (`clue.fact`): one line each, the fact and its meaning. Every evidence gives at least one clue.
- **Evidence handover**: none needed. A lock is reachable from the start; a photo's puzzle is found when its line
  arrives; non-visual items can open by themselves with `requires`. So no "Evidence: ..." lines.
- **Burning question**: write it at the top of each chapter in the bible, put it on the chapter card's `#recap`,
  and plan which item's door answers or turns it. The next chapter's question goes on the stop card.

## Prove it: `tools/puzzle-checks/<case>.ts`

For every item, as data copied from the art brief (and checked against the placeholder SVG):
1. run the intended chain and get the answer; assert it equals `solutions.json` under the engine's own `serialize`;
2. enumerate the answer space (all patterns, all times in the window, all regions) and assert exactly one fits;
3. assert each rushed reading is rejected, and that its feedback line never names the answer;
4. assert the story never says the answer before the solve;
5. compute the brute-force cost from the lockout;
6. chapter checks: each item has a lead (given by a `#lead` tag), a door, an after_<id> knot opening on speech or a
   call, 3-6 hints, a one-line fact; the intro before the first lead stays under 120 words; no line over 30 words.
Run with `npx tsx tools/puzzle-checks/<case>.ts`; it must print ALL CHECKS PASS. See `sparrow.ts`.

## Supporting kinds (v3), around the visual core

Spec `docs/evidence-kinds-v3.md`; configs in `docs/engine-blocks.md`. Use them as steps between visual items, never
as a chapter's puzzles.
- **search** (an archive): 20-40 real-feeling records with dates carrying metadata; the key gated by `findBy` terms
  only other evidence gives; 5 results; the phrase that points at it must be wholly inside the key record; obvious
  words never reach it (prove it with the engine's `searchArchive`). Archives can be searched again later for new
  keys.
- **contradiction**: 4-7 statement lines, exactly one provably false with what the player holds; watch the symmetry
  trap (confirm the other side independently).
- **timeline**: 6-10 cards pinned by metadata, one twist, checked whole.
- **trace**: two independent pieces that each point to one person.
- **casefile**: blanks filled with collected terms (`typing: false`), checked in batches; the **finale's form**:
  four to six batches needing pieces from every chapter.
- Message forensics (`#deleted`, `#edited`, `#read`, `#bg`) carry evidence; they are not puzzles.

## Anti-patterns (each sank a version)

- Picture tricks with no story (a spoon, a calliper, mirror writing, a jigsaw of tape): a trick is fine only when the
  picture is the story's own thing and the result moves the case.
- Posing the trick as the question; a prompt that says what to find.
- Toll booths: an answer that unlocks only the next card.
- Explanatory clue cards; announcing a solve twice (card, message, call, recap).
- Clueless items: no lead, no note, an input that doesn't say what it wants.
- Elimination grids as the finale.
- A detail the answer needs that the art might not show clearly: brief it with coordinates, check it in the
  placeholder, prove it in the script.
