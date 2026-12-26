# TWO LOOPS: puzzles v5

> **Superseded for seven puzzles and the meta by `docs/riddles-v7.md`** (Dec 26, all visual riddles). `wardcall` (section 7) and `timelapse` (section 9) below are still current, and so is the board data in section 10.

Puzzle designer's pass, Dec 26, 2026; riddle pass the same evening, after playing real Thinky Dailies visual riddles (`docs/research.md`, last section). Every feeder puzzle and the meta of Case 1, audited against the bar we set: Thinky Dailies quality (real pencil-logic genres drawn into the story's art), at least three linked deductions, exactly one answer proven by a solver, no special knowledge, phone-sized grids.

Proof: `npx tsx tools/puzzle-checks/two-loops-v5.ts` (run from the repo root) prints every puzzle with its solution count (all 1), a depth measure (how much one naive pass of the most obvious rule decides; none decides everything), and the canonical answer strings below. All checks pass.

Coordinates are 0-based `[row, col]` from the top left in data; hints and rules say "top row", "third column" and so on. Story beats, scene reasons and the PIECE each puzzle gives (id, label, value) are unchanged from `story-bible.md`; only what the player does has changed.

---

## 0. Audit (v4 as it stood this morning)

Interest is a predicted 1-10 score for a broad audience of Indian 15-25 year olds. "Links" counts deductions where each step depends on an earlier one.

| # | id | v4 type | links | one answer? | special knowledge | interest | verdict |
|---|---|---|---|---|---|---|---|
| 1 | kolam | rotate 4x4, 7 of 16 tiles turned | 2 (edges, then two interior tiles) | yes, solver | none | 5 | **Keep, deepen**: scramble all 12 turnable tiles. Thinky has the same "pipes" feel on easy days; fine as the opener. |
| 2 | sweets | nonogram 8x8 | 5+ (columns 4-5 fill exactly, rows follow, cross-checks) | yes, solver | none | 6 | **Keep.** A real Thinky genre at full size. One overlap pass fixes 22 of 64 cells. |
| 3 | slippers | spot (tap the difference) | 1 (one glance across three photos) | yes, by construction | none | 3 | **Fail.** Spot-the-difference solved by a glance; and P1 already showed today's line crossing the corner. |
| 4 | notes | grille (turn card, read four notes, type one) | 1 (mechanical read-off, then pick the money one) | yes | English reading only | 4 | **Fail.** A decode, not a deduction. |
| 5 | practice | pick (tap the one-line pages) | 1 per page, 8 parallel traces | yes, solver | none | 4 | **Thin.** Following a line is effort, not logic; no step depends on another. |
| 6 | cake | spot (tap the plug) | 1 | yes, by construction | none | 3 | **Fail.** One look. |
| 7 | wardcall | code (seven-segment vs four lines) | 2 parallel checks (two digits rule out all three wrong lines) | yes, solver | none | 5 | **Thin.** Deepened: six lines, at least four digits must be tested. Riddle pass: rebuilt as a visual riddle (section 7). |
| 8 | tracker | path (Tracks, 7x7, river) | 5+ (single crossing row forces the bridge, counts chain) | yes, solver | none | 7 | **Keep.** Already Thinky-grade. |
| 9 | timelapse | spot (tap the banner) | 1 | yes, by construction | none | 3 | **Fail.** One look. Rebuilt as frame ordering, then as a visual riddle (section 9). |
| 10 | whose_hand | board, 4 independent locks | 4 independent fits | yes | none | 8 | **Keep, link**: the slip hotspot now appears only after the sticker lock, and two locks need facts from other pieces. |

Honest comparison with Thinky Dailies: v4 had three puzzles at that level (nonogram, tracks, the board) and one near it (kolam). Four were glance puzzles that Thinky would never run, and two were chores. v5 replaces all six.

## 0.1 v5 at a glance

| # | id | v5 genre (engine type) | grid | links | unique | naive pass decides | interest |
|---|---|---|---|---|---|---|---|
| 1 | kolam | Pipes / rotation (rotate) | 4x4 | 4 | yes | 6 of 12 tiles | 5 |
| 2 | sweets | Nonogram (nonogram) | 8x8 | 5+ | yes | 22 of 64 cells | 6 |
| 3 | slippers | Simple Loop (loop, centres) | 7x7 | 5+ (14 rounds of logic) | yes | 20 of 42 segments | 7 |
| 4 | notes | Grille punch: Star-Battle-style one-per-symbol with counts (shade) | 6x6 | 5 | yes | 11 of 36 squares | 7 |
| 5 | practice | Slitherlink (loop, edges) | 6x6 | 6+ | yes | 15 of 84 edges | 8 |
| 6 | cake | Tracks with a hidden end (path) | 7x7 | 5 | yes | 0 of 49 squares | 6 |
| 7 | wardcall | Visual riddle: cracked caller ID, two calibrations (riddle) | 6 digits | 5 (with a twist) | yes | one-fault reading leaves 1-4 impossible cells; lit-only leaves 840 numbers | 7 |
| 8 | tracker | Tracks (path) | 7x7 | 5+ | yes | 0 of 43 squares | 7 |
| 9 | timelapse | Visual riddle: seven stills, order and read (riddle) | 6 letters | 6 (with a twist) | yes | one clue orders at most 3 of 6; Monday's still fits the chain, only the banner removes it | 7 |
| 10 | whose_hand | Drag-and-turn evidence board (board) | 7 cards | 4, chained | yes, each piece one fit | n/a | 8 |

Six pencil genres (pipes, nonogram, Simple Loop, grille-punch, Slitherlink, Tracks) plus two visual riddles in the Thinky mould (an illustrated scene, an ANSWER slot showing the format, a mapping between two parts of the picture, one late twist, a typed answer) and the meta. Difficulty runs easy, easy, medium, medium, medium-hard, medium, medium (riddle), medium, medium (riddle), then the board.

## 0.2 Engine notes (needed for v5)

1. **rotate: normalise symmetric tiles.** A straight looks solved at turn 0 and turn 2; a cross or blank at any turn. `serialize` should reduce each tile's turn modulo its symmetry period, or the player who leaves a straight at turn 2 sees a solved picture and a "wrong" answer. Proposed config field `periods: number[]` (1, 2 or 4 per tile); serialize `turn % period`. Canonical answer for P1 is then sixteen zeros.
2. **loop, centres mode** (P3): the line joins cell centres. Canonical answer: one hex digit per cell, the sum of N=1, E=2, S=4, W=8 for the sides the line leaves through; rows joined by `/`. Blocked cells are `0`.
3. **loop, edges mode** (P5): the line runs on grid lines between dots. Canonical answer: horizontal edges as `R+1` rows of `C` digits (row r = top edges of cell row r), then `|`, then vertical edges as `R` rows of `C+1` digits (column c = left edges of cell column c); 1 = line, rows joined by `/`.
4. **shade** (P4): rows of `0`/`1` joined by `/`, 1 = shaded (punched).
5. **path: `hideEnd: true`** (P6). The engine still stores `end` for its own uniqueness check, but the view draws no end marker; the player discovers where the cord ends. The v5 check proves uniqueness with the end left free, which is stronger.
6. **board: `revealAfter`** on a hotspot (P10): `slip` is not drawn and not droppable until the `two_loops` lock has matched.
7. **riddle view** (P7, P9). `riddle` already has logic (`serialize` keeps A-Z and 0-9, upper-cased) but no view. Needed: the scene SVG full width (P9: `panels`, each still tappable to enlarge, `zoom: true`), the Thinky rule card ("Not all details will be important." / "Finding the answer may require multiple steps."), an ANSWER row drawn from `format` (P7 `'04362 + 6 digits'`: the prefix shown pre-dialled and six slots; P9 `'_ _ _ _ _ _'`), and a keypad from `keys` (reuse `CodeView`'s keys layout). Config: `{ scene: string; format: string; keys?: string; panels?: string[]; zoom?: boolean }`. Hints are shown one at a time, up to six (the runtime already caps at `hints.length`). Optional `wrongFeedback` per answer is worth adding for P9: SIGNED, RESIGN and the other anagrams could answer "That's a word. Is it the order she drew them in?"

## 0.3 How many riddles

Real Thinky seasons run about one visual riddle in ten dailies; the user asked for two or three in this case. Two now (`wardcall`, `timelapse`), seven pencil-logic puzzles in six genres around them, then the board. I considered a third:
- `cake` was the strongest candidate (it is the case's second Tracks grid, after `tracker`). Its job is a spatial fact, where the cord ends, and a path genre proves that better than any picture-to-letters mapping I could build from the hall at night; every riddle draft either told the answer in the art (the plug is visible) or became "follow the tangled cord", which the v4 audit already rejected as effort, not logic. Kept as Tracks with a hidden end; the hidden end and the socket reveal make it play differently from `tracker`.
- `notes` already ends in a visual reveal (the punched card turned over the letter page) and `slippers` is a clean Simple Loop. No change.

---

## 1. `kolam`: "The doorstep" (Chapter 1)

- **Type** rotate. **Genre** pipes / rotation. **Grid** 4x4 slabs, image 400x400, tile 100.
- **Story beat** Selvam: the crowd has scuffed the slabs; turn them back and see what's really there. Unchanged.
- **Rule shown** "Turn the slabs so every strand joins another. Nothing may run off the step."
- **Data** tiles (solution), unchanged:

| | c0 | c1 | c2 | c3 |
|---|---|---|---|---|
| r0 | S-E arc | E-W straight | S-W arc | blank |
| r1 | N-S straight | S-E arc | cross | S-W arc |
| r2 | N-E arc | cross | N-W arc | N-S straight |
| r3 | blank | N-E arc | E-W straight | N-W arc |

  `start = [2,1,1,0, 3,2,0,3, 1,0,2,1, 0,3,1,2]` (new: every turnable tile starts wrong; straights start on an odd turn). `periods = [4,2,4,1, 2,4,1,4, 4,1,4,2, 1,4,2,4]`.
- **Solution** the picture above: two linked rings running top-left to bottom-right, crossing at r1c2 and r2c1.
- **Canonical answer** `0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0` (with period normalisation).
- **Proof** the only closed picture even if every tile may turn (count 1). The edge-only pass fixes 6 of 12 turnable tiles; the other six need neighbours.
- **Deductions**
  1. The top-left and bottom-right corner arcs can only curve inward; any other turn points off the step.
  2. The four straights on the edges must run along the edge.
  3. Nothing may point into a blank slab, so the arcs beside the two blank corners each have one legal turn (top row third slab curves down-left; right column second slab down-left; left column third slab up-right; bottom row second slab up-right).
  4. The slab at row 2, column 2 has a straight above and a straight to its left that don't point at it, so it curves down-right; the slab at row 3, column 3 has the two crosses pointing at it, so it curves up-left.
- **Hints** (1) "Nothing may point off the step, or into a blank slab." (2) "Corner arcs and edge straights have only one legal turn each. Then work inward from them." (3) "Top-left curves down-and-right, the slab beside it runs straight across, and the slab diagonally inside it also curves down-and-right."
- **Gives** `two_loops` · The doorstep kolam · TWO LOOPS.

## 2. `sweets`: "Paati's fridge card" (Chapter 1)

- **Type** nonogram. **Genre** nonogram. **Grid** 8x8, cells 36 units. Unchanged.
- **Story beat** Paati's card on the fridge: "Kannu. Solve before you eat. The good sweets are with this."
- **Rule shown** "Fill squares so each row and column has runs of the lengths shown, in order, with gaps between."
- **Data** rowClues `[6] [2,2] [1,2,1] [2,2] [6] [2] [4] [2]`; colClues `[3] [2,2] [1,1] [1,1,4] [1,1,4] [1,1,1] [2,2,1] [3]`.
- **Solution** (a temple key)
```
.######.
##....##
#..##..#
##....##
.######.
...##...
...####.
...##...
```
- **Canonical answer** `01111110/11000011/10011001/11000011/01111110/00011000/00011110/00011000`
- **Proof** `countNonogram` = 1. One overlap pass on empty lines fixes 22 of 64 cells.
- **Deductions**
  1. Columns 4 and 5 (1 1 4) fill all eight squares exactly: filled, gap, filled, gap, then four.
  2. Rows 6 and 8 (2) are therefore exactly those two columns; the rest of each is empty.
  3. Rows 1 and 5 (6) now have their middle fixed; their sixes must cover columns 2 to 7.
  4. Column clues 1, 2, 7, 8 then fix the oval's sides; row 7 (4) can only run right from column 4.
- **Hints** (1) "Two columns have clues that add up to exactly eight. Start there." (2) "Rows one and five are the 6s: the top and bottom of an oval." (3) "It's a key: oval bow on top, a two-wide shaft down the middle, one tooth sticking right near the bottom."
- **Gives** `kumkum` · The kumkum box · EMPTY HOOK.

## 3. `slippers`: "Tuesday, 6:00" (Chapter 2) — reworked

- **Type** loop, centres mode. **Genre** Simple Loop (Hamiltonian cycle). **Grid** 7x7 squares of the step's 8x8 kolam dot grid (a line through every square winds round every dot), 300x300 photo, pitch 40.
- **Story beat** Divya shows the page's last three mornings. Monday's and today's photos are clear: today is the two-loop kolam and the bottom-right corner is bare. Tuesday's photo is washed out by the gate lamp: the dots, the chips and what sat on the step show, the flour line doesn't. Selvam (still keeping his secret, so he speaks of Paati's line): "Her line goes through every gap between the dots, once each, and comes home. Every morning." The player redraws Tuesday's line. Its shape proves the slippers sat in that corner when the line went down; today's line (P1) runs straight through the same spot, so today the slippers were gone before the kolam was drawn.
- **Rule shown** "Draw one closed line through every square of the dot grid, never crossing itself. Skip only squares where the stone is chipped or something sits."
- **Data** rows 7, cols 7. Blocked: chipped stone at `[1,4] [2,2] [3,0] [4,4] [5,3]` (drawn as small dark chips in the stone); Paati's slippers on `[6,5] [6,6]` (blue rubber pair, toes up, the left one with a safety pin through its strap). Mon and Today photos sit beside it as story art, not as puzzle.
- **Solution** (x chip, S slippers)
```
┌─────┐
│┌─┐x┌┘
└┘x└┐└┐
x┌┐┌┘┌┘
┌┘└┘x└┐
│┌┐x┌─┘
└┘└─┘SS
```
- **Canonical answer** `6aaaaac/56ac069/3903c3c/06c6969/693903c/56c06a9/393a900`
- **Proof** exhaustive cycle count = 1. The first pass of "a square with only two ways out uses both" fixes 20 of 42 segments; plain logic (that rule, "a square with two lines is finished", "never close a small loop early") finishes it in 14 rounds with no guessing.
- **Deductions**
  1. Corner squares and squares boxed in by chips or the slippers have exactly two ways out: draw both (e.g. the square left of the slippers goes up and left).
  2. A square that now has two lines is finished: cross out its other ways. That leaves new squares with only two ways out.
  3. Around the middle chips, one choice would close a small ring before every square is visited; cross it out.
  4. Repeat. The line runs the full top row, and along the row just above the slippers it runs left to right, then climbs the right edge: it bends round the slippers.
- **Hints** (1) "Start in the corners and next to the chips: a square with only two ways out must use both." (2) "When a square has its two lines, cross out its other ways. Never close a small ring early." (3) "The whole top row is one straight run. Just above the slippers the line runs left to right, then turns up the right edge."
- **After** (ink) Monday and your Tuesday: the line bends round her slippers. Today: no slippers, the line straight through their spot. Gone before the kolam.
- **Gives** `gone_before_dawn` · Divya's photos · GONE BEFORE DAWN.

## 4. `notes`: "Who did Paati owe?" (Chapter 2) — reworked

- **Type** shade. **Genre** grille punch: one per symbol (Star Battle style) with row and column counts. **Grid** 6x6 card, cells 48 units.
- **Story beat** Behind the card in the chit book is a page of letters. Paati never punches her card: she pencils which squares to cut as one of her puzzles, so Divya can't read her back page. "Only Kannu would bother." When the player's holes are right, the app cuts them, lays the card on the letter page and turns it a quarter at a time: four notes appear, PAY SELVAM first (card dot-up), then RAVI NO CAR, DIVYA QUIT, NILAS FEES. "Who did Paati owe?" is answered on screen; nothing to type.
- **Rule shown** "Punch one square of each symbol. Numbers say how many holes each row and column has, and no two holes may sit side by side."
- **Data**
  - Symbols per cell (printed small in each square; A lamp, B parrot, C mango, D conch, E fish, F star, G bell, H leaf, I drop; told apart by shape, not colour). Each symbol appears four times, once in each quarter-turn position, which is why the punched card shows every letter exactly once over four turns:
```
A B C G D A
D E F H E B
G H I I F C
C F I I H G
B E H F E D
A D G C B A
```
  - `regions` (same grid as numbers 0-8, A=0 ... I=8), for the engine's region constraint.
  - Row counts (left) `2 2 0 3 1 1`; column counts (top) `1 1 3 0 2 2`.
  - Letter page (shown after solving, under the card): `NPRDIA / ILYASA / VVIYNA / ESLFVE / EQOUCA / IAMSTR`.
- **Solution** holes `[0,1] [0,5] [1,2] [1,4] [3,0] [3,2] [3,4] [4,5] [5,2]`.
```
. o . . . o
. . o . o .
. . . . . .
o . o . o .
. . . . . o
. . o . . .
```
- **Canonical answer** `010001/001010/000000/101010/000001/001000`
- **Proof** exhaustive over one-per-symbol sets = 1. First pass (the empty row and empty column) decides 11 of 36. The four readings are checked letter for letter, every letter is shown once over four turns, and no culprit name appears in the letters.
- **Deductions**
  1. The third row and fourth column are 0: no holes there.
  2. Symbol I sits in the four middle squares; three of them are in the empty row or column, so the hole is fourth row, third column. Its side neighbours are out.
  3. Symbol H: three of its squares are now out (empty row, empty column, beside the first hole), so it is fourth row, fifth column.
  4. The fourth row needs 3 holes and already has 2; the only square left that isn't beside a hole or in the empty column is its first square.
  5. Symbol F is forced to the second row, third column; then the third column's count (3) forces its last hole to the sixth row; the remaining symbols fall to the counts.
- **Hints** (1) "Start with the 0 row and the 0 column. Then look at the four middle squares: they share one symbol." (2) "Holes never touch side by side. Once the middle hole is in, the fourth row's three holes have only one arrangement." (3) "Fourth row: first, third and fifth squares. Third column: second, fourth and sixth squares."
- **Gives** `paatis_notes` · Paati's notebook · PAY SELVAM (detail: her card also shows RAVI NO CAR, DIVYA QUIT, NILAS FEES).

## 5. `practice`: "Selvam's book" (Chapter 3) — reworked

- **Type** loop, edges mode. **Genre** Slitherlink. **Grid** 6x6 squares on a 7x7 dot grid (a pulli kolam grid), cells 48 units.
- **Story beat** Selvam: "Look at my book. Thursday's page." He plans every kolam the night before as dots and numbers and draws the line only on the step, so the page for today is unfinished. The player draws it. It is one closed line, and nothing like the two loops on the step. The book's earlier pages (a story card) are all one line; the last page is today's step copied at 4:46 with question marks.
- **Rule shown** "Draw one closed line along the dotted lines. A number says how many of that square's four sides the line uses."
- **Data** clues by row (`.` = no number):
```
0 1 . 2 1 0
. . 1 . . .
. . 2 . 3 .
3 1 . . 2 .
. . 2 0 0 .
. . . 1 2 .
```
- **Solution**
```
+  +  +--+  +  +  +
  0  1|  | 2  1  0
+  +  +  +--+--+  +
      | 1      |
+  +  +  +  +--+  +
      | 2   | 3
+--+  +--+  +--+  +
| 3| 1   |    2|
+  +  +--+  +  +--+
|  |  | 2  0  0   |
+  +--+  +  +  +--+
|          1  2|
+--+--+--+--+--+  +
```
- **Canonical answer** `001000/000110/000010/101010/001001/010001/111110|0011000/0010010/0010100/1101010/1110001/1000010`
- **Proof** exhaustive search = 1. The zero-clue pass decides 15 of 84 edges; plain logic (clue saturation, a dot carries 0 or 2 lines, no early small loop) finishes with no guessing.
- **Deductions** (the order the logic solver takes)
  1. Cross out every side of each 0 (top-left, top-right, and the 0 0 in the fifth row). A dot left with only one open side can't carry the line: cross that side out too.
  2. The 2 in the fourth row, fifth square, and the 2 in the bottom row, fifth square, now have exactly two open sides each: draw both.
  3. Follow the forced dots: the 3 in the third row takes its top and left; the 2 in the fifth row, third square, takes its top and left.
  4. The line must leave the right side and climb: it reaches the top row only round the 2 and 1 there, and comes back down the third column.
  5. In the bottom-left, every shortcut would close a small loop early, so the line runs the whole bottom edge and up the left edge, and the 3 at the left of the fourth row takes its top, left and right.
- **Hints** (1) "Cross out all four sides of every 0. A dot left with only one open side can't carry the line." (2) "Every dot has 0 or 2 lines. After the 0s, the two 2s in the fifth column have only two sides left." (3) "The bottom edge carries the line for five squares, the left edge for three, and it reaches the top edge only above the third square."
- **Gives** `not_selvam` · Selvam's book · NOT SELVAM'S HAND.

## 6. `cake`: "Surprise tomorrow" (Chapter 3) — reworked

- **Type** path with `hideEnd: true`. **Genre** Tracks with a hidden end. **Grid** 7x7 floor tiles of Paati's hall, 700x700.
- **Story beat** Ravi's 9:33 photo: "Cake in fridge. Surprise tomorrow. Don't tell Amma." Ravi says the line just died. The handset is on its cradle on the cane stool at the left wall; the wall socket is on the back wall's skirting. The table and the dark hide the floor; zoomed in, Divya can count how many tiles the cord's shadow lies on in each row and column, but not see which. Where does the cord end? On the tile beside the socket, not in it: the plug is on the floor, a hand's width from the wall, at 9:33.
- **Rule shown** "Trace the phone's cord from the handset, tile to tile, never crossing itself. The numbers say how many tiles of each row and column it lies on."
- **Data** rows 7, cols 7; rowCounts `[2,1,3,4,3,2,3]`; colCounts `[2,1,4,1,5,2,3]`; start `[4,0]` (handset, left wall); socket drawn on the back-wall skirting above tile `[0,4]` (art only; not blocked); `end [0,5]` stored for the engine, hidden. No blocked tiles.
- **Solution** (H handset, s socket tile, P plug)
```
....sP#
......#
....###
###.#..
H.#.#..
..#.#..
..###..
```
  Route: up one, right two, down to the bottom row, right two, up the fifth column to the third row, right to the wall, up the right edge, left one on the top row.
- **Canonical answer** `4,0;3,0;3,1;3,2;4,2;5,2;6,2;6,3;6,4;5,4;4,4;3,4;2,4;2,5;2,6;1,6;0,6;0,5`
- **Proof** route count with the end left free = 1; with the end fixed (the engine's own check) = 1. The route ends beside the socket tile and never enters it. No row or column is full or empty, so the one-glance pass decides nothing.
- **Deductions**
  1. The second and fourth columns hold one tile each: the cord crosses each of them in a single sideways step.
  2. The first column holds two: the handset and one neighbour, so the cord steps up or down once before crossing the second column.
  3. The third column holds four and the fourth only one: a straight run of four down the third column, then one step across the fourth at the bottom row.
  4. The fifth column holds five: a straight run up from the bottom row. The top two rows hold only three tiles between them, so the run stops at the third row and the cord turns right to the wall.
  5. The last three tiles climb the right edge and turn left on the top row: the cord ends beside the socket tile. Unplugged.
- **Hints** (1) "Two columns hold a single tile: the cord crosses each in one step." (2) "Count the fifth column: a long straight run. The top two rows can hold only three tiles between them." (3) "It ends on the top row, one tile right of the socket. Not in it."
- **Gives** `line_pulled` · Ravi's cake photo · LINE PULLED 9:33.

## 7. `wardcall`: "Who rang?" (Chapter 4) — visual riddle: the cracked caller ID

- **Type** riddle. Config: `scene: 'wardcall_scene'` (300x360), `format: '04362 + 6 digits'` (the view shows `04362` pre-dialled, then six empty slots), `keys: '0123456789'` (phone keypad). Difficulty 3 of 5. Rule card, as on Thinky: "Not all details will be important." / "Finding the answer may require multiple steps." Prompt: "It rang once. Call it back."
- **Story beat** unchanged: Ravi plugs the line in, it rings once, the caller ID (cracked since Diwali) shows a half-dark number; Paati's BP file is on the fridge. Kumbakonam to Thanjavur is an STD call, so you dial 04362 first. What changed: the BP file no longer lists the ward lines (it lists only Enquiry and Casualty, both red herrings), so the number can't be picked from a list; it has to be read off the broken strip.
- **Scene** (`wardcall_scene`, 300x360, day panel, accent turmeric; outline 3, detail 1.5):
  - Wall `#f0e2cc`, floor band y 300-360 `#d9c3a5`.
  - **BP file** (top left, on the fridge door): fridge edge `#fbf6ef` x 0-196, y 0-128; a turmeric round magnet r8 at (100, 14) holds a clear plastic sleeve (ink outline 1.5) over a typed card `#fbf6ef` x 10-190, y 22-120, rx 6. Card text, sans, 13 units, ink, left-aligned at x 18: "CAUVERY DISTRICT" (y 38), "HOSPITAL · THANJAVUR" (y 54), "STD 04362" (y 72; same weight as the rest), "Enquiry 152414" (y 92), "Casualty 152467" (y 110), and a small printed cross icon at (172, 38). No handwriting anywhere.
  - **Wall clock** (top right): circle r34 at (250, 58), face `#fbf6ef`, outline 3, twelve tick marks (detail 1.5), numerals 12, 3, 6, 9 at 13 units. Hour hand (width 4, length 18) at 255.5 degrees from 12 (just past halfway from 8 to 9); minute hand (width 3, length 28) at 186 degrees (one tick past the 6). Reads 8:31.
  - **Cane stool and phone** (centre): stool top `#e3a23b` ellipse at y 300, cane weave as 1.5 detail lines. Beige landline body `#f0e2cc` darker shadow `#d9c3a5`, rect x 36-264, y 150-312, rx 8; handset on its cradle along the top, y 132-168, coiled cord (detail 1.5) curling off to the left edge.
  - **LCD strip** (the puzzle): glass rect x 50-250, y 196-274, rx 4, flat fill `#d9c3a5`, outline 3. Every digit cell draws all seven bar slots: a **lit** bar is solid ink `#241820`; an **unlit** bar is a faint outline only (stroke 1.5, ink at 25% opacity), identical whether the bar is off or broken. Bars: a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle.
    - Top row, small cells 10 wide x 20 tall, bar thickness 3: the code at x 58, 72, 86, 100, 114 (y 204-224); the time at x 176, 190, colon at 204, 210, 224.
    - Bottom row, big cells 20 wide x 30 tall, bar thickness 4, pitch 30: x 62, 92, 122, 152, 182, 212 (y 238-268).
    - Lit bars exactly (from the check's printout): code `0` abcde, `4` bcg, `3` abcdg, `6` acdeg, `2` abdeg | time `0` abcef, `8` abcefg, `3` abcg, `1` bc, colon lit | number cell 1 bc, cell 2 acdg, cell 3 acefg, cell 4 abcfg, cell 5 abcef, cell 6 abcg.
    - **The crack**: one jagged ink line, stroke 1.5, path `M150,196 L144,210 L149,220 L132,230 L118,236 L120,250 L116,262 L118,274`, with three short splinter lines (6-8 units) from the impact point at (150, 198). It runs between the code and the time on the top row and between number cells 2 and 3 on the bottom row; it touches no bar. The glass right of the crack sits 1 unit lower (a visible step in the outline at top and bottom edges), so it reads as two pieces.
    - Small decor inside the glass, not digits: a handset icon at (238, 206).
  - **Keypad** (below the strip): 4x3 rounded keys `#fbf6ef`, 40x22 each, y 280-...; digits at 13 units with the usual letter groups printed small under 2-9 (ABC, DEF...). Pure decoration, a red herring.
  - **Cake box** on the floor at the right edge (x 270-300, y 320-360), turmeric ribbon: story continuity, red herring.
- **What the player sees, as a riddle**: a number that is mostly dark, a file that seems to hold the hospital's numbers, a clock, a keypad.
- **The mapping (central aha)**: the strip's first five digits are the Thanjavur code printed on the BP file, and the little top-right digits are the time of the call, which the wall clock shows. Those two known numbers are the calibration for the unknown six: they show which bars are broken.
- **Solution** `156903`. Dialled: `04362 156903` (Female Ward 7). Canonical answer for the engine: `156903` (riddle `serialize` keeps A-Z and 0-9).
- **Deductions**
  1. *Mapping 1.* The top row's first five cells sit where an STD code goes, and the file prints Thanjavur's: 0 4 3 6 2.
  2. *Calibrate the left.* Compared with 0 4 3 6 2, the 0, 4 and 6 are each missing their top-left bar and nothing else is ever missing; every other bar lights somewhere. So on that glass the top-left bars are dead, and any other dark bar is really off.
  3. *Twist.* Read the number with that rule and cells 3 to 6 fit no digit: three of them show a lit top-left bar, which a dead bar can't do. The crack splits the glass in two, and the right piece has a different fault.
  4. *Mapping 2, calibrate the right.* The time on the right piece is 08:31 (the wall clock). Its 0, 8 and 3 are each missing their bottom bar, and nothing else. On the right piece the bottom bars are dead.
  5. *Read.* Left of the crack: bc = 1, acdg = 5 (5 without its dead top-left). Right: acefg = 6, abcfg = 9, abcef = 0, abcg = 3 (each without its dead bottom). One digit each: 156903.
- **Red herrings** the Enquiry and Casualty numbers (the obvious thing to dial; both wrong), the keypad's letter groups, the cake box, the coiled cord (last puzzle's object), the handset icon.
- **Proof** (`two-loops-v5.ts`, working only from the lit bars the art draws): each piece's dead bars are determined exactly (every bar is either seen missing from a known digit or seen lit); calibrating the whole strip as one piece of glass is contradictory (the top-left and bottom bars are both seen lit and seen missing), which is what forces the crack step; each of the six cells then reads as exactly one digit. Wrong readings fail visibly: the left fault applied everywhere leaves 4 cells no digit can make, the right fault everywhere leaves 1, reading dark bars as plain off leaves 5 non-digits, and "a lit bar is a promise" alone leaves 840 possible numbers. The answer is not on the file.
- **Hints** (progressive)
  1. "The first five digits aren't a mystery. They're printed somewhere else in the picture."
  2. "Put the file's 0 4 3 6 2 beside how the strip shows them. One kind of bar never lights."
  3. "A broken bar can never light. If you see one lit, you're on a different piece of glass."
  4. "The crack splits the strip in two. The right piece also shows something you can check: the time of the call."
  5. "Left piece: top-left bars are dead. Right piece: bottom bars are dead. Every other dark bar is really off."
  6. "Left of the crack: 1 and 5. Now the four on the right."
- **Gives** `ward7` · The caller ID · WARD 7, and `attender_stub` · The register stub · ATTENDER STUB (the nurse's photo, after). Unchanged.

## 8. `tracker`: "The financier's box" (Chapter 4)

- **Type** path. **Genre** Tracks. Unchanged.
- **Rule shown** "Trace one route from the station stand to where the auto parked. Numbers say how many squares of each row and column it passes through; cross the river only at a bridge."
- **Data** rows 7, cols 7; rowCounts `[1,2,1,6,3,6,2]`; colCounts `[2,5,3,2,3,3,3]`; start `[5,3]`; end `[0,0]`; blocked river `[2,0] [2,2] [2,3] [2,4] [2,6]`, temple tank `[4,5]`.
- **Solution / canonical answer** `5,3;5,4;6,4;6,5;5,5;5,6;4,6;3,6;3,5;3,4;3,3;3,2;4,2;5,2;5,1;4,1;3,1;2,1;1,1;1,0;0,0`
- **Proof** route count = 1 (free end also 1). Never enters Paati's lane `[4,4]` or the Thanjavur road `[6,0]`.
- **Deductions**
  1. The river row holds one square, so exactly one bridge is used; the top row holds only Swamimalai itself.
  2. Column 2 holds five squares: the west bridge column carries the climb.
  3. Rows 4 and 6 hold six each: long east-west runs.
  4. From the stand the route must dip south-east to fill row 7's two squares, then climb the right edge into row 4.
  5. It runs west along row 4, drops down column 3, steps west, and climbs over the west bridge.
- **Hints** (1) "The river can only be crossed at a bridge." (2) "The river row holds one square, so only one bridge is used. Which one?" (3) "West bridge. From the stand it dips south-east, climbs the right edge into the fourth row, runs west to the third column, drops two, steps west, and climbs north over the bridge."
- **Gives** `swamimalai` · Murugan's tracker · MURUGAN AT SWAMIMALAI.

## 9. `timelapse`: "Night session" (Chapter 5) — visual riddle: seven stills, one letter each

- **Type** riddle. Config: `scene: 'timelapse_scene'` (a phone gallery: seven 300x220 stills in two columns, 8-unit gutters, the seventh centred on the last row; `zoom: true`, tap a still to see it full width), `format: '_ _ _ _ _ _'` (six letters), `keys: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'`. Difficulty 3 of 5. Rule card: "Not all details will be important." / "Finding the answer may require multiple steps." Prompt: "Divya's folder of stills, in a jumble. She was drawing letters."
- **Story beat** Ravi: granddaughter, a key, lied about sleeping, and the reel is only her hands. Divya: the raw two-hour file shows the window; the laptop is dead, but it saves a still every 24 minutes, and Kannu's phone pulls the whole folder: seven stills, jumbled. She was lettering her portfolio cover, one one-line letter per sitting. In order, last night's six make one sitting, 11:30 to 1:30, and spell her secret: DESIGN. Every one of them has last night's banner in the window (Selvam hung it at 9:04) and, unremarked, an empty patch of road under the neem. The seventh still is Monday's: no banner, and Jaya's car parked under the neem as on any normal night.
- **Each still** (300x220, night panel, accent hostel blue; outline 3, detail 1.5; outlines on dark use light ink `#f3e9dc`):
  - **Window** (right): frame x 168-292, y 14-128, sky `#2a2440`, grille bars (stroke 3, `#1d1930`) at x 199, 230, 261 and y 71. Through it: a streetlight post x 184 from y 40 to 128, lamp gold r5 at (184, 40) with a 35% halo ring r11; the neem as a cut-paper crown `#1d1930` centred (256, 56) r30 with leaf notches, trunk x 252-260, y 80-118; the road band y 112-128. **Banner** (six stills): a cream `#f3e9dc` strip sagging from (168, 28) to (292, 34), 12 tall, with a row of triangular pennants below it and "PY 75th PAA" in ink at 13 units, cropped by the frame (presence is the clue, not the reading). **Under the neem** (x 232-290, y 104-126): empty road in the six; in still 4, Jaya's grey hatchback side-on in light-ink outline with a `#7b8794` body.
  - **Laptop** (centre-left): base on the desk y 104-118; screen x 40-150, y 28-100, rx 6, `#12121a`. On the screen, one big letter drawn as a single unbroken light-ink line, stroke 4, about 50 tall, centred (95, 64): the letter of that sitting (table below). Battery icon top-right of the screen x 130-146, y 32-40: three cells, 3, 2 or 1 filled.
  - **Desk** y 118-220 `#3a3354`. **Sketchbook** front-left x 20-90, y 150-200, open, with 2, 6 or 11 pencil strokes on the right page (counted, not shaded). **Coffee** in a clear glass tumbler on a steel davara at x 236-256, y 150-186: fill line high / middle / low / dregs, each with a small tick. **Mosquito coil** on a steel plate at the desk's right corner (x 250-292, y 190-216), seen from above: a flat spiral whose unburnt part makes three turns, two turns, one turn or half a turn, the burnt part a grey ash line.
  - **Divya** from behind, bottom centre: round head r16 (hair `#1d1418`, low tie), shoulders in a hostel-blue hoodie (x 70-160, y 150-220).
  - **Blockers** (each still hides two of the four things, drawn as plainly in the way, never as "missing"): her head leaning over the sketchbook; her elbow over the tumbler; a CA textbook stood on end in front of the coil plate (spine "CA FINAL", a red herring); a turmeric sticky note over the battery icon. The letter on the screen is never blocked.

| still (grid position) | letter on screen | banner | under the neem | shows clearly |
|---|---|---|---|---|
| 1 | S | yes | empty | sketch 11 strokes; battery 3 bars |
| 2 | G | yes | empty | coil two turns; coffee low |
| 3 | D | yes | empty | coffee full; sketch 2 strokes |
| 4 | R | **no** | **Jaya's car** | coil one turn; coffee dregs |
| 5 | N | yes | empty | coil half a turn; battery 1 bar |
| 6 | E | yes | empty | coffee half; sketch 6 strokes |
| 7 | I | yes | empty | coil three turns; battery 2 bars |

  No clock, timestamp or file name in any still.
- **The mapping (central aha)**: the four desk things are four clocks that only run one way; chaining the stills that share a thing puts them in time order, and the screens, read in that order, spell the answer.
- **Solution** last night: still 3 (11:30), 6 (11:54), 1 (12:18), 7 (12:42), 2 (1:06), 5 (1:30): D E S I G N. Canonical answer `DESIGN`.
- **Deductions**
  1. *Count against the slot.* Seven stills, six letters: one still doesn't belong.
  2. *Twist (dating).* One still has no banner, and a car under the neem. The banner went up last night (it is in the lane this morning; Selvam confirms after). That still is from another night: set it aside.
  3. *Sketch.* Three stills show the sketchbook: 2, 6, 11 strokes, so 3, then 6, then 1.
  4. *Battery.* Three stills show the battery: 3, 2, 1 bars, so 1, then 7, then 5. Still 1 links the two chains.
  5. *Coil.* Three stills show the coil: three turns, two, half, so 7, then 2, then 5. Chained: 3, 6, 1, 7, 2, 5. The coffee (full 3, half 6, low 2) agrees: one unbroken sitting.
  6. *Read the screens in that order:* D E S I G N.
- **Red herrings** Monday's still (it fits the coil-and-coffee chain perfectly, between 2 and 5, so only the banner rules it out; kept in, it reads DESIGRN, seven letters); the CA textbook; the streetlight; the sticky note; the sketch's content; and the anagrams. The seven letters make SIGNED (tempting: the register was signed), RESIGN (tempting: Divya's quitting), SINGER, RIDGES and ten more; none is the reading of any order the stills allow.
- **Proof** (`two-loops-v5.ts`): last night's six have exactly one consistent order (of 720) and it reads DESIGN; all seven can be chained, so the banner step is required, not decoration; dropping any one still and ordering the rest, the only word that ever comes out is DESIGN, by dropping still 4; reading the grid as shown gives SGDRNEI; none of the 14 anagram traps is the reading of any consistent order; one thing orders at most 3 of the 6, so at least three chains must be linked. It also checks the facts the board uses: the six banner stills show the road under the neem empty, and only the bannerless still has the car.
- **Hints** (progressive)
  1. "Seven stills, six letters. One of these isn't from last night."
  2. "What was in the lane last night that wasn't there any night before?"
  3. "Each still shows two of four things: the sketchbook, the battery, the coil, the coffee. Order the stills that share one, then link the groups."
  4. "Sketchbook: 2, 6, 11 strokes. Battery: 3, 2, 1 bars. The fullest sketch shares a still with the fullest battery."
  5. "Coil: three turns, two, half. Now read the letter on each screen, in order."
  6. "The first screen shows D, the last shows N."
- **Gives** `divya_home` · Divya's timelapse · DIVYA HOME. Unchanged; still proves last night (banner) and 11:30-1:30 at the desk, with the neem patch empty, which lock D of the board needs.

## 10. `whose_hand`: "Whose hand?" (meta board)

- **Type** board. Requires all ten pieces; the tray holds all ten. Cards as in `story-bible.md` section 8: `bus_stand`, `lane_chat`, `tank_lane`, `doorstep`, `chit_notice`, `jaya_car`, `jaya_status` (300x220 each), with every decoy hotspot unchanged.
- **Rule shown** none beyond the title (drag a piece onto a picture; two buttons turn it a quarter).
- **Locks, now chained**

| order | piece | card.hotspot | turns | the deduction it needs | why it's the only fit |
|---|---|---|---|---|---|
| A | `gone_before_dawn` | `jaya_car.footwell` | 3 (toe left) | WARD 7: the nurse said Paati came in with one slipper and the other is "in whatever brought her". So the vehicle that took her holds a blue pinned left slipper. | The only blue pinned left slipper in the pictures; toe left needs three quarter turns of the toe-up tile. Other footwear: a chappal heap (`tank_lane`), men's chappals (`bus_stand`), the empty step corner (`doorstep`, the piece's own source, which never locks). |
| B | `two_loops` | `jaya_car.sticker` | 1 or 3 (same picture) | NOT SELVAM'S HAND + TWO LOOPS: the step's kolam wasn't Selvam's; it is the sticker on this dashboard copied as it sits, sideways. | Tile-for-tile, the doorstep kolam turned a quarter equals the sticker. The wall kolam is two separate rings, the avatar four loops, the auto sticker one line; the doorstep itself is the piece's source. |
| C | `attender_stub` | `jaya_car.slip` | 0 | Only after B: when the sticker lock matches, the sticker lifts at one corner and the pale-green slip behind it appears (`revealAfter: two_loops`). The stub's zigzag and half-lotus close it into ATTENDER PASS, FEMALE WARD 7. | The only zigzag edge with the other half of a lotus. Ticket: zigzag with half a bus wheel. Notice strips: straight. Fare book: hand-torn. Turned 2 the lotus is upside down. |
| D | `divya_home` | `jaya_status.status_car` | 0 | Builds on A: if the car carried Paati to Thanjavur, it wasn't under the neem at midnight. Divya's stills show that spot empty from 11:30 to 1:30 with the same banner, so the "midnight" photo was taken earlier and posted from elsewhere. | The only picture of the car under the neem inside 11:30-1:30. The 6:50 am car in `tank_lane` is outside that window (she was back by 4:05). |

- **Linked deductions** A needs a fact from another piece (WARD 7's nurse); B needs two pieces read together; C cannot be attempted until B is placed; D only makes sense once A has put the car on the Thanjavur road. Four links, each with exactly one valid fit (checked in `two-loops-v5.ts` against every hotspot and every turn; no other piece fits anywhere; the kolam fits at turns 1 and 3 only, which are the same picture).
- **Canonical answer** `attender_stub@jaya_car.slip:0|divya_home@jaya_status.status_car:0|gone_before_dawn@jaya_car.footwell:3|two_loops@jaya_car.sticker:1` (two_loops turns normalised mod 2; each lock is hashed on its own as before).
- **Hints** (1) "Some of your pieces have another half somewhere in this morning's pictures: a shape, a torn edge, a slipper, an empty road." (2) "The nurse said the other slipper is in whatever brought her. Start there, then look at what's stuck on the same dashboard." (3) "Inside the only car in the lane: the slipper, then the kolam turned sideways, then what's behind it. Then put Divya's empty road against Jaya's midnight photo."
- **Gives** the finale.

---

## Uncertain or worth playtesting

- **wardcall** asks the player to know what seven-segment digits look like (calculators, clocks, petrol pumps). The strip itself teaches the shapes through 04362 and 08:31, but a playtester who has never noticed bars should be watched on deduction 2. The strip must be drawn big: bottom-row cells 20x30 with 4-unit bars, unlit slots faint but visible at 340 px.
- **wardcall's** clock is a confirmation more than a requirement: 08:31's broken 0 and 8 match no digit unless their bottom bars are dead, so some players will calibrate the right piece from the time line alone. Either path is fine.
- **timelapse** depends on art: the three levels of each thing must be unmistakable at 340 px (count strokes, bars and coil turns rather than judge sizes), the blockers must read as "in the way", and the banner and the car must be recognisable as shapes without reading text. Seven stills in two columns is a tall picture; tap-to-enlarge is required.
- **timelapse's** anagram traps are deliberate (SIGNED, RESIGN). Watch whether players feel cheated by them or proud of avoiding them; the hint ladder reaches the order before the letters for that reason.
- **cake** asks the player to accept that the counts come from the cord's shadow in a dark photo. It's Thinky-style framing; the reveal (the cord ends beside the socket) is strong.
- **practice** is the hardest step of the case (22 rounds of plain logic). A playtester should confirm the opening (the 0s, then the two 2s) is found without the second hint.
- Predicted interest scores are my estimates, not focus-group results; run them past the Haiku panel (`docs/puzzles-for-panel.md`).
