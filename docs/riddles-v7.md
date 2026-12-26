# TWO LOOPS: riddles v7 (every puzzle a visual riddle)

Senior puzzle designer's pass, Dec 26, 2026. The user asked for all visual riddles in the mould of the real Thinky Dailies riddles (`docs/research.md`, last section): an illustrated scene where the art is the puzzle, an ANSWER slot that shows the format, a central mapping between two parts of the picture, one late twist, red-herring detail, extraction to a real word (or a number where the story needs one), and 4 to 6 progressive hints. Logic-grid elements appear only inside a riddle, as one step.

This file replaces the puzzle sections of `docs/puzzles-v5.md` for all ten puzzles. `wardcall` and `timelapse` were already riddles and are unchanged (summarised in sections 7 and 9; full drawing specs stay in `puzzles-v5.md`). Story beats, puzzle ids and the pieces each puzzle gives (id, label, value) are unchanged, so `story-bible.md` section 6 still holds.

**Proof.** `npx tsx tools/puzzle-checks/two-loops-v7.ts` (from the repo root) holds every scene's clue values as data, applies each extraction, asserts the answer, asserts that the tempting wrong readings fail, and proves every embedded grid has exactly one solution. It ends with ALL CHECKS PASS.

## 0. Slots that could not be riddles, and other cautions

None. Every slot works as a riddle. Three cautions, for honesty:

- **Two riddles read letters along a path** (`kolam` along a closed tour on a letter slate; `tracker` along a route). The aha differs (kolam: lay the slate on the step, find that today's line is two loops, then find Paati's one line; tracker: the heat strip's counts fix the route), but a player may feel the family resemblance. If the panel flags it, the tracker's extraction can switch to "the lodges the route does *not* pass", which reads a different decoy word (not yet built).
- **`sweets`** embeds a small 7x5 picture grid that is easy on its own; the riddle's depth comes from the hidden clue and the letter reading. It is the second puzzle, so easy is right.
- **The meta's final answer is a name** (JAYA). The four-letter slot also fits RAVI, the lane's suspect, so the slot only opens once the board's four locks are in: the board is the proof and the torn signature is the extraction.

## 0.1 At a glance

| # | id | the mapping / trick | twist | answer | links |
|---|---|---|---|---|---|
| 1 | kolam | Paati's 4x4 letter slate laid on the 4x4 step; read along a line | today's kolam is two loops and reads gibberish; her line is one tour through every slab | WELCOMEHOMEKANNU | 5 |
| 2 | sweets | her picture grid as a mask over pencil letters | the magnet hides one column's numbers | INTHEKUMKUMBOX | 4 |
| 3 | slippers | fans' comments judged against Tuesday's redrawn line | the glare makes the corner look empty, but the line can't pass it | NIGHT | 4 |
| 4 | notes | shape code against her key card | the tea stain hides five letters; the dots matter | SELVAM | 5 |
| 5 | practice | Selvam's letters inside vs outside his one line (Slitherlink) | two letters sit in a notch the line bites in | SEVENTYFIVE | 4 |
| 6 | cake | the black TV screen reflects the wall behind the camera | the clock in it is mirrored (2:27 is 9:33) | 933 | 4 |
| 7 | wardcall | calibrate a cracked display from digits you know (unchanged) | the crack makes two pieces with different faults | 156903 | 5 |
| 8 | tracker | heat-strip counts fix the route; read the lodges it passes | only one bridge; decoy lodges on the lane and the Thanjavur road | PILGRIMS | 4 |
| 9 | timelapse | four steady changes order seven stills; read the screens (unchanged) | one still has no banner: another night | DESIGN | 6 |
| 10 | whose_hand | drag-and-turn board (four chained locks), then join the torn pass | the name was signed across the tear: each half alone is a "scrawl" | JAYA | 5 |

## 0.2 Engine

- Every puzzle is type `riddle`, config `{ scene: string; w: number; h: number; format: string; keys?: string }`. `format` is the ANSWER slot as shown (`_` = one box, spaces and `/` separate words, other characters are pre-filled). `keys` defaults to A-Z; `cake` uses `0123456789`. Answers compare upper-case letters and digits only (the existing `riddle.serialize`).
- Every riddle shows the Thinky rule cards "Not all details will be important." and "Finding the answer may require multiple steps.", then the riddle's own one- or two-sentence rule line where it has one.
- Hints open one at a time (4 to 6 each).
- Scenes are flat SVG per `docs/art-direction.md`: outline 3, detail 1.5, text at least 13 units, no colour-only clue. Coordinates below are in the scene's viewBox, origin top left.
- `whose_hand` keeps the `board` mechanic as a gate (the v5 board data, unchanged, including `revealAfter`) and adds `final: { format: '_ _ _ _', answer: 'JAYA' }`: the ANSWER slot appears once all four locks have matched.
- Wrong-answer feedback worth adding (optional `wrongFeedback`): kolam `NNCOAULM...` style gibberish needs none; cake `227` -> "That's what the TV shows."; slippers `NPIGHT` -> "Is Priya right about Tuesday?"; timelapse anagrams as in v5.

---

## 1. `kolam`: "The doorstep" (Chapter 1)

- **Story beat.** Minute one. Selvam: "Paati's kolam is wrong." On Paati's gate hangs her little chalk slate; she chalked a welcome puzzle on it yesterday for Kannu's arrival, the way she leaves Kannu a puzzle every visit. Below it, the step, with a kolam she would never draw.
- **Scene** `kolam_scene`, 300x400, day panel, accent turmeric.
  - Top (y 10-150): Paati's green gate bars (#5e9c6b, stroke 3) at x 10-290; hung on the bars by a string, a chalk slate (#2f3b36, rx 6) x 70-230, y 18-146. Chalk text (#e9efe8, 13 units, hand-lettered) at the top: "Kannu - read it along my line." and below it, in a 4x4 chalk grid (cells 30x24, grid x 90-210, y 44-140, chalk rules 1.5), the letters, row by row: `N N C O` / `A U L M` / `K W E E` / `E M O H` (bold chalk, 15 units). Signed "- P" bottom right.
  - Bottom (y 170-400): the step seen from above, 4x4 stone slabs (#d9c3a5, ink joints 3) x 30-270, y 170-410 clipped to 400 (slab 60x56). Today's kolam on it in white rice flour (#fbf6ef, width 7, ink edge 1.5), tile by tile, exactly the doorstep picture of `story-bible.md` (r1 `SE EW SW .` / r2 `NS SE X SW` / r3 `NE X NW NS` / r4 `. NE EW NW`); the two crossings (r2c3, r3c2) drawn as plain crossings, no over/under. Nine small flour dots where four slabs meet. A few chappal footprints (detail 1.5, no fill) scuff the flour at the edges of two slabs without hiding any strand.
  - Herrings: the brass threshold strip along the top of the step; Selvam's cycle wheel and a milk crate at the right edge (x 270-300, y 170-260); two marigold petals on r4c1; the gate's latch.
- **Answer format** `_ _ _ _ _ _ _   _ _ _ _   _ _ _ _ _` (7, 4, 5).
- **Rule line** (Selvam, under the scene): "Paati's rule: one line, through every slab once, and home again. Where strands cross, a line goes straight on."
- **Deduction chain**
  1. *Mapping.* The slate grid and the step are both four by four, and the slate says "along my line": lay the slate on the step.
  2. *Follow today's line*, straight through the two crossings. From the top-left slab it runs down and round: r1c1 r2c1 r3c1 r3c2 r3c3 r2c3 r1c3 r1c2 and comes home: eight slabs, N A K W E L C N. The other strand gives UWMOHEML. Gibberish.
  3. *Twist.* It came home after eight slabs, and there is a second line: two loops, two corners untouched. Paati's line is one line through every slab. This isn't her kolam.
  4. *Her line.* A line through every slab once that comes home must use both sides of every corner slab (a corner has only two neighbours). Starting from the corners, look for a closed tour that reads.
  5. *Read.* From the W (row 3, column 2): r3c2 r3c3 r2c3 r1c3 r1c4 r2c4 r3c4 r4c4 r4c3 r4c2 r4c1 r3c1 r2c1 r1c1 r1c2 r2c2: WELCOME HOME KANNU.
- **Answer** `WELCOMEHOMEKANNU`.
- **Proof** (check): today's kolam is two loops of eight; neither loop, from any start or direction, nor the crossings taken as turns, contains a word; a 4x4 step has six closed tours, and of their 192 readings exactly one is the phrase (ten readings start WELCOME, so the player must keep going); rows and columns read nothing.
- **Hints** (1) "The slate and the step are the same size." (2) "Follow today's kolam on the slate, straight on through the crossings." (3) "It comes home after eight slabs, and there's a second loop. Paati's line goes through every slab once." (4) "Each corner slab has only two neighbours, so her line passes through both." (5) "Start at the W in the third row. Seven letters, four, five."
- **Gives** `two_loops` · The doorstep kolam · TWO LOOPS.

## 2. `sweets`: "Paati's fridge card" (Chapter 1)

- **Story beat.** Divya sends Kannu to the fridge: Paati's card, "Kannu. Solve before you eat. The good sweets are with this."
- **Scene** `sweets_scene`, 300x400, day panel, accent turmeric.
  - The fridge door (#fbf6ef, outline 3) fills the scene, handle at the left edge (x 8-18, y 120-260).
  - Paati's card (squared paper #fbf6ef, faint grid 1.5) x 60-250, y 40-330, held by a round turmeric magnet r16 at (198, 62). Handwriting at the top (13 units): "Kannu. Solve before you eat. The good sweets are with this." A 7-row, 5-column grid, cells 30x30, x 100-250, y 110-320. Row numbers left of the grid (x 70-96): `3` / `1 1` / `3` / `1` / `2` / `1` / `2`. Column numbers above (y 84-106): `0`, `3`, `1 5` (stacked), *covered by the magnet* (the magnet sits over the fourth column's numbers, which are `3 1 1`), `0`. Under it in small print: "Fill squares: each row and column has runs of the lengths shown, in order."
  - In the top-left corner of every square, a faint pencil letter (13 units, ink at 55%), rows top to bottom: `R I N T A` / `P H Y E D` / `A K U M E` / `L G K W S` / `F J U M C` / `Y R B Q D` / `V T O X G`.
  - Herrings: a milk card with a row of dates ticked; a calendar sheet with "THU - KANNU 7 AM" circled; a temple magnet from Rameswaram; Paati's BP file in its plastic sleeve (it matters in Chapter 4, not here); a takeaway menu with prices.
- **Answer format** `_ _   _ _ _   _ _ _ _ _ _   _ _ _` (2, 3, 6, 3).
- **Rule line** on the card (as above).
- **Deduction chain**
  1. *"With this"* is the card itself: its squares are one of Paati's picture puzzles.
  2. *Twist.* The magnet covers one column's numbers. The other numbers are enough: the empty first and last columns and the rows fix the picture (the hidden column turns out to be `3 1 1`).
  3. *The picture* is a key: an oval bow of three rows, a shaft, two teeth to the right. The good sweets are with the key, wherever it lives.
  4. *The mask.* Read only the pencil letters in the key's squares, row by row: IN THE KUMKUM BOX.
- **Answer** `INTHEKUMKUMBOX`.
- **Proof** (check): one solution with all numbers; still one with the fourth column's numbers unknown; every letter, the blank squares' letters, or the key's letters read column by column, give no phrase.
- **Hints** (1) "'With this' is the card. Its squares are a picture puzzle." (2) "The magnet hides one column's numbers. You can solve it without them." (3) "The first and last columns are empty. The middle column is one square, a gap, then five." (4) "It's a key. Read only the letters inside the key's squares, row by row." (5) "IN THE ..."
- **Gives** `kumkum` · The kumkum box · EMPTY HOOK (the ink then opens the box: adhirasam marked KANNU. NOT DIVYA., and the empty brass hook).

## 3. `slippers`: "Tuesday, 6:00" (Chapter 2)

- **Story beat.** Divya shows her page (@onelinekolam) on her phone: the last three 6:00 posts, and the fans' comments under them. Tuesday's photo was bleached by the gate lamp. Selvam (keeping his secret, so he speaks of Paati's line): "Her line goes through every gap between the dots, once each, and comes home." Redrawing Tuesday's line proves something sat in the bottom-right corner when the line went down; today's line runs straight through that corner, so today the slippers were gone first.
- **Scene** `slippers_scene`, 300x400, a phone screen (#12121a frame, page #fbf6ef).
  - Header y 0-26: "@onelinekolam" (13 units) and a small kolam avatar.
  - **Tuesday** (the big photo) x 10-166, y 32-188, caption "TUE 6:00" (13). The step's 7x7 kolam dots (ink dots r2.5, pitch 26, the 6x6 squares between them from x 14, y 36). The whole photo is washed pale (#fbf6ef over the slab colour); no flour line is visible. Chipped stone shows as small dark ink chips in four squares: row 3 column 5, row 4 column 1, row 5 column 5, row 5 column 6 (1-based, squares between dots). The two bottom-right squares (row 6, columns 5 and 6) sit under the gate lamp's glare: a flat white disc r24 centred on them with eight short flare strokes (detail 1.5); you cannot see what, if anything, is there.
  - **Monday** thumbnail x 176-290, y 32-106, caption "MON 6:00": the same dot grid, a clear one-line kolam in white, and Paati's blue rubber slippers side by side on the two bottom-right squares, toes up, a safety pin through the left one's strap; the line bends round them.
  - **Today** thumbnail x 176-290, y 114-188, caption "THU 6:00": the two-loop kolam, the bottom-right corner bare, the line running straight across it.
  - **Comments** y 196-400, eight entries, each a handle line (13, bold) over a text line (13), 25 units per entry, in this order:
    1. nandhu_k · "Tue line touches the top edge 3 times"
    2. priya.dots · "Tue corner was empty, lamp hid the line"
    3. ilakkiya · "Tue: goes round something in the corner"
    4. gowtham.s · "Mon: bends round her slippers, as always"
    5. bala_art · "Tue: right edge, straight to the bottom"
    6. hemu.kolam · "Today it runs right through that corner"
    7. sundar.v · "Her slippers are out on the step today"
    8. thara.r · "Tue: 4 squares along the bottom, then up"
  - Herrings: like counts under each post (412, 388, 1.2k), the avatar, the "300+ days" line in the page header, a heart icon.
- **Answer format** `_ _ _ _ _`.
- **Rule line** "Paati's line: one closed line through every square between the dots, never crossing itself. It skips only chipped stone and anything sitting on the step."
- **Deduction chain**
  1. *The comments are claims*; three are about the visible photos, the rest about Tuesday's line, which nobody can see. To judge them, redraw Tuesday's line.
  2. *Twist.* The glare makes the corner look empty. But if it were empty, the corner square's only open neighbour is the square to its left (a chip sits above it): the line could not pass through and come back. One square alone can't be skipped either (the count of squares would be odd). Something two squares wide sat there.
  3. *Redraw.* With the two corner squares skipped, the line is forced (corners first, then squares beside chips): three bumps along the top edge, down the right edge to the chips, four squares along the bottom row, and round the corner.
  4. *Judge and read.* True: nandhu_k, ilakkiya, gowtham.s, hemu.kolam, thara.r. False: priya.dots (the corner wasn't empty), bala_art (the line leaves the right edge at the chips), sundar.v (no slippers today). The true commenters' first letters: N I G H T.
- **Answer** `NIGHT`.
- **Proof** (check): with the corner squares skipped, exactly one closed line; with the corner empty, none; with either corner square alone skipped, none; verdicts T F T T F T F T; all eight initials (NPIGBHST), the false ones (PBS) and the glare-trusting reading (NPIGHT) are not the answer.
- **Hints** (1) "Some comments are about Tuesday's line. You can't see it, but Paati's rule lets you redraw it." (2) "Look at the corner under the glare. Could the line get into that last square and out again?" (3) "Something two squares wide sat in the corner. Skip those squares and start the line from the corners and the chips." (4) "Five comments are true. Read their first letters." (5) "It starts N and ends T: when she left."
- **Gives** `gone_before_dawn` · Divya's photos · GONE BEFORE DAWN (the piece's tile is Paati's left slipper from Monday's photo, toe up, the pin through its strap).

## 4. `notes`: "Who did Paati owe?" (Chapter 2)

- **Story beat.** Behind her card at the back of the chit book Paati keeps what she owes, in her own shape code so Divya can't read it. Her key card is in the book's lid, and last night's tea has stained half of it.
- **Scene** `notes_scene`, 300x400, day panel, accent turmeric.
  - **The key card** (top, x 20-280, y 14-176, #fbf6ef, rx 6). Left to right: a plain 3x3 grid (`#`, two vertical and two horizontal strokes, cells 22) with A B C / D E F / G H I written in its cells (13 units); the same grid with a dot in every cell and J K L / M N O / P Q R; a plain X with S (top arm), T (right), U (bottom), V (left); the same X with a dot in each arm and W X Y Z. A tea ring (flat #c98f5f, ring 10 wide, plus a pale fill #e9d3b8 inside, no opacity) lies over the right half of the card so that the letters P Q R (the dotted grid's bottom row), V (the plain X's left arm) and Y, Z (the dotted X's bottom and left arms) are hidden; the grid strokes and dots under the stain still show.
  - **The back page** (bottom, x 20-280, y 192-392, ruled lines). Four lines in Paati's shapes, drawn 18 units high in ink 3 (a cell's shape is the walls that cell has in its grid; an X arm's shape is the two strokes that hold it; dotted letters carry a dot), words separated by a gap. Coded as `#n` = cell n of the grid (1-9 reading order), `X-arm`, `•` = dot:
    1. `#7• #1 X-bottom•` / `X-top #5 #3• X-left #1 #4•`
    2. `#9• #1 X-left #9` / `#5• #6•` / `#3 #1 #9•`
    3. `#4 #9 X-left X-bottom• #1` / `#8• X-bottom #9 X-right`
    4. `#5• #9 #3• #1 X-top` / `#6 #5 #5 X-top`
  - Herrings: the chit book's printed cover "CHIT ACCOUNT · MONTH 9", a column of rupee amounts on the facing page, Paati's reading glasses, a pencil stub.
- **Answer format** `_ _ _ _ _ _`.
- **Rule line** none beyond the riddle cards (the key card is the rule).
- **Deduction chain**
  1. *Mapping.* Each shape on the back page is the outline of one cell on the key card (or one arm of an X).
  2. *The dot matters.* A dotted shape belongs to the dotted grid or X. Ignore the dots and line 1 reads GAU SECVAD: gibberish.
  3. *Twist.* The tea stain hides five letters. The visible letters run in alphabet order, grid by grid, so the hidden ones are P Q R, V, and Y Z.
  4. *Decode.* PAY SELVAM / RAVI NO CAR / DIVYA QUIT / NILAS FEES.
  5. *Who did she owe?* The PAY line. The slot has six boxes, and SELVAM is the only six-letter name.
- **Answer** `SELVAM`.
- **Proof** (check): the stained letters follow uniquely from the order of the visible ones; the notes use P, Q, R, V and Y, so the stain step is needed; without it line 1 reads `?A? SEL?AM`; with dots ignored all four lines are gibberish; only one name has six letters.
- **Hints** (1) "Every shape on the page is a cell or an arm on her key card." (2) "Don't ignore the dots." (3) "The tea hides some letters, but the card runs in alphabet order." (4) "The dotted grid's bottom row is P Q R." (5) "The first note begins PAY."
- **Gives** `paatis_notes` · Paati's notebook · PAY SELVAM (detail: her card also shows RAVI NO CAR, DIVYA QUIT, NILAS FEES; the ink reads all four aloud).

## 5. `practice`: "Selvam's book" (Chapter 3)

- **Story beat.** Selvam: "Look at my book. Thursday's page." He plans every kolam the night before as dots and numbers and draws the line only on the step, so Thursday's plan is unfinished. Drawn, it is one closed line, nothing like the step's two loops; and the letters he hid inside it say what Thursday was for.
- **Scene** `practice_scene`, 300x400, day panel, accent turmeric.
  - Top strip (y 8-70): five earlier pages fanned like cards, each 52x56, headed SAT, SUN, MON, TUE, WED (13 units). On each, a small one-line loop in pencil on a dot grid, and inside each loop one pencil letter: P, A, A, T, I (with one decoy letter outside the loop on two of the pages: K on SUN, M on TUE).
  - The open book (y 80-392): the left page headed "THU" in Selvam's small capitals: a 7x7 dot grid (ink dots r3, pitch 40, x 30-270, y 110-350) with the 6x6 squares holding numbers (ink, 15 units, centred) or small pencil capitals (ink, 13 units, italic, top-left of the square), rows top to bottom (`.` = empty):

    | | c1 | c2 | c3 | c4 | c5 | c6 |
    |---|---|---|---|---|---|---|
    | r1 | 2 | 2 | S | . | 2 | 0 |
    | r2 | E | . | 0 | V | . | 2 |
    | r3 | . | E | 0 | . | N | T |
    | r4 | 2 | . | Y | R | 1 | F |
    | r5 | 1 | I | . | O | V | 2 |
    | r6 | 0 | 2 | E | . | . | 0 |

  - The right page, as a herring: "TODAY ??" over the step's two loops copied in pencil at 4:46, with question marks.
  - Herrings: flour on the page corner, a pencil, his cycle key on a ring, the earlier pages' decoys K and M.
- **Answer format** `_ _ _ _ _ _ _   _ _ _ _` (7, 4).
- **Rule line** "Draw one closed line along the dotted lines. A number says how many of that square's four sides the line uses."
- **Deduction chain**
  1. *Mapping.* On every earlier page the letter that counts sits inside the line (P A A T I: her name, one letter a day, the decoys K and M outside). Selvam hides something inside each kolam.
  2. *Solve Thursday* (embedded Slitherlink): cross out the sides of every 0 (top-right, the two in the middle of rows 2 and 3, bottom-left, bottom-right); a dot left with one open side carries no line; the 2s and the 1s along the edges follow; never close a small loop early. One closed line.
  3. *Twist.* Two letters, R and O, sit in squares the shape surrounds on three sides, but the line bites in round them (a notch from the bottom edge up to row 4): they are outside.
  4. *Read inside, row by row:* S E V E N T Y F I V E. Her 75th birthday kolam.
- **Answer** `SEVENTYFIVE`.
- **Proof** (check): exactly one closed line; 22 squares inside; the two outside letters sit in the notch; reading every letter gives SEVENTYRFIOVE (the second word breaks).
- **Hints** (1) "Look at his earlier pages. Where does the letter that counts sit?" (2) "Start with the 0s: none of their sides is used." (3) "It's one closed line. Some squares near the bottom look inside but aren't." (4) "The line bites in from the bottom edge, just right of the E in the last row, up as far as the R." (5) "Read only the letters inside, row by row. Seven letters, then four."
- **Gives** `not_selvam` · Selvam's book · NOT SELVAM'S HAND.

## 6. `cake`: "Surprise tomorrow" (Chapter 3)

- **Story beat.** Divya has Ravi's photo to the family from last night: "Cake in fridge. Surprise tomorrow. Don't tell Amma." He says the line just died. The phone's cord runs out of the picture, but the TV, switched off, is a black mirror of the wall behind him.
- **Scene** `cake_scene`, 300x400, night panel (walls #3a3354, lamp halo gold).
  - Chat bubble (top, x 14-286, y 8-58, #fbf6ef, rx 8): "Ravi Mama" (13, bold), "Cake in fridge. Surprise tomorrow. Don't tell Amma." (13), and the time "9:38 pm" bottom right (13).
  - The photo (x 0-300, y 66-400): Paati's hall at night.
    - Left: the cane stool (#e3a23b) with the beige landline (#f0e2cc), handset on its cradle. Its grey line cord (detail 1.5, coiled for a hand-width, then straight) runs down and to the right and leaves the bottom edge of the photo at x 150: towards the camera.
    - Centre: the dining table (y 250-300) with the open cake box; the cake reads "HAPPY 75 AMMA" in icing; on the box side a bakery sticker "BAKED 9:12 PM" (13). Paati's weekly pill box (MON-SUN, two rows) on the table, WED PM still full. A cake knife.
    - Right: the TV on a low cabinet, screen x 180-290, y 120-222, #12121a, outline 3. In the screen, drawn flat in #3d2230 and #7b8794 (the reflection), the wall behind the camera, left-right reversed: a doorway on the screen's right; a round wall clock r18 at (214, 150) whose numerals are mirrored (12 at top, 6 at bottom, **the 3 on the left and the 9 on the right, each drawn reversed**), hour hand (width 4, length 10) at 73.5 degrees clockwise from 12 and minute hand (width 3, length 15) at 162 degrees, which reads 2:27 as drawn; below it a switchboard (x 244-282, y 170-192) with three plugs in and the fourth socket empty, and under it a small plug lying on the floor with its grey cord. Ravi's silhouette, phone held up, at the screen's centre-left.
    - Herrings: the TV remote, a pair of slippers by the door, the fridge edge, the lamp, the pill box, the 9:12 sticker, the 9:38 bubble.
- **Answer format** `_ : _ _` (keys 0-9).
- **Rule line** none beyond the riddle cards. Prompt: "When was this taken?"
- **Deduction chain**
  1. *The cord* leaves the photo towards the camera: the socket is on the wall behind Ravi, out of the shot.
  2. *Mapping.* The black TV screen reflects that wall.
  3. *In the reflection* the fourth socket is empty and the plug lies on the floor: the line was already pulled when he took the photo.
  4. *Twist.* The clock in the TV is a mirror image (its 3 is on the left, reversed). As drawn it reads 2:27; flipped back, 9:33.
  5. *Not 9:38, not 9:12.* The bubble's time is when he sent it; the sticker is when the cake was boxed. The photo, and the pulled plug: 9:33.
- **Answer** `933` (typed as 9:33).
- **Proof** (check): the hands as drawn are a consistent 2:27 (so the trap is believable); flipped, a consistent 9:33; 227, 938 and 912 all differ from it; the photo time lies between the sticker and the message; the plug is out in the reflection.
- **Hints** (1) "Follow the phone's cord. Where is its socket?" (2) "The TV is off. What does a black screen show?" (3) "Look at the socket in the TV, and what's on the floor under it." (4) "That clock is in a mirror. Its 3 is on the wrong side." (5) "Not when he sent it. When he took it."
- **Gives** `line_pulled` · Ravi's cake photo · LINE PULLED 9:33.

## 7. `wardcall`: "Who rang?" (Chapter 4), unchanged

The cracked caller ID, exactly as `docs/puzzles-v5.md` section 7 (scene `wardcall_scene`, 300x360; format `04362 + 6 digits`; keys 0-9; answer `156903`; six hints). Trick: calibrate each piece of the cracked LCD from digits you already know (the Thanjavur code on the BP file, the call's time on the wall clock); twist: the crack makes two pieces with different dead bars. Gives `ward7` · WARD 7 and `attender_stub` · ATTENDER STUB. One addition for the meta: the stub in the nurse's photo (and on its piece tile) carries the bottom halves of four handwritten capitals across its zigzag top edge, the register's "scrawl" (glyphs in the check, section 10 below).

## 8. `tracker`: "The financier's box" (Chapter 4)

- **Story beat.** Murugan's financier tracks his auto, but the app only shows a heat strip: how many pings fell in each row and column of its map. Trace last night's run from the station stand to where it parked, and see where it stopped on the way.
- **Scene** `tracker_scene`, 300x400: a phone (frame #12121a) showing the app.
  - Header (y 0-40): "LAST NIGHT · 23:40 - 01:10" (13) and a small auto icon.
  - The map (x 22-288, y 50-316), a 7x7 grid of squares 38 wide, flat town colours: the Arasalar river in railway teal across the third row, with two bridges (plank shapes) in the second and sixth columns; the temple tank (stepped square) at row 5, column 6. Column counts above the grid: `2 5 3 2 3 3 3`; row counts at its left: `1 2 1 6 3 6 2` (13 units, bold, on small steel-grey chips).
  - Markers: the station stand (an auto silhouette under a platform roof) at row 6, column 4 (start); the Swamimalai stand (a gopuram outline) at row 1, column 1 (where it parked, the app's "P" pin); Paati's lane (a kolam-dot marker, label "KULAKKARAI ST") at row 5, column 5; an arrow off the bottom-left edge labelled "THANJAVUR" at row 7, column 1.
  - **Lodges**: thirteen small signboards (a box with a bed icon and a name, 13 units), each sitting in one square (1-based row, column): PADMA (7,5), INDRA (6,7), LAKSHMI (4,7), GANGA (4,5), RANI (4,3), ISWARYA (6,3), MEENA (5,2), SABARI (2,2), and off the route ANNAPOORNA (5,4), KAVERI (2,5), DEEPAM (6,1), THENRAL (7,7), UMA (1,4).
  - Below the map (y 324-396): the app's line "Pings: 21 · Stops: lodges" and a herring "Fuel 38%".
- **Answer format** `_ _ _ _ _ _ _ _`.
- **Rule line** "One route from the station stand to the P, square to square, never crossing itself. The numbers say how many squares of each row and column it passes through. The river can be crossed only at a bridge."
- **Deduction chain**
  1. *Mapping.* The strip's numbers are the route's squares per row and column (embedded Tracks).
  2. The river row holds one square, so the route crosses once; the top row holds only the Swamimalai stand.
  3. The second column holds five: the west bridge carries the climb; rows 4 and 6 hold six each: long east-west runs.
  4. *Twist.* From the stand the route first dips south-east (to fill the bottom row's two squares), climbs the right edge, runs west along row 4, drops down the third column, steps west, climbs over the west bridge. It never enters Paati's lane or the Thanjavur road, though decoy lodges sit beside both.
  5. *Read* the lodges it passes, in the order it passes them: PADMA, INDRA, LAKSHMI, GANGA, RANI, ISWARYA, MEENA, SABARI: P I L G R I M S.
- **Answer** `PILGRIMS`.
- **Proof** (check): exactly one route (the v5 grid); never the lane or the Thanjavur road; one bridge (west); five lodges off the route; all lodges in map order read USKRGLMADIIPT, the route backwards SMIRGLIP.
- **Hints** (1) "The river row holds one square: one bridge." (2) "The second column holds five squares. Which bridge does that make?" (3) "From the stand it dips south-east first, then climbs the right edge into the fourth row." (4) "Read the lodges it passes, in order, from the station." (5) "What his passengers were."
- **Gives** `swamimalai` · Murugan's tracker · MURUGAN AT SWAMIMALAI.

## 9. `timelapse`: "Night session" (Chapter 5), unchanged

Exactly as `docs/puzzles-v5.md` section 9 (scene `timelapse_scene`, seven 300x220 stills as panels, tap to enlarge; format `_ _ _ _ _ _`; answer `DESIGN`; six hints). Trick: four things that only change one way (sketch strokes, battery bars, coil turns, coffee level) order the stills; twist: one still has no banner, so it's another night (and Jaya's car is under the neem in it). Gives `divya_home` · DIVYA HOME (the six banner stills show the road under the neem empty, 11:30 to 1:30).

## 10. `whose_hand`: "Whose hand?" (the meta, the final banger)

- **Story beat.** 9:50, police at the end of the lane, Ravi about to take the blame. Everything since 6:40 is on the table.
- **Type** `riddle` with the v5 `board` as its first step and `final: { format: '_ _ _ _', answer: 'JAYA' }`.
- **Scene** the seven board cards of `story-bible.md` section 8 (`bus_stand`, `lane_chat`, `tank_lane`, `doorstep`, `chit_notice`, `jaya_car`, `jaya_status`, each 300x220, every decoy hotspot as listed there) and the tray of ten piece tiles. Two additions to the art:
  - On `jaya_car`, the pale-green slip behind the sticker (revealed when the kolam lock matches) shows, above its zigzag bottom edge, the top three rows of four handwritten capitals in blue ballpoint, cut by the tear.
  - On the `attender_stub` tile (and in the nurse's photo, card `register_stub`), the bottom four rows of the same capitals run along its zigzag top edge, under "Relation: granddaughter". Glyphs: the 5x7 capital hand in the check (`FONT`); the tear runs between the third and fourth rows.
- **Answer format** `_ _ _ _` (shown only after the four locks).
- **Rule line** none (title only), as in v5.
- **Deduction chain** (each lock exactly as v5, still chained)
  1. *The slipper* (needs WARD 7's nurse: "the other must be in whatever brought her"): `gone_before_dawn` onto `jaya_car.footwell`, turned three quarters (toe left).
  2. *The kolam* (needs TWO LOOPS read with NOT SELVAM'S HAND): `two_loops` onto `jaya_car.sticker`, turned a quarter. The doorstep kolam, copied off a dashboard sticker as it sits, sideways.
  3. *The slip* appears only once 2 has locked (the sticker lifts at a corner). `attender_stub` onto `jaya_car.slip`, unturned: the zigzags close and the two half lotuses make one.
  4. *The empty road* (needs DIVYA HOME, and builds on 1): `divya_home` onto `jaya_status.status_car`. Divya's window had the space under the neem empty from 11:30 to 1:30 with the same banner up, so the "midnight" photo of the car there was taken earlier and posted from elsewhere.
  5. *The extraction (twist).* With 3 locked, the slip's top halves sit on the stub's bottom halves. The attender wrote her name across the tear, as the ward has attenders do, so each half alone is a scrawl (the matron's "Name's a scrawl"): the stub's halves fit J, A or H, T or Y, A or H; the slip's fit J, A or O or Q, X or Y, A or O or Q. Joined, one reading: J A Y A.
- **Answer** `JAYA`.
- **Proof** (check): the v5 board check, copied (each lock piece exactly one place, no stray fits, the kolam accepts turns 1 and 3 only, the slip appears after the sticker); joined across the tear every letter has one reading; the stub alone fits 8 readings and the slip alone 18; the stub's halves are not RAVI's.
- **Hints** (1) "Some of your pieces have another half somewhere in this morning's pictures: a shape, a torn edge, a slipper, an empty road." (2) "The nurse said the other slipper is in whatever brought her. Start there, then look at what's stuck on the same dashboard." (3) "Inside the only car in the lane: the slipper, then the kolam turned sideways, then what's behind it. Then put Divya's empty road against the midnight photo." (4) "The stub's scrawl is only the bottom half of a name. The slip has the top half." (5) "Four letters, written across the tear."
- **Gives** the finale.
