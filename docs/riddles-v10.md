# TWO LOOPS: riddles v10 (ten visual riddles and the finale, one file)

Senior puzzle designer, Dec 26, 2026. This file replaces `docs/riddles-v8.md`, `docs/candidates-v9-a.md`, `docs/candidates-v9-b.md` and `docs/finale-v9.md` as the build spec. It applies every must-fix and break in `docs/panel-v9-A.md`, `docs/panel-v9-B.md`, `docs/setter-v9.md` and `docs/riddle-scores-v8.md`. Wardcall's drawing stays as `docs/puzzles-v5.md` section 7; timelapse's drawing stays as `docs/puzzles-v5.md` section 9 with the changes in section 9 here.

**Proof.** `npx tsx tools/puzzle-checks/two-loops-v10.ts` (from the repo root) ends with ALL CHECKS PASS. It holds every scene's clue values as data, runs each deduction, proves each answer is the only one, and checks that every rushed reading stops the player. A rushed reading stops when it is impossible (a contradiction, or the wrong number of letters with the answer not hidden inside), or gibberish two or more edits from every word that **cannot be repaired from its pattern** (more than five common words sit as close to it as the answer does), or a different real word that something visible rules out. It also runs the shortcut checks (letter pool, story and earlier pieces, every visible reading order, regular patterns), checks the ink, and checks that the piece captions match between this file and `docs/story-bible.md`.

**Story.** `cases/two-loops/story.ink` (compiles) and `docs/story-bible.md` are updated for every change below.

## 0. What changed from v9, problem by problem

| riddle | must-fix or break (source) | v10 fix | answer |
|---|---|---|---|
| kolam | the twist doesn't stop anyone; F, R, I sit side by side round the edge (setter, panel B) | a real fork: the joint just below her star is a flat crossing that looks like a bounce; read as a bounce, her line closes round the corner dot after **one** letter. Paati's magnifier shows it crosses. Letters re-placed: no two answer letters are neighbours on the slate. "Only mine" dropped from the header. | FRIDGE |
| sweets | the eaten top doesn't change a count; KUNKVM repairs; art overflows; KUM gives the rest (setter, panels) | a second worked example (the long ridge, "2 over 3" = 8) makes the eaten pyramid (also "2 over 3") a trap: crumbs on top mean a 3-high pyramid minus its top, 13, not 8. Four plates carry crumbs, including plates 2 and 3, so KUM never appears without the twist; the crumbs rush reads KPHKPK. Laddus r 7, plates checked for width. | KUMKUM |
| slippers | which letter to take is not said; EMPTY is guessable from the bare corner; missing the cat repairs to EMPTY (setter, panels) | a pinned fan comment states the page's game ("count what her line went round, take that letter of the top comment"); empty bends on four of five posts; the answer changes to AHEAD (her slippers went ahead of the kolam), which nothing in the picture shows. | AHEAD |
| notes | A _ _ _ S T (panels) | the windows alternate pencil and empty in word order, so the empty boxes alone give R, I, T (which fits PRIEST as well as ARTIST); no ART or IST in the square. | ARTIST |
| practice | P1 busywork (re-chunking 90 tiles); P2's G?O?T repairs (panels) | P1 kept, with a different way to see the regrouping: tap a thumbnail to hide it and the grid reflows. Twist: two posts went on top since Wednesday (today's two loops and Divya's 1:40 reel); hiding only today's leaves a mess. Bigger tiles (24 units). | GHOST |
| cake | the mirrored numerals announce the flip (setter) | tick-only faces with a double tick at 12; as drawn the clocks read 2:39 and 2:27, impossible for photos sent at 9:38 pm. | 9:33 |
| wardcall | none | unchanged | 156903 |
| tracker | all-one-side then flip wins; word-pick shortcut; gate pile repairs; lane clue redundant (setter, panels) | the route goes once round the temple tank and back out through the same crossroads, so the way round is not visible from the trail's shape; only the lane the moving dots sit in says clockwise. Anticlockwise, the left-hand lodges read PATIENTS (a real word the lanes and the empty Thanjavur road rule out); picking signs to make a word finds both. Railway gate removed. Header says moving dots are snapped to the lane. The auto's right side is barred, so passengers get out on the left. | PILGRIMS |
| timelapse | the car in the odd still is a louder tell than the moon (setter) | in the odd still Divya is stretching, her raised arms across the window's lower half, so the road is hidden; only the half moon dates it. | DESIGN |
| finale | "Right letters" hands over CHEATER; feeder answers unused; second homes DIVYA HOME on status text and ELEVEN MONTHS on the sticker; captions differ across docs; drag across stacked pictures (setter, panels) | extraction by position: from the left, one letter further into each caption, so there is no 7-letter pool to anagram (first letters read CAFFGNC). Two letters come straight out of riddle answers (AHEAD, GHOST) and six answers sit in captions. Status chrome is no longer a detail; Selvam's caption no longer argues for the sticker; no caption says HOOK and the car's mirror holds a Ganesha. One caption list (section 11), copied into the bible. Tap a tile, then tap a detail, one picture at a time; first ticks after two failed Checks. | CHEATER |

**Echo of "when was this photo taken?".** v9 had four photo-timing beats (cake, slippers, timelapse, the finale's status photo). v10 keeps cake (a clock time), timelapse (another night) and the status photo (the finale's alibi break), and moves slippers to negative space (what the line went round, counted). It is still a morning photo, so the echo is softer, not gone.

## 0.1 At a glance

| # | id | trick | twist (what a rusher gets) | answer | min |
|---|---|---|---|---|---|
| 1 | kolam | follow and read one line | a flat crossing read as a bounce: her line closes after one letter (E) | FRIDGE | 4-5 |
| 2 | sweets | count what you can't see (hidden laddus) | crumbs on a "2 over 3": a pyramid minus its top, not the ridge (KPHKPK) | KUMKUM | 4-5 |
| 3 | slippers | negative space (empty bends) | the 6:00 photo isn't what the line went round (UAPSD, EHULO) | AHEAD | 5 |
| 4 | notes | overlay grille | pencil is a promise: empty boxes alone give R I T | ARTIST | 4-5 |
| 5 | practice | pixel mosaic with a reflow | two extra posts, not one: hiding today's alone leaves a mess | GHOST | 4-5 |
| 6 | cake | reflection (tick-only clocks in a black TV) | as drawn 2:39 / 2:27, impossible at night; the plug-in photo's 9:21 | 9:33 | 4 |
| 7 | wardcall | calibrate a cracked display | two pieces of glass, two faults | 156903 | 6 |
| 8 | tracker | keep left (direction of travel picks the kerb) | once round the tank: anticlockwise reads PATIENTS | PILGRIMS | 5 |
| 9 | timelapse | one-way changes order stills | one still is another night, dated by the half moon | DESIGN | 6 |
| 10 | whose_hand | evidence board, then a stepped read by position | first letters CAFFGNC | CHEATER | 8-12 + 1 |

Ten different headline tricks; no second view flip; one "something covers a clue" (timelapse's blockers; the kolam's magnifier shows more, it hides nothing). Extractions: kolam reads in trace order, sweets by count (A=1), slippers by count into a word, notes through windows, practice by picture, tracker by kerb side, timelapse by order, finale by position.

## 0.2 Engine

- Every puzzle is type `riddle`, config `{ scene, w, h, format, keys?, answer }` as in v8 (`format`: `_` a box; spaces, `/` and `:` separate; other characters pre-filled). Answers compare upper-case letters and digits only; answers are stored hashed.
- Rule cards on every riddle: "Not all details will be important." / "Finding the answer may require multiple steps." Hints open one at a time.
- Scenes: flat SVG per `docs/art-direction.md`; outline 3, detail 1.5; text at least 13 units in a 300-wide viewBox; anything smaller that matters gets a zoom inset (outline 3, thin leader line). No colour-only clue.
- Two new affordances (engine work):
  - `draw: true` (kolam): a finger highlighter layer over the scene, cleared by a button, so a phone trace isn't lost (panel A/B must-fix).
  - `hide: true` (practice): tapping a thumbnail tile hides it and the grid reflows live; tapping the gap brings it back. Any number may be hidden. Tiles are tap targets of at least 24 units.
- `whose_hand`: type `riddle` with a `board` first step (`board: { cards, pieces, homes, tapToPlace: true, onePerDetail: true, checkFeedback: 'count', ticksAfter: 2 }`) and `final: { format: '_ _ _ _ _ _ _', answer: 'CHEATER', reveal: 'car_reveal' }` (section 10).
- `wrongFeedback` (optional, never the answer): kolam `E` -> "One letter and home? Look below her star."; `EGDIRF` -> "Which way does her arrow point?"; sweets `KPHKPK` -> "Check the tops."; `GJEHJH` -> "Only what you can see?"; slippers `UAPSD` -> "That's what the photo shows. What did the line go round?", `EHULO` -> "Some bends are empty."; notes `RIT` -> "Three letters for six boxes."; practice: none (no typed rush); cake `239`, `227` -> "At that hour?", `921` -> "Was the plug out then?"; tracker `PATIENTS` -> "Which way round the tank? Look at the lanes."; finale `CAFFGNC` -> "Their first letters make nothing. Where they sit matters."

---

## 1. `kolam`: "The doorstep" (Chapter 1)

- **Story beat.** Minute one. Selvam: "Paati's kolam is wrong." Paati's chalk slate on the gate: she drew one kolam for Kannu yesterday, letters round its edge, her star at a corner. Her line from the star spells FRIDGE. She hid a second line in the same kolam, which sets up the step: today's kolam is two loops too.
- **Trick.** Follow and read: trace one line through a sikku kolam and read the letters in the order you pass them.
- **Scene** `kolam_scene`, 300x520, day panel, accent turmeric.
  - Gate and slate (y 8-300): Paati's green gate bars (#5e9c6b, stroke 3); the chalk slate (#2f3b36, rx 8) hung on them at x 10-290, y 16-292. Header in chalk (#e9efe8, 13 units, hand-lettered) at y 30: "Kannu - from my star, round my line, home again." Signed "- P" bottom right.
  - One sikku kolam on **3x4 dots**: dots (r 3, chalk) at x 84, 128, 172, 216 and y 116, 160, 204. Chalk stroke 3. Drawing key: round every dot the line makes four arcs; at each joint between neighbouring dots the strands either **cross** (X, straight on) or **bounce** (`)(`, each strand curves back round its own dot, with a clear 4-unit gap between the two curves). Round the outside the line wraps each outer dot with one **cap**.
  - Joints. Top row, between dots: col 1-2 **bounce**, col 2-3 **bounce**, col 3-4 cross. Middle row: cross, cross, col 3-4 **bounce**. Bottom row: cross, cross, cross. Every vertical joint is a cross; **the vertical joint between the top-left dot and the dot below it is the flat crossing**: its two strands meet at a single chalky point and pass through each other at about 20 degrees, so at full size it looks like the other bounces except that the two curves touch (no gap).
  - Letters (bold chalk, 16 units), 22 units out from their dot (caps numbered from 0, left to right and top to bottom: T0 is the top of the 1st column, R0 the right of the top row): top caps T0 **E** (84, 90), T1 **O**, T2 **I**, T3 **S**; right caps R0 **U** (244, 116), R1 **R**, R2 blank; bottom caps B3 **A** (216, 236), B2 **F**, B1 **D**, B0 **T**; left caps L2 **P** (56, 204), L1 **G**, and on L0 Paati's chalk **star** (r 7, at (56, 116)) with a small arrowhead on the wrap pointing **down**.
  - Paati's magnifier (brass rim, wooden handle) hangs on a string from the slate's bottom-left corner, its lens (r 34) at (60, 262), with a faint chalk-dust leader to the star's corner. Inside the lens: the top-left dot, the star and the flat crossing drawn at twice the size: the two strands plainly cross.
  - Doorstep (y 320-520): the step from above, door side at the bottom: 4x4 slabs (#d9c3a5, ink joints 3, slab 40, x 70-230, y 340-500), brass threshold along the bottom. Today's kolam in rice flour exactly as before (r1 `SE EW SW .` / r2 `NS SE X SW` / r3 `NE X NW NS` / r4 `. NE EW NW`).
  - Herrings: Selvam's cycle wheel and a milk crate at the right edge; two marigold petals on the step; the gate latch.
- **Player text.** Rule line (Selvam): "Paati's rule: one line, and back where it started. Where strands cross, you go straight on." Format `_ _ _ _ _ _`.
- **Hints.** (1) "Start at her star. Go the way the arrow points." (2) "Straight on at every crossing; round at every bounce. Note each letter as you pass it." (3) "One letter and you're home? Look at the joint just below the star." (4) "Her magnifier: those strands cross. Go straight on." (5) "F, R, I... Somewhere in the kitchen."
- **Solution.**
  1. Start at the star and go down, the way the arrow points.
  2. *Twist.* The first joint looks like a bounce. Taken as one, the line curls round the corner dot, passes E and is home: one letter for six boxes.
  3. Look closer (the touching curves, the magnifier): it is a crossing. Straight on.
  4. Her line passes F (bottom of the 3rd column), R (right of the middle row), I (top of the 3rd column), D (bottom of the 2nd column), G (left of the middle row), E (top of the 1st column) and comes home: **FRIDGE**.
  5. The other six letters (O, S, U, A, T, P and the blank) are a second line. She hid two lines in one kolam; the step has two loops too.
- **Why only this.** The kolam is exactly two lines of seven caps; from the star in the arrow's direction her line reads FRIDGE; the second line reads no word from any start either way; against the arrow the line reads EGDIRF (the arrow is drawn, so direction is never the trap).
- **Rushed readings (proved):** the flat crossing taken as a bounce: E (1 letter); turning with the curve at crossings: E; expecting one line and reading every letter round the edge from the star: EOISURAFDTPG (12 letters, FRIDGE not hidden in it).
- **Shortcuts (proved).** (a) The twelve letters spell 160 six-letter words. (c) No ring order from any start either way, no row or column order gives or uniquely hides FRIDGE, and no two consecutive answer letters sit on neighbouring caps (the v9 F-R-I leak is gone). (b) FRIDGE is not in the story before.
- **Est.** 4-5 min. One 3x4 kolam at 44-unit pitch; about 24 arc-steps; the highlighter keeps the trace.
- **Puzzle config.** `{ type: 'riddle', scene: 'kolam_scene', w: 300, h: 520, format: '_ _ _ _ _ _', answer: 'FRIDGE', draw: true }`.
- **Gives** `two_loops` · The doorstep kolam · NOT ONE LINE.

## 2. `sweets`: "Paati's fridge card" (Chapter 1)

- **Story beat.** The slate sent Kannu to the fridge. Paati's card: "Kannu. Solve before you eat. Then you'll know where the good sweets are." KUMKUM sends Kannu to the kumkum box: the adhirasam marked KANNU. NOT DIVYA., and the tin key's hook, bare.
- **Trick.** Count what you can't see: laddus stacked the sweet-shop way, drawn front-on.
- **Scene** `sweets_scene`, 300x460, day panel, accent turmeric.
  - The fridge door fills the scene; Paati's card (squared paper #fbf6ef, faint grid 1.5) at x 10-290, y 16-450, a turmeric magnet r 16 at (270, 30). Her hand (13 units) at y 34: "Kannu. Solve before you eat. Then you'll know where the good sweets are."
  - **Worked examples** (y 48-130), two steel plates 100 wide:
    - left (x 20-120): a stack drawn front-on as 1 laddu over 2, "= E" beside it (15 units); a top-view loupe (r 26, outline 3) above it shows the same stack from above: one laddu sitting in the hollow of a 2x2 square.
    - right (x 160-260): a stack drawn front-on as 2 over 3, "= H"; its top-view loupe shows a 2x3 base with a row of 2 along its ridge.
  - **Six plates**, steel ovals 134 wide x 88, in two columns (x 10-144 and 156-290), three rows (y 140-228, 240-328, 340-428); left column plates 1, 2, 3, right column 4, 5, 6, numbered in her hand (13 units) at each plate's top left. Laddus: yellow circles r 7 (#e9c46a, outline 2, three sesame dots), every stack strictly front-on, stacks 12 apart.
  - **Crumbs:** where a stack's top laddu was eaten, five brown crumbs (r 2.5, #8a5a2b) heaped where it sat, and a small bite-shaped dent in one laddu below.

    | plate | stacks, left to right (as drawn) | laddus | letter |
    |---|---|---|---|
    | 1 | 1 over 2; one laddu; 1 over 2 | 5+1+5 = 11 | K |
    | 2 | 2 over 3 **with crumbs**; 2 over 3 | 13+8 = 21 | U |
    | 3 | 2 over 3 **with crumbs** | 13 | M |
    | 4 | one laddu; 2 over 3; one laddu; one laddu | 1+8+1+1 = 11 | K |
    | 5 | 2 over 3; 2 over 3 **with crumbs** | 8+13 = 21 | U |
    | 6 | 2 side by side **with crumbs**; 2 over 3; one laddu | 4+8+1 = 13 | M |

  - Herrings around the card: a milk card with dates ticked; a calendar sheet "THU - KANNU 7 AM"; a temple magnet; Paati's BP file in its sleeve (it matters in Chapter 4); a takeaway menu.
- **Player text.** No rule line (the worked examples are the rule). Format `_ _ _ _ _ _`.
- **Hints.** (1) "You see three laddus in her E. Why is it 5?" (2) "Look at her little views from above. Count the ones behind." (3) "A clean 2 over 3 is her H: a long ridge." (4) "Crumbs on top: what sat there? Which stack has one laddu on top?" (5) "Plate 1 is 11: K."
- **Solution.**
  1. E is 5 but shows 3: laddus hide behind. The top view: a 2x2 square under 1.
  2. H is 8: "2 over 3" is the long ridge (2x3 under 2).
  3. *Twist.* Some "2 over 3" stacks have crumbs on top: a laddu sat there and was eaten. A ridge's top is a row of two; only a square pyramid has a single top laddu. So a crumbed "2 over 3" is a 3-high pyramid (9+4+1) minus its top: 13. A crumbed "2" is a 2-high pyramid minus its top: 4.
  4. Totals 11, 21, 13, 11, 21, 13: **KUMKUM**.
- **Why only this.** Each silhouette with or without crumbs has one physical reading consistent with the examples (proved by enumerating bases up to 4x4); counting what you see fails both examples.
- **Rushed readings (proved):** crumbs ignored (every 2 over 3 = 8): KPHKPK (4 letters wrong, 14 words as close: not repairable); count what you see: GJEHJH; imagine the eaten tops back: KVNKVN; every 2 over 3 a truncated 3x3 (example H ignored): KZMPZR. Under the crumbs rush plates 2, 3, 5 and 6 are wrong, so K-U-M never shows before the twist; plates 2 and 3 both need it.
- **Shortcuts.** No letters on the plates (only the worked E and H). KUMKUM is not in the story before (the kumkum box is first named after it). Widest plate is 120 of 124 units.
- **Est.** 4-5 min.
- **Puzzle config.** `{ type: 'riddle', scene: 'sweets_scene', w: 300, h: 460, format: '_ _ _ _ _ _', answer: 'KUMKUM' }`.
- **Gives** `kumkum` · The kumkum box · FRESH KUMKUM.

## 3. `slippers`: "This week, 6:00" (Chapter 2)

- **Story beat.** Divya shows her page (@onelinekolam): this week's 6:00 photos, shot from the old phone taped to her window grille, above the door. Her followers play a morning game in the comments. Selvam: "Her line goes round whatever's sitting on the step. Always." The count spells AHEAD: her slippers went ahead of the kolam, so she left in the night.
- **Trick.** Negative space: the flour line keeps the shape of whatever sat on the step when it was drawn.
- **Scene** `slippers_scene`, 300x600, a phone screen (#12121a frame, page #fbf6ef).
  - Header (y 0-28): "@onelinekolam · 214k" (13) and a small kolam avatar.
  - Pinned comment (y 30-64), pin icon, handle "kolam.quiz" (13, grey), text (13, two lines): "Game of the day: count what her line went round. That's your letter of the top comment."
  - Five posts, one row each (rows 104 tall from y 66: SUN, MON, TUE, WED, THU). Each row: the photo (x 6-136, 130x100) of the step from above, door side at the bottom, gate at the top; caption under it "SUN 6:00" etc. (13). To the right (x 146-296): the top comment's handle (13, grey) and its one word (16, bold), and a like count (13, herring).
  - In every photo: Paati's potted jasmine at the left edge (x 8-28, y 40-64 of the photo); the flour kolam; the line bends round whatever was on the step when it was drawn, keeping a clear 3-unit gap round its outline. A thing put down later lies **on top** of the line (the line runs under it and out the other side).
  - Per post:

    | post | line bends round (at drawing) | in the 6:00 photo | lies on top of the line | top comment (handle) |
    |---|---|---|---|---|
    | SUN | jasmine, slippers, the cat's empty bend | jasmine, slippers, milk, paper | milk, paper | BEAUTIFUL (meena.dots) |
    | MON | jasmine, slippers | jasmine, slippers, milk | milk | CHARMING (rekha_s) |
    | TUE | jasmine, slippers, the cat's and the dog's empty bends | jasmine, slippers, milk | milk | SUPERB (praveen_m) |
    | WED | jasmine, slippers, the dog's empty bend | jasmine, slippers, milk, paper | milk, paper | CLASSY (anitha_r) |
    | THU | jasmine, the cat's empty bend | jasmine, milk, paper | milk, paper | ODD?? (harini.v) |

  - Shapes: Paati's blue rubber slippers side by side in the bottom-right corner (x 92-122, y 66-92), the safety pin on the left one; the **cat's empty bend**: a curled oval with two ear points, 28x18, near the top right (x 88-116, y 12-30); the **dog's empty bend**: a long oval with a tail, 40x14, along the top left (x 30-70, y 8-22); Selvam's two milk packets (white pillows 12x16) at the bottom centre (x 52-80, y 70-90); the folded newspaper (grey, 26x14, angled) at the right middle (x 92-118, y 44-58).
  - THU: the two-loop kolam; its line runs straight through the bare bottom-right corner.
  - A zoom loupe on MON (r 34 at (230, 220), leader to the milk): the milk packet lying across the flour line, the line vanishing under it and coming out the other side.
- **Player text.** Prompt (Divya): "Here. This week. Same phone, same minute, from my window above the door." Selvam: "Her line goes round whatever's sitting on the step. Always." Format `_ _ _ _ _`.
- **Hints.** (1) "The pinned comment is the rule. What did each line go round?" (2) "Some bends have nothing in them." (3) "Monday's loupe: the milk lies across the line. Was it there when the line was drawn?" (4) "Sunday's line went round three things." (5) "Today's went round two, and neither was a slipper."
- **Solution.**
  1. The pinned comment: count what the line went round, take that letter of the top comment.
  2. *Twist.* The photo shows six o'clock, not drawing time. Empty bends count (the cat and the dog left); milk and paper lying on top don't (they came later).
  3. Counts 3, 2, 4, 3, 2: BEAUTIFUL's 3rd A, CHARMING's 2nd H, SUPERB's 4th E, CLASSY's 3rd A, ODD's 2nd D: **AHEAD**.
  4. Today the line went round the jasmine and the cat's bend, and straight through the slipper corner: her slippers went ahead of the kolam.
- **Rushed readings (proved):** count what's in the photo: UAPSD; skip the empty bends: EHULO; count bends and things on top: impossible (ODD has no 4th letter); count only empty bends: impossible (Monday has none). Every k-th-letter reading of the comments (1st to 9th), the last letters and the handles' initials are checked: none can be repaired to AHEAD.
- **Shortcuts.** (a) The comments' letters spell many five-letter words. (b) AHEAD is not in the story or on a piece before; the bare corner suggests "empty", which is not the answer.
- **Est.** 5 min.
- **Puzzle config.** `{ type: 'riddle', scene: 'slippers_scene', w: 300, h: 600, format: '_ _ _ _ _', answer: 'AHEAD' }`.
- **Gives** `gone_before_dawn` · Divya's photos · AHEAD OF THE KOLAM (tile: Paati's left slipper, top-down, the pin through its strap).

## 4. `notes`: "Who did Paati owe?" (Chapter 2)

- **Story beat.** Paati keeps what she owes on the back page of the chit book "so Divya can't read it": PAY THE over a square of capitals. The register on the facing page is her grille. The windows read ARTIST; Selvam goes red. No. 5's row (Murugan's house) quietly shows him three months behind.
- **Trick.** Overlay: two same-shape grids; the unpaid boxes are windows.
- **Scene** `notes_scene`, 300x520, day panel, accent turmeric.
  - Top strip (y 6-40): the cane stool's edge, Paati's reading glasses folded on it, a pencil stub.
  - The chit book open across the scene (x 8-292, y 44-412), cream pages, spine shadow at x 150.
  - **Left page, the register.** Header (y 56, 13, Paati's blue ink) "CHIT · MONTHS 5-8". Column heads "5 6 7 8" (13) over columns at x 70, 90, 110, 130 (cells 20 wide). Twelve rows, 26 tall, y 80 to 392, labelled at x 14-60 (13): No. 2, No. 3, No. 4, No. 5, No. 6, No. 7, No. 8, No. 9, No. 10, No. 11, No. 12, No. 14. Marks, months 5 to 8:

    | house | 5 | 6 | 7 | 8 |
    |---|---|---|---|---|
    | No. 2 | ⓥ | v | v | v |
    | No. 3 | v | v | v | v |
    | No. 4 | v | v | v | p |
    | No. 5 | v | · | p | · |
    | No. 6 | v | v | ⓥ | v |
    | No. 7 | v | v | v | v |
    | No. 8 | v | v | v | v |
    | No. 9 | v | p+v | v | v |
    | No. 10 | v | ⓥ | v | v |
    | No. 11 | v | v | v | v |
    | No. 12 | v | v | p | ⓥ |
    | No. 14 | v | v | v | · |

    `v` ink tick (bold, #1f3a93, stroke 2.5); `ⓥ` ink tick in an ink circle (that month's pot-taker); `p` pencil tick (thin, #8a8a8a, stroke 1.2, sketchy, a faint smudge beside it); `p+v` a pencil tick with an ink tick drawn over it; `·` empty box. Under the grid (y 404, 13): "Month 9 · 2,500 x 12 = 30,000" (herring).
  - **Right page, the back page.** Heading (y 58, 15, blue ink) "PAY THE". The square, twelve rows of four capitals level with the register rows, columns at x 196, 216, 236, 256, 15-unit capitals, no lines:
    `BBJH / BDNH / VPUA / VRTI / LABC / CBIC / VILO / HLAS / LEPA / VHHO / WHSD / RYGT`.
  - **Zoom** (framed box x 8-292, y 420-516, outline 3, leader to rows No. 4 to No. 9): those six rows, months 5-8, at twice the size, so pencil and ink are unmistakable.
  - Herrings: a rubber band, the reading glasses, the pencil stub.
- **Player text.** Prompt: "Who did Paati owe?" (Divya: "She writes it so I can't read it. Only you'd bother.") Format `_ _ _ _ _ _`.
- **Hints.** (1) "Her square has as many rows and columns as the register." (2) "Which boxes are unpaid? Lay them over her square." (3) "Three letters can't fill six boxes. Look at the pencil." (4) "Pencil is a promise, ink is money. No. 9's month 6 has both." (5) "PAY THE A _ _ _ _ _."
- **Solution.**
  1. *Mapping.* 12 rows x 4 months against 12 x 4 letters: lay one on the other.
  2. A paid box hides its letter; an unpaid box is a window. The empty boxes give R, I, T: three letters.
  3. *Twist.* No. 9's month 6 shows a pencil tick later inked over: she pencils a promise and inks it when the money comes. So pencilled boxes are unpaid too.
  4. Row by row: No. 4 A; No. 5 R, T, I; No. 12 S; No. 14 T: **ARTIST**. PAY THE ARTIST.
- **Rushed readings (proved):** pencil counted as paid: RIT (3 letters; R..I..T fits PRIEST as well as ARTIST, so no A???ST shape); circles as windows: BBED; every box not a plain tick: BARTIBLESDT (11 letters; hides ARTIST among six other words); pencil only: ATS. Read month by month the windows give RTSAIT (houses are the register's rows).
- **Shortcuts (proved).** (a) The 48 letters spell many six-letter words. (c) No row, column, or full reading of the square gives or uniquely hides ARTIST; no row or column contains ART or IST. (b) ARTIST is not in the story before and is not a name.
- **Est.** 4-5 min.
- **Puzzle config.** `{ type: 'riddle', scene: 'notes_scene', w: 300, h: 520, format: '_ _ _ _ _ _', answer: 'ARTIST' }`.
- **Gives** `paatis_notes` · Paati's notebook · CHIT BOOK: NILAS FEES (detail: PAY THE ARTIST; last quarter's page, answers written under its square: RAVI NO CAR, DIVYA NOT CA, NILAS FEES).

## 5. `practice`: "Her whole page" (Chapter 3)

- **Story beat.** Selvam: "Not my pages. Her page. All of it." Since September he has drawn each morning's kolam big or small so that Divya's three-wide grid, newest first, spelled their joke. It finished on Wednesday ("LAST ONE. TOP LEFT."). Since then two posts went on top: today's two loops, and Divya's 1:40 am reel (seeding Ravi's accusation in Chapter 4).
- **Trick.** Mosaic: thumbnails are pixels; one tap hides a post and the grid reflows.
- **Scene** `practice_scene`, 300x860 (scrolls on a phone), day panel, accent turmeric.
  - Left (x 8-90): Divya's long screenshot of @onelinekolam. Header (y 8-26) "onelinekolam · 214k" (13). The grid: 3 columns of square thumbnails, 24 wide with a 2-unit gap (x 10-88), 31 rows from y 30 (pitch 26), 92 tiles, newest first, left to right, row by row. **Bright** = a big 5x5 kolam whose flour fills the square; **dim** = a small 3x3 kolam in the middle of grey slab. Tile 1 (today, the two loops) bright; tile 2 (the reel) a dark still of two hands over a laptop with a white play triangle in its corner (reads dim); tiles 3-92 Selvam's plan from Wednesday back: a dim row, then G, H, O, S, T in the 3x5 pixel font, a dim row between letters (90 tiles, data in the proof).
  - Right top (x 100-292, y 30-250): zoom of the first two rows at full size, six thumbnails 60 wide with captions (13): "THU 6:02", "▶ 1:40 AM", "WED 6:02" / "TUE 6:02", "MON 6:02", "SUN 6:02".
  - Right middle (x 100-292, y 270-470): Selvam's book open at Wednesday (cream, pencil): a small 3x3 one-line plan, "WED · BIG" in his capitals and under it (14): "LAST ONE. TOP LEFT." A cloth flour pouch on the page corner.
  - Right bottom (y 490-860): the shed floor, milk crates, his cycle key (herrings).
  - **Engine (`hide: true`).** Tap a thumbnail to hide it from the grid (it leaves a dashed gap in the zoom; the grid reflows); tap again to bring it back.
- **Player text.** Prompt (Selvam): "Not my pages. Her page. All of it." Format `_ _ _ _ _`.
- **Hints.** (1) "Forget the drawings. Bright squares and dim squares." (2) "Three to a row. Step back: they almost make shapes." (3) "Selvam's note: Wednesday's post belongs top left. What's in front of it now?" (4) "Hiding today's isn't enough. What else went up after Wednesday?" (5) "Hide today's post and the 1:40 reel."
- **Solution.**
  1. Bright and dim are pixels; the grid is a picture.
  2. As shown it is a slanted mess (proved: no letters).
  3. *Mapping.* "LAST ONE. TOP LEFT.": Wednesday's post should be top left. Two tiles sit in front of it.
  4. *Twist.* Today's two loops are the obvious stranger; hide it alone and the grid is still a mess. The reel (▶ 1:40 AM) went up too.
  5. Hide both: Wednesday at the top left, a dim row, then **GHOST**.
- **Why only this (proved).** Hiding any single post reads nothing. Of all pairs, four read anything, all GHOST, all including today's post (today's with the reel, or with one of the dim top-row tiles). The answer does not depend on whether today's tile is bright or dim.
- **Rushed readings (proved):** as shown: nothing; hide only today's: nothing; hide only the reel: nothing; read oldest first: no word. There is no typed rush: the rusher has no letters.
- **Shortcuts.** No letters are drawn, so no pool and no order. GHOST is not in the story before. Risk noted: a player already thinking "secret artist" may guess GHOST; no line or hint uses the word.
- **Est.** 4-5 min.
- **Puzzle config.** `{ type: 'riddle', scene: 'practice_scene', w: 300, h: 860, format: '_ _ _ _ _', answer: 'GHOST', hide: true }`.
- **Gives** `not_selvam` · Selvam's book · GHOST: NOT HIS HAND.

## 6. `cake`: "Surprise tomorrow" (Chapter 3), kept, one fix

As `docs/riddles-v8.md` section 6 (scene `cake_scene`, 300x470; two photos; the black TV reflects the wall behind Ravi; plug in, then on the floor; format `_ : _ _`, keys 0-9; answer `933`), with one change.

- **Fix: tick-only clocks.** Both reflected clock faces and their zoom insets have the 60 minute ticks and a double tick at 12, and **no numerals**. Hands as before: photo A hour 79.5°, minute 234° (2:39 as drawn); photo B hour 73.5°, minute 162° (2:27 as drawn). The mirror is announced only by the TV (the switchboard and room are reversed too).
- **Chain.** The cord runs behind the camera; the black TV mirrors that wall; the plug is in, then on the floor; *twist:* the clocks read 2:39 and 2:27 as drawn, impossible for photos of a cake baked at 9:12 pm and sent at 9:38 pm; flipped, 9:21 and 9:33; not 9:21 (plug still in): **9:33**.
- **Hints.** (1) "Follow the phone's cord. Where is its socket?" (2) "A switched-off TV is a black mirror." (3) "Compare the switchboard in the two photos." (4) "That clock is in a mirror. Read it the other way round." (5) "The photo with the plug on the floor."
- **Proof.** As drawn 2:39 and 2:27 are consistent faces but impossible times; flipped 9:21 and 9:33 lie between sticker and message; one photo has the plug out; 9:33 is nowhere in the scene or story.
- **Est.** 4 min. **Puzzle config.** `{ type: 'riddle', scene: 'cake_scene', w: 300, h: 470, format: '_ : _ _', keys: '0123456789', answer: '933' }`.
- **Gives** `line_pulled` · Ravi's cake photo · LINE PULLED 9:33.

## 7. `wardcall`: "Who rang?" (Chapter 4), unchanged

Exactly `docs/puzzles-v5.md` section 7 (scene `wardcall_scene`, 300x360; format `04362 + 6 digits`, keys 0-9; answer `156903`; six hints). Trick: calibrate each piece of the cracked LCD from digits you already know (the code on the BP file, the call's time on the wall clock); twist: the crack makes two pieces with different dead bars. The keypad in the scene is decoration (v10 `notes` no longer uses a keypad). Proof re-run in the v10 script: each piece calibrates exactly; one-glass calibration is contradictory; one reading; lit bars alone allow hundreds of numbers.

- **Est.** 6 min. **Puzzle config.** `{ type: 'riddle', scene: 'wardcall_scene', w: 300, h: 360, format: '04362 + 6 digits', keys: '0123456789', answer: '156903' }`.
- **Gives** `ward7` · The caller ID · FEMALE WARD 7, 40 KM and `attender_stub` · The register stub · COUNTERPART MISSING.

## 8. `tracker`: "The financier's box" (Chapter 4)

- **Story beat.** Murugan's financier fitted a box; the free app shows only a dot every two minutes. Where he stopped: pilgrims' lodges, station to Swamimalai, never Paati's lane or the Thanjavur road.
- **Trick.** Keep left: India drives on the left, so moving dots show which way he went; his passengers get out on his left (the auto's right side is barred), so the lodge on his left is the stop.
- **Scene** `tracker_scene`, 300x520: a phone (#12121a frame) with the app.
  - Header (y 4-34, 13 units, two lines): "LAST NIGHT · A DOT EVERY 2 MIN" / "MOVING: SNAPPED TO LANE · STOPPED: ±10 m". A small auto icon beside it, drawn with the bar across its right-hand doorway.
  - Map (y 40-515), flat town colours, roads two lanes wide (14 units, dashed centre line). Road centre lines:
    - From the **station stand** (an auto under a platform roof) at (30, 480) north along x = 30 to (30, 200), then east along y = 200 through the **crossroads** at (120, 200) to (260, 200).
    - The **temple tank** (stepped square, water #2e7d7a) at x 170-240, y 220-320, ringed by: north side y = 200 (x 120-260), east side x = 260 (y 200-360), south side y = 360 (x 120-260), west side x = 120 (y 200-360).
    - From the crossroads north along x = 120 to (120, 100), west along y = 100 to (40, 100), north along x = 40 to the **Swamimalai stand** (a gopuram outline) at (40, 40).
  - **Moving dots** (r 2.5, white with a dark rim), about every 20 units along the route, each 4 units into the left lane for the way he went: x 26 on the first road (north); y 196 along y = 200 (east, both before and after the crossroads); x 264 down the east side (south); y 364 along the south side (west); x 116 up the west side and on north past the crossroads (north); y 104 along y = 100 (west); x 36 up to Swamimalai (north).
  - **Piles** (4-5 dots jittered ±5 across the centre line, so position alone never picks a side) with two lodge signboards facing each other, each a box with a bed icon and a name (13 units), 24 units off the centre line:
    1. (70, 200), heading east: north kerb PADMA, south kerb KAMAL.
    2. (230, 360), south side, heading west: south kerb INDRA, north kerb TARA.
    3. (190, 360): south LATHA, north NALAN.
    4. (150, 360): south GANGA, north ELITE.
    5. (120, 330), west side, heading north: west kerb RANI, east kerb IRAI.
    6. (120, 280): west ISHA, east TULSI.
    7. (120, 230): west MEENA, east AMBAL.
    8. (80, 100), heading west: south kerb SABARI, north kerb ORIENT.
  - The end: a blob of about 40 dots at the Swamimalai stand (parked till morning).
  - Herrings: from the station an east road "KULAKKARAI ST" (a kolam-dot marker, Paati's lane) and a south road with an arrow "THANJAVUR 40 km": no dot on either. "Fuel 38%".
- **Player text.** Prompt (Murugan): "It knows where I've been better than my wife does." Format `_ _ _ _ _ _ _ _`.
- **Hints.** (1) "A dot every two minutes. Where do they pile up?" (2) "Each pile sits between two lodges. The GPS can't tell which while he's stopped." (3) "Moving dots stay in one lane. Which side of the road?" (4) "We keep left. His passengers get out on his left." (5) "Round the tank: which way? Look at the lanes on all four sides." (6) "First pile, heading east: PADMA."
- **Solution.**
  1. Piles are stops; each straddles the road between two lodges.
  2. Moving dots are snapped to the lane; India keeps left, so the lane says which way he was going.
  3. Passengers get out on his left (the barred right side): take the lodge on his left.
  4. *Twist.* The trail goes once round the tank and back through the same crossroads: from its shape it could be either way round. The lanes on all four sides say **clockwise** (east along the top, south, west along the bottom, north up the west side).
  5. PADMA, INDRA, LATHA, GANGA, RANI, ISHA, MEENA, SABARI: **PILGRIMS**. Never the lane, never the Thanjavur road; parked at Swamimalai.
- **Rushed readings (proved):** left of travel but anticlockwise round the tank: **PATIENTS**, a real word, ruled out by the lanes on all four sides of the tank (and no dot goes near the Thanjavur road, so no patients); right of travel either way: KTNEITAO, KMIRGLIO; always the west-or-north sign: PTNERIMO (cw) or PMIRENTO (ccw); always the east-or-south sign: KILGITAS or KATIGLIS. None repairs to PILGRIMS by pattern.
- **Shortcuts (proved).** Picking signs to make a word, either way round, finds PILGRIMS and PATIENTS, so only the lanes decide. The right lodges sit on mixed screen sides (N, S, S, S, W, W, W, S). All signs read along the route, either way round and either sign first, hide more than one word. Screen orders (west-east, top-bottom and reverses) don't give it. PILGRIMS is not in the story before.
- **Est.** 5 min.
- **Puzzle config.** `{ type: 'riddle', scene: 'tracker_scene', w: 300, h: 520, format: '_ _ _ _ _ _ _ _', answer: 'PILGRIMS' }`.
- **Gives** `swamimalai` · Murugan's tracker · PILGRIMS, 34 KM (detail: never the lane or the Thanjavur road; 34 km all night).

## 9. `timelapse`: "Night session" (Chapter 5), kept, two fixes

As `docs/puzzles-v5.md` section 9 (seven 300x220 stills as panels, tap to enlarge; four one-way things, each still showing two and blocking two; screens S G D R N E I; format `_ _ _ _ _ _`; answer `DESIGN`), with the v9 moon fix and one v10 change.

- **Moon (v9).** Last night was the full moon, 65-85 degrees up from 11:30 to 1:30 at Kumbakonam: out of the window, which shows sky only to about 35 degrees. The six stills show no moon; the neem and road are moonlit, flat, with no shadows. The odd still (grid 4) is from last Wednesday, 10:40 pm: a half moon (straight edge, lit right half) 23 degrees up in the west, low over the neem in the west-facing window.
- **v10: the odd still hides the road.** In grid 4 Divya is stretching, both arms raised across the window's lower half, so the road under the neem is hidden. The car no longer gives the still away; only the sky dates it. The six still show the road under the neem empty (the finale needs it).
- **Chain.** Seven stills, six letters; *twist:* one still has a half moon low over the neem: another night; sketch 2, 6, 11 orders 3, 6, 1; battery 3, 2, 1 orders 1, 7, 5; coil three turns, two, half orders 7, 2, 5; chained 3, 6, 1, 7, 2, 5: **DESIGN**.
- **Hints.** As v8: (1) "Seven stills, six letters. One of these isn't from last night." (2) "Look at the sky." (3)-(6) unchanged.
- **Proof.** One order of 720; the odd still also fits the desk chain; dropping any one still, the only word is DESIGN by dropping grid 4; seven kept gives seven letters; moon physics checked.
- **Est.** 6 min. **Puzzle config.** `{ type: 'riddle', scene: 'timelapse_scene', w: 300, h: 220, panels: 7, zoom: true, format: '_ _ _ _ _ _', answer: 'DESIGN' }`.
- **Gives** `divya_home` · Divya's timelapse · DESIGN: AN EMPTY ROAD.

## 10. `whose_hand`: "Whose hand?" (the finale)

- **Story beat.** 9:50, the police jeep at the end of the lane, Ravi about to take the blame. Kannu asks for five minutes.
- **Type.** `riddle` with a `board` first step and `final: { format: '_ _ _ _ _ _ _', answer: 'CHEATER', reveal: 'car_reveal' }`. Needs all ten pieces. The answer slot opens only after the board passes.

### 10.1 What the player sees (phone first)

- The question card at the top, not a drop target: `doorstep`, today's two-loop kolam, "Whose hand?".
- **One picture at a time**, 300x220, with four tabs: Bus stand (`bus_stand`), Tank lane (`tank_lane`), Car (`car_interior`), Midnight photo (`midnight_status`).
- The tray of ten tiles (120x120) along the bottom, each showing its picture and its caption (13 units or more).
- **Tap a tile, then tap a detail**: the tile pins there as a small numbered chip (no dragging across screens, no rotation, no snapping). Tap a chip to lift it back to the tray.
- Rule card: "Pin each piece on the one thing in these pictures that it explains. One piece per thing." / "Not all details will be important."
- **Check** works when all ten are pinned. A failed Check says "**N of 10 are where they belong.**" After **two** failed Checks, a picture whose pins are all right and which holds no wrong pin gets a small tick, and the hints unlock. A pass locks the board, plays the lock sound and opens `car_reveal`.

### 10.2 The pictures and their details (x, y, w, h in 300x220)

- `bus_stand`: `charging_board` 14,60,70,56 (phones charging, plugs in); `ticket` 14,150,76,56 (zigzag tear, half a bus wheel); `fare_book` 236,24,50,44 (torn by hand); `auto_sticker` 200,90,44,44 (a one-line eight-petal kolam); `auto_floor` 196,156,76,46 (a pair of men's chappals); `auto_meter` 140,60,44,40 ("TRIP 34.0"). The auto's right doorway has its bar.
- `tank_lane`: `wall_kolam` 14,30,70,50 (two rings side by side); `banner` 96,20,190,40; `flour_pouch` 108,96,56,56 (Selvam's cycle, crates, a cloth flour pouch on the handlebar); `neem_car` 196,96,90,60 (the grey hatchback at 6:50); `mandapam` 14,150,80,60 (a rolled towel); `gate_chappals` 108,168,56,42 (a heap).
- `car_interior` (**v10 layout**): seen from the back seat, Jaya in the driver's seat on the right (right-hand drive), phone to her ear, a hand raised; the instrument cluster is centre-mounted on the dash. Left to right: `passenger_seat` 4,70,44,56 (coiled stethoscope, cloth bag); `footwell` 50,170,44,44 (one blue slipper, safety pin through the strap); `gear_knob` 108,140,40,40 (red kumkum smudge); `trip_meter` 132,20,40,40 ("TRIP A 81.6 km", 13 units, on the centre cluster); `steering_wheel` 172,80,52,64 (white rice-flour smudges on the rim); `sticker` 206,16,40,40 (the doorstep kolam stuck on a quarter turn, on the dash in front of the driver); `slip` 258,16,40,40 (tucked behind the sticker and poking out to its right: pale green, zigzag bottom edge, top half of a printed lotus, tops of four blue capitals too small to read here). Herrings: `mirror` 60,4,44,40 (the rear-view mirror with a small Ganesha hanging from it, no hook); `cup_holder` 168,170,40,40 (steel water bottle). Every detail at the same contrast.
- `midnight_status`: a phone showing Jaya's status photo. Details: `status_banner` 30,20,240,40; `status_gate` 24,74,64,80 (at Paati's green gate a man in a half-sleeve shirt, back half-turned, carrying a white cake box with string tied in a cross and a round sticker: the cake photo's box); `status_car` 190,100,84,56 (the grey hatchback under the neem). **v10:** the status chrome (name, "12:00 am", caption "Happy 75th, Rukmini Teacher. My first maths teacher.") is app text along the bottom and is **not** a detail.

Every detail is at least 40x40, inside its card and at least 12 from any other (proved).

### 10.3 Homes (one each) and the rule set

A piece explains a detail only if: the same drawing at some quarter turn; two torn halves with the same edge and print close; the same object with the same marks; the same kind of mark; a meter shows the distance the piece knows; the piece is medical and the detail a medical object; or the piece says the road under the neem was empty and the detail shows a car there inside that window.

| piece | caption | home | why |
|---|---|---|---|
| `paatis_notes` | CHIT BOOK: NILAS FEES | `car_interior.passenger_seat` | NILAS FEES: the stethoscope, first-year medicine |
| `gone_before_dawn` | AHEAD OF THE KOLAM | `car_interior.footwell` | her pinned left slipper; "the other must be in whatever brought her" |
| `kumkum` | FRESH KUMKUM | `car_interior.gear_knob` | kumkum on the fingers, kumkum on the knob |
| `ward7` | FEMALE WARD 7, 40 KM | `car_interior.trip_meter` | Thanjavur is forty km; 81.6 is there and back |
| `not_selvam` | GHOST: NOT HIS HAND | `car_interior.steering_wheel` | rice flour from a hand that was not Selvam's |
| `two_loops` | NOT ONE LINE | `car_interior.sticker` | the same drawing, a quarter turned: copied as it sits |
| `attender_stub` | COUNTERPART MISSING | `car_interior.slip` | the zigzag and the two half-lotuses close |
| `swamimalai` | PILGRIMS, 34 KM | `bus_stand.auto_meter` | 34 km all night; TRIP 34.0 |
| `line_pulled` | LINE PULLED 9:33 | `midnight_status.status_gate` | the same box (white, string in a cross, round sticker): Ravi brought it at quarter past nine, so the "midnight" photo is from 9:15 |
| `divya_home` | DESIGN: AN EMPTY ROAD | `midnight_status.status_car` | the road was empty 11:30-1:30; a car there at "12:00 am" is a lie |

**Second homes removed (setter):** DIVYA HOME on the status text (the chrome is no longer a detail); ELEVEN MONTHS on the sticker (Selvam's caption makes no drawing claim, and one piece per detail leaves the sticker to the kolam); EMPTY HOOK on the mirror hook (no caption says HOOK; the mirror holds a Ganesha). **Tempting wrong homes refuted** (20, in the proof): the wall kolam and the auto sticker for the kolam; the auto sticker, the flour pouch, the car sticker and the gear knob for Selvam's book; the mirror and the wheel for the kumkum; the ticket and the fare book for the stub; the auto floor and the gate chappals for the slipper; the charging board and the mandapam for the cake photo; the auto meter and the status banner for Ward 7; the car's meter for the tracker; the 6:50 car and the status banner for the timelapse; the cup holder for the notebook.

**Feedback.** A blind search needs about 125 Checks and a perfect codebreaker reading "N of 10" at least 14, so brute force isn't worth it; a player trying only plausible details needs at most 20 more Checks moving one piece at a time, and in practice 1 to 4.

### 10.4 The extraction (`car_reveal`)

- **Close-up** (300x300, emphasis stroke 4): the car interior with the seven pinned chips numbered 1 to 7 from the left; under it a caption strip in that order (13 units); the stub slid onto the slip so the lotus is whole and "ATTENDER PASS / FEMALE WARD 7" reads across them; a 200x90 zoom of the name across the perforation, JAYA (narrative confirmation, not the answer).
- **Prompt.** "Seven pieces in one car. Read them as they sit." Format `_ _ _ _ _ _ _`.
- **Chain.**
  1. Seven pieces in one car; left to right (by left edge, centre or right edge alike): seat, footwell, gear knob, trip meter, wheel, sticker, slip.
  2. *Twist.* Their first letters read **CAFFGNC**: nothing, and no anagram.
  3. As they sit: the first piece's 1st letter, the second's 2nd, and so on: **C**HIT BOOK, A**H**EAD OF THE KOLAM, FR**E**SH KUMKUM, FEM**A**LE WARD 7, GHOS**T**: NOT HIS HAND, NOT ON**E** LINE, COUNTE**R**PART MISSING: **CHEATER**.
  4. Two letters come straight out of riddle answers: AHEAD (slippers) gives H, GHOST (practice) gives T. KUMKUM, 9:33, PILGRIMS and DESIGN sit in the other captions.
- **Rushed readings (proved):** first letters CAFFGNC; right to left stepping in COOAHOO; last letters SMMMDEG; tray order stepping in NRETTER; top to bottom stepping in NOMTTKF. None repairs to CHEATER.
- **Shortcuts.** No 7-letter pool exists (the letters come from inside captions); first letters spell no seven-letter word; the TEACHER anagram path is gone (TEACHER is the lane's 6:15 word, and the after-text notes "Same letters. Wrong word." only after the solve). CHEATER (and CHEAT) are nowhere in the story or captions before the finale; no id names Jaya or the answer.
- **Why it's the banger.** The slipper in the footwell, the cake box in the "midnight" photo and the flour on the wheel are the detective moments; the word is the motive (Nila's bought seat, "on marks"); Jaya says it herself: "So say it, Kannu. Cheater."
- **Answer data.** Board hash `${caseId}:whose_hand:` + `attender_stub@car_interior.slip|divya_home@midnight_status.status_car|gone_before_dawn@car_interior.footwell|kumkum@car_interior.gear_knob|line_pulled@midnight_status.status_gate|not_selvam@car_interior.steering_wheel|paatis_notes@car_interior.passenger_seat|swamimalai@bus_stand.auto_meter|two_loops@car_interior.sticker|ward7@car_interior.trip_meter`. Check compares each pin with the per-piece homes to give the count. Final answer `CHEATER` hashed as usual. Wrong line for `CAFFGNC`: "Their first letters make nothing. Where they sit matters."
- **Hints.** (1) "Each piece explains one thing in these four pictures. Pin it there." (2) "The nurse said the other slipper is in whatever brought her. Find it." (3) "Two vehicles have trip meters. Which pieces know how far each one went?" (4) "The midnight photo: what does Divya's window say about the neem at midnight? And who is at the gate with a box?" (5) "Once the board takes it: seven pieces in one car. Their first letters make nothing. Count from the left." (6) "First piece, first letter; second piece, second letter... C, H, E..."
- **Est.** 8-12 min on the board, 1 on the read.
- **Puzzle config.** `{ type: 'riddle', board: { cards: ['bus_stand', 'tank_lane', 'car_interior', 'midnight_status'], question: 'doorstep', pieces: [...10], homes: {...as above}, tapToPlace: true, onePerDetail: true, checkFeedback: 'count', ticksAfter: 2 }, final: { format: '_ _ _ _ _ _ _', answer: 'CHEATER', reveal: 'car_reveal' } }`.

## 11. Pieces (final)

Ids and labels unchanged since v5; values are the captions on the tiles, the same in `docs/story-bible.md` section 6.

| id | label | value (caption) | from | detail line |
|---|---|---|---|---|
| `two_loops` | The doorstep kolam | NOT ONE LINE | kolam (FRIDGE) | Two closed rings, linked corner to corner. Paati's line is always one. |
| `kumkum` | The kumkum box | FRESH KUMKUM | sweets (KUMKUM) | The tin key's brass hook in the kumkum box is bare, with kumkum dust round it. Whoever took the key got kumkum on their fingers. |
| `gone_before_dawn` | Divya's photos | AHEAD OF THE KOLAM | slippers (AHEAD) | Her slippers left before the kolam went down. The pin is on her left one; the nurse has the right. |
| `paatis_notes` | Paati's notebook | CHIT BOOK: NILAS FEES | notes (ARTIST) | Her chit book: PAY THE ARTIST, and last quarter's page: RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Nila is in first-year medicine. |
| `not_selvam` | Selvam's book | GHOST: NOT HIS HAND | practice (GHOST) | Selvam drew her step for eleven months, every kolam one line. The two loops came from another hand, which left rice flour on the tin lid. |
| `line_pulled` | Ravi's cake photo | LINE PULLED 9:33 | cake (9:33) | Ravi's photo from Paati's hall: the boxed cake, string tied in a cross, round bakery sticker; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38. |
| `ward7` | The caller ID | FEMALE WARD 7, 40 KM | wardcall (156903) | Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon. |
| `attender_stub` | The register stub | COUNTERPART MISSING | wardcall | Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus. Its counterpart, the attender pass, went with her. |
| `swamimalai` | Murugan's tracker | PILGRIMS, 34 KM | tracker (PILGRIMS) | His auto never entered the lane or the Thanjavur road. 34 km all night. |
| `divya_home` | Divya's timelapse | DESIGN: AN EMPTY ROAD | timelapse (DESIGN) | At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road. |

## 12. Story changes (applied in `story.ink` and `story-bible.md`)

- `intro`: the slate is one big kolam with letters round its edge, a star and Paati's magnifier; Selvam quotes "Kannu - from my star, round my line, home again."
- `after_kolam`: the magnifier shows a crossing; her line passes six letters; she hid two lines in one kolam.
- `after_sweets`: "Every laddu counted, even the ones behind. And where there are crumbs on top, somebody ate the top one." Divya shows "this week"; her followers play a morning game.
- `after_slippers`: AHEAD; empty bends counted, milk and paper not; Divya: "Left one's pinned. Since Pongal." The back page is PAY THE over a block of capitals, with the register facing it.
- `after_notes`: the register is her grille; pencil is only a promise; PAY THE ARTIST; No. 5's two empty boxes and a pencil promise (Murugan); last quarter's page with her answers written under it: RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Selvam: "Not my pages. Her page. All of it." His book at Wednesday: "LAST ONE. TOP LEFT."
- `after_practice`: the grid spelled GHOST as of Wednesday; two posts on top, today's loops and Divya's 1:40 reel ("The first thing I've posted myself since Diwali.").
- `after_wardcall`: "The free app only puts a dot on the map every two minutes. No times, nothing."
- `after_tracker`: Padma, once round the tank clockwise, Indra, Latha, Ganga, Rani, Isha, Meena, Sabari: "PILGRIMS. Not patients."
- `after_timelapse`: the seventh still has a half moon low over the neem (no car mentioned).
- `finale`: "Seven pieces in one car. From the left, one letter further into each: C. H. E. A. T. E. R." and "Same letters. Wrong word."
- Bible: timeline (the slate at 5:00 pm; Divya's reel at 1:40 am), must-fix items 3, 9 and 10, pieces table, chapters P1-P5, P6 hints, P8, P9, the meta (section 8), the ending line, art cards (`car_interior`, `midnight_status`, `car_reveal`, `selvam_book`, puzzle art list), verification.

## 13. Uncertain, worth playtesting

- **Kolam:** the flat crossing must look like a bounce at full size yet differ (the curves touch, no gap); an art proof at 340 px is needed. If it reads as a crossing at a glance, the twist won't bite (the answer stays right).
- **Sweets:** five stack kinds to read (single, 1 over 2, 2 over 3, crumbed 2 over 3, crumbed 2). The crumbed "2" (plate 6) is the most demanding; hint 4 covers it.
- **Slippers:** the fan-game rule is stated, not discovered, which some panelists may call admin; the aha is the empty bends.
- **Practice:** `hide` is new engine work; the scene is tall (860) and scrolls; a tester who taps today's tile first sees a mess and must think again, which is the point, but some may tap at random. Any readable pair still reads GHOST.
- **Tracker:** a player who knows the keep-left rule but not the lanes may type PATIENTS and PILGRIMS in turn (two tries). The wrong line points at the lanes.
- **Tracker:** "always the east-or-south sign" reads KILGITAS, which a sharp player might complete from ILG; it passes the pattern check (more than five words as close) but is the nearest rushed reading in the set.
- **Finale:** stepping into captions is a known puzzle-hunt extraction; hint 5 names it. Captions were written to supply the letters (two of them come straight from riddle answers).
