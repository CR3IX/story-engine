# TWO LOOPS: riddles v8 (ten visual riddles, ten different tricks)

Senior puzzle designer's pass, Dec 26, 2026, answering every point in `docs/riddle-scores-v7.md`. Same mould as v7 (the real Thinky Dailies visual riddles in `docs/research.md`): an illustrated scene where the art is the puzzle, an ANSWER slot that shows the format, a central mapping between two parts of the picture, a late twist that catches people who rush, a real-word answer (a number only where the story needs a time or a phone number), 4 to 6 progressive hints, and the two rule cards "Not all details will be important." / "Finding the answer may require multiple steps."

This file replaces `docs/riddles-v7.md` for all ten puzzles. Puzzle ids, story beats and piece ids and labels are unchanged. Piece values that changed with their riddle's answer: `kumkum` (KEY GONE), `paatis_notes` (PAY THE ARTIST). Board card ids `jaya_car` and `jaya_status` are renamed `car_interior` and `midnight_status` so that no id names the culprit.

**Proof.** `npx tsx tools/puzzle-checks/two-loops-v8.ts` (from the repo root) holds every scene's clue values as data, applies each extraction, asserts the answer, asserts that the rushing readings fail, proves every small logic step has one outcome, and runs the four shortcut checks below on every riddle. It ends with ALL CHECKS PASS. It reads the story text from `cases/two-loops/story.ink`, so the "not in the story before" check tracks the script as it is.

**Shortcut checks (all ten).** (a) Anagramming the visible letter pool does not single out the answer (the pool spells many words of that length, checked against a 38,000-word common dictionary, `tools/puzzle-checks/words-common.txt`). (b) The answer is not a word or number in the story text before the riddle and is not a cast name. (c) Reading every candidate letter in order does not give it. (d) It is not the only word of its length hidden in the candidate letters in order (the "initials" shortcut).

## 0. What changed from v7, problem by problem

1. **Shortcuts.** Every v7 shortcut is gone: kolam's sixteen letters no longer anagram to the answer (nine letters, 34 six-letter words); notes' answer is no longer a name (ARTIST); practice's letters no longer read the answer in order; slippers' answer is not the only word in its initials and is not story-shaped. New answers (FRIDGE, KUMKUM, EMPTY, ARTIST, GHOST) are new information to the player. The script checks (a) to (d) for all ten.
2. **No hidden pencil grids.** The four v7 grids (nonogram, simple loop, slitherlink, tracks) are gone. The largest logic step left is tracing a 4x4-dot kolam, comparing two small drawings, or a nine-stop graph read with the map beside it, all by eye.
3. **Ten different tricks.** One path-ish riddle (kolam: trace and count), no "letters inside a shape", exactly one "something covers a clue" (timelapse's blockers). See 0.1.
4. **Twists catch rushers.** Each twist is a reading that looks right and gives gibberish or too many letters (listed per riddle, proved in the script).
5. **Kept mostly as they were:** cake (now two photos, a big zoomed clock with minute ticks, and the plug step decides which photo), wardcall (unchanged), timelapse (the odd still is dated by the moon, not a missing banner).
6. **Meta.** Nine of ten pieces have to be placed, nothing reacts until Check, no id names the culprit, and the name is read across the tear only after the board passes.
7. **Legibility.** Minimum text 13 units in a 300-wide scene; every small detail that matters (the clocks, the switchboards, the slippers' pins, the keypad) is drawn again in a zoom inset.

## 0.1 At a glance

| # | id | trick | twist (what a rusher gets) | answer | est. min |
|---|---|---|---|---|---|
| 1 | kolam | trace sikku kolams: one line or loops? order by dots | two look alike; the wrong twin gives FRIDTE | FRIDGE | 5 |
| 2 | sweets | values from shapes, summed to letters (infer the rule) | a snapped petal: counted whole it gives KUMLUM | KUMKUM | 5 |
| 3 | slippers | judge fans' claims against three photos | toes point at the camera: the photo's right slipper is her left (EAMPY) | EMPTY | 5 |
| 4 | notes | key presses decoded with the phone in the picture | old keypad: 7 is PRS, so 77 is R, not Q (AQTIRT) | ARTIST | 5 |
| 5 | practice | match plans to dated photos | the photos are upside down to the plans (GOHST) | GHOST | 5 |
| 6 | cake | reflection: mirrored clocks in a black TV | 2:27 is 9:33; the plug-in photo says 9:21 | 9:33 | 4 |
| 7 | wardcall | calibrate a cracked display from known digits | two pieces of glass, two faults | 156903 | 6 |
| 8 | tracker | read a distance graph against a road map | lodges share distances; only the dips say which (first letters ASEDMVKA) | PILGRIMS | 7 |
| 9 | timelapse | one-way changes order the stills | one still has a different moon: another night | DESIGN | 6 |
| 10 | whose_hand | evidence board checked only at the end, then a name across a tear | one piece belongs nowhere; each half-name alone is a scrawl | JAYA | 10 |

## 0.2 Engine

- Every puzzle is type `riddle`, config `{ scene; w; h; format; keys? }` as in v7. `format` shows the ANSWER slot (`_` a box; spaces and `/` separate words; other characters pre-filled). Answers compare upper-case letters and digits only.
- Rule cards as v7; hints open one at a time.
- Scenes: flat SVG per `docs/art-direction.md`; outline 3, detail 1.5; text at least 13 units in the 300-wide viewBox; anything smaller that matters is redrawn in a zoom inset (a loupe circle or a framed box, outline 3, with a thin leader line to where it sits). No colour-only clue.
- `whose_hand` is type `riddle` with a `board` first step: `board: { cards, pieces, homes, snap: false, checkOnlyAtEnd: true }` and `final: { format: '_ _ _ _', answer: 'JAYA', reveal: 'car_reveal' }`. Pieces stay wherever they are dropped, at whatever turn; a Check button compares the whole board; a failed Check says only "Not yet." (no count, no highlight). One hash for the whole board (section 10).
- Wrong-answer feedback (optional `wrongFeedback`): kolam `FRIDTE` -> "Trace the twins again."; sweets `KUMLUM` -> "Count plate 4 again."; slippers `EAMPY` -> "Whose left is that?"; notes `AQTIRT` -> "That's your phone's keypad."; practice `GOHST` -> "Which way is the door?"; cake `227`, `239` -> "That's how the TV shows it.", `921` -> "Was the plug out then?"; tracker `ASEDMVKA` -> "Count the pings."

---

## 1. `kolam`: "The doorstep" (Chapter 1)

- **Story beat.** Minute one. Selvam: "Paati's kolam is wrong." Paati's chalk slate on the gate: she drew nine little kolams on it yesterday for Kannu, a chalk letter under each, and wrote "Kannu - only mine, fewest dots first." Below it, the step, with a kolam she would never draw. Her six (the one-line ones) spell where she has left Kannu something: FRIDGE. The step's kolam, traced the same way, is two loops.
- **Scene** `kolam_scene`, 300x520, day panel, accent turmeric.
  - Top (y 8-340): Paati's green gate bars (#5e9c6b, stroke 3); hung on them by a string, the chalk slate (#2f3b36, rx 8) x 10-290, y 16-336. Chalk header (#e9efe8, 13 units, hand-lettered) y 22-38: "Kannu - only mine, fewest dots first." Signed "- P" bottom right.
  - The nine kolams in a 3x3 layout of chalk cells (90 wide x 96 tall, x 16-286, y 44-332). In each, chalk dots (r 2.5, pitch 22) and one sikku kolam round them (chalk stroke 2.5); under it, its letter (bold chalk, 15 units). Drawing convention (the artist's key): round every dot the line makes four arcs; at each joint between two neighbouring dots, **X** = the two strands cross diagonally; **|** = they curve back round their own dots, like `)(`; **=** = they run from one dot to the other above and below the gap without crossing. Round the outside the line wraps the outer dots. Joints are listed row by row; `H` = joints between left-right neighbours (rows separated by `/`), `V` = joints between up-down neighbours.

    | slate cell | letter | dots | H joints | V joints | lines |
    |---|---|---|---|---|---|
    | row 1, left | E | 4x4 = 16 | `XXX/XX|/XXX/XX|` | `XXX=/XXXX/XX|X` | 1 |
    | row 1, middle | S | 3x3 = 9 | `XX/X=/XX` | `X|X/XXX` | 2 |
    | row 1, right | G | 3x4 = 12 | `XXX/=X=/XXX` | `X|X=/=X|X` | 1 |
    | row 2, left | I | 3x3 = 9 | `=X/==/X=` | `X|X/X|X` | 1 |
    | row 2, middle | A | 2x4 = 8 | `X=X/XXX` | `XXXX` | 2 |
    | row 2, right | F | 2x2 = 4 | `X/X` | `|X` | 1 |
    | row 3, left | D | 2x5 = 10 | `X|XX/XXXX` | `X=XXX` | 1 |
    | row 3, middle | T | 3x4 = 12 | `XXX/=|=/XXX` | `X|X=/=X|X` | 2 |
    | row 3, right | R | 2x3 = 6 | `XX/XX` | `X|=` | 1 |

    G (top right) and T (bottom middle) are drawn identically except the middle joint of their second row: G's strands cross there, T's bounce.
  - Bottom (y 350-520): the step from above, door side at the bottom: 4x4 stone slabs (#d9c3a5, ink joints 3, slab 40x40, x 70-230, y 356-516), the brass threshold strip along its bottom edge. Today's kolam in white rice flour (#fbf6ef, width 7, ink edge 1.5), exactly the doorstep picture of `story-bible.md` (r1 `SE EW SW .` / r2 `NS SE X SW` / r3 `NE X NW NS` / r4 `. NE EW NW`), crossings drawn as plain crossings; nine flour dots where four slabs meet.
  - Herrings: Selvam's cycle wheel and a milk crate at the right edge; two marigold petals on the step; the gate's latch; chappal scuffs at two slab edges (no strand hidden).
- **Answer format** `_ _ _ _ _ _`.
- **Rule line** (Selvam, under the scene): "Paati's rule: one line, and back where it started. Where strands cross, you go straight on."
- **Deduction chain**
  1. *Mapping.* "Only mine" plus Selvam's rule: hers are the kolams drawn with one line.
  2. *Trace each one* from any strand, straight on through every crossing and round every bounce, until it comes home. If strands are left untouched, it is more than one line. Six are one line; S, A and T are two.
  3. *Twist.* G and T look the same. Only tracing tells them apart (T's middle bounce splits it into two lines). A rusher who takes T for G reads FRIDTE; one who takes both has seven letters for six boxes.
  4. *Fewest dots first:* F (4), R (6), I (9), D (10), G (12), E (16).
  5. *Read:* FRIDGE. And the step, traced the same way, comes home after eight slabs with a second loop beside it: not hers.
- **Answer** `FRIDGE`.
- **Proof** (check): today's doorstep is two loops of eight slabs; six slate kolams are one line, with six different dot counts; the twins differ at one joint and only G is one line; the wrong twin reads FRIDTE, both twins seven letters; every decoy has two lines.
- **Shortcut check.** The nine letters (ESGIAFDTR) make 34 six-letter words (ADRIFT, DIGEST, DRIEST, FRIGHT...); rows read ESGIAFDTR, columns EIDSATGFR, neither contains FRIDGE nor hides it in order (the answer's order comes from the dot counts, not the slate); FRIDGE is not in the story before the riddle.
- **Trick.** Trace and count: decide which drawings are one closed line, then order them by a count (dots).
- **Hints** (1) "Selvam just told you what makes a kolam hers." (2) "Trace each one with a finger, straight on through every crossing. Does it come home having used every strand?" (3) "Two of them look the same. Look at the middle joint of their second row." (4) "Six are one line. Count their dots." (5) "4, 6, 9, 10, 12, 16. Somewhere in the kitchen."
- **Gives** `two_loops` · The doorstep kolam · TWO LOOPS.

## 2. `sweets`: "Paati's fridge card" (Chapter 1)

- **Story beat.** The slate sent Kannu to the fridge. Paati's card: "Kannu. Solve before you eat. Then you'll know where the good sweets are." The answer, KUMKUM, sends Kannu to the kumkum box: the adhirasam marked KANNU. NOT DIVYA., and the tin key's hook, bare.
- **Scene** `sweets_scene`, 300x440, day panel, accent turmeric.
  - The fridge door (#fbf6ef, outline 3) fills the scene, handle at the left edge.
  - Paati's card (squared paper #fbf6ef, faint grid 1.5) x 30-270, y 20-424, held by a round turmeric magnet r16 at (250, 34). Her handwriting at the top (13 units): "Kannu. Solve before you eat. Then you'll know where the good sweets are."
  - Two worked plates (y 60-130), each a steel plate (#c7ccd1, outline 3) 104 wide with "= B" and "= H" beside it in her hand (15 units): plate one: a jalebi with two loops, a laddu, a kaju katli; plate two: an achu murukku with five petal holes, a jalebi with three loops.
  - Six plates (two columns of three, each 112x86, y 140-410), numbered 1 to 6 in her hand (13 units) at each plate's top left. Sweets, each about 34 units: **jalebi**, an orange coil (#e3a23b, stroke 4) making k closed loops, each loop clearly open in the middle; **achu murukku**, a golden rosette (#d9a441) with n round holes (r 4.5) one per petal; **laddu**, a yellow ball with a few dots; **kaju katli**, a pale diamond with a silver-leaf corner. Contents:

    | plate | sweets | holes | letter |
    |---|---|---|---|
    | 1 | rosette 6, jalebi 3, jalebi 2, kaju katli | 11 | K |
    | 2 | rosette 6, rosette 5, jalebi 4, jalebi 3, jalebi 3 | 21 | U |
    | 3 | rosette 5, rosette 4, jalebi 4, laddu | 13 | M |
    | 4 | rosette of five petals with **one petal snapped at the rim** (its hole broken open into a C; the broken crumb beside it), jalebi 4, jalebi 3 | 11 | K |
    | 5 | rosette 6, rosette 6, jalebi 4, jalebi 3, jalebi 2 | 21 | U |
    | 6 | jalebi 4, jalebi 4, jalebi 3, jalebi 2, kaju katli | 13 | M |

  - Herrings around the card: a milk card with dates ticked; a calendar sheet "THU - KANNU 7 AM"; a temple magnet; Paati's BP file in its plastic sleeve (it matters in Chapter 4); a takeaway menu with prices.
- **Answer format** `_ _ _ _ _ _`.
- **Rule line** none (the worked plates are the rule).
- **Deduction chain**
  1. *Mapping.* The worked plates are worth letters: B and H, the 2nd and 8th of the alphabet.
  2. *What is worth 2 on plate one?* Not the sweets (three of them). The jalebi's two loops. Then plate two: five petal holes and three loops, 8. Laddus and kaju katli have no holes. Every sweet is worth its holes.
  3. *Count each plate:* 11, 21, 13, 11, 21, 13.
  4. *Twist.* Plate 4's rosette has five petals but one has snapped open: four holes. Counted by petals it is 12 (L) and the word breaks: KUMLUM.
  5. *Read:* K U M K U M.
- **Answer** `KUMKUM`.
- **Proof** (check): the hole rule fits both worked plates and counting sweets does not; totals 11 21 13 11 21 13; the snapped petal counted whole gives KUMLUM; every fixed value per kind of sweet that fits the worked plates reads a non-word (JPPHPB, IPQHPA...); at most five sweets a plate, at most six holes a sweet.
- **Shortcut check.** There are no letters on the plates (the only letters on the card are the worked B and H), so there is no pool to anagram, nothing to read in order and no initials; KUMKUM is not in the story before the riddle (the kumkum box is first named after it).
- **Trick.** Values from shapes, summed to letters: infer what a sweet is worth from two worked examples (like A Key Clue's notches).
- **Hints** (1) "B and H. Where are they in the alphabet?" (2) "Plate one has three sweets and is worth 2. What on it comes in twos?" (3) "Count holes: jalebi loops and rosette petals. Laddus and kaju katli have none." (4) "Look very closely at plate 4." (5) "Plate 1 is 11: K."
- **Gives** `kumkum` · The kumkum box · KEY GONE (detail: the tin key's brass hook is bare; whoever opened the tin knew where the key lived, and got kumkum on their fingers).

## 3. `slippers`: "Tuesday, 6:00" (Chapter 2)

- **Story beat.** Divya shows her page (@onelinekolam): the 6:00 photos from Monday, Tuesday and today, shot from the old phone taped to her window grille, upstairs, above the door. Her followers argue underneath. Selvam: "Her line goes round whatever's on the step. Always." The true comments spell EMPTY: the corner was empty when today's line went down, so her slippers were gone first. On the way the player learns that the safety pin is on Paati's **left** slipper (which makes the nurse's "one slipper, the right" point at the pinned one, later, in a car).
- **Scene** `slippers_scene`, 300x540, a phone screen (#12121a frame, page #fbf6ef).
  - Header y 0-24: "@onelinekolam" (13) and a small kolam avatar.
  - Three photos in a row (y 28-128), each 92x92 with a caption under it (13): "MON 6:00", "TUE 6:00", "THU 6:00". Each shows the step from above with the **door side at the bottom** (the brass threshold strip along each photo's bottom edge) and the gate at the top. Monday and Tuesday: a one-line kolam whose line bends round Paati's blue rubber slippers in the bottom-right corner, the pair side by side, toes pointing down at the threshold (towards the camera), a safety pin through the strap of the **right-hand slipper as seen**. Today: the two-loop doorstep kolam, its line running straight across the bare bottom-right corner.
  - Three zoom insets (y 134-226), loupes r 44 under each photo with a leader line to its bottom-right corner, captions "MON corner", "TUE corner", "THU corner": the slippers large (each 30 long), the toes clearly towards the threshold strip, the pin plain on the right-hand one, the flour line curving round them; today's loupe shows the line straight through the empty corner.
  - Nine comments (y 236-536), each a handle line (13, bold) over a text line (13), 33 units per entry:

    | # | handle | comment | true? |
    |---|---|---|---|
    | 1 | eshwar.k | Mon: her line bends round the slippers | yes |
    | 2 | anitha_r | Mon: the safety pin's on her right one | no |
    | 3 | meena.dots | Today: two loops. Not her one line | yes |
    | 4 | sundar.v | Today: her slippers are out as usual | no |
    | 5 | praveen_m | Today the line runs through their spot | yes |
    | 6 | rekha_s | Mon and today: same kolam, new angle | no |
    | 7 | tamil.kolam | Tue: round them again. Pin on her left | yes |
    | 8 | harini.v | Today's went down before she left | no |
    | 9 | yazhini | Corner was clear when today's went down | yes |

  - Herrings: like counts under each post (412, 388, 1.2k), the "300+ days" line in the page header, a heart icon, the avatars.
- **Answer format** `_ _ _ _ _`.
- **Rule line** none. Prompt: "Divya's page. Same phone, same minute, from her window above the door."
- **Deduction chain**
  1. *Mapping.* Every comment is a claim about the photos. Check each one.
  2. *The line's habit.* Monday and Tuesday: the line goes round the slippers. Today it runs straight through their corner, so nothing was there when it was drawn: #9 true, #8 false (the slippers went first).
  3. *Twist (perspective).* The camera looks down from above the door and the toes point at the door, at us. Stand where Paati stood stepping out of them: the slipper on the photo's right is her **left**. #2 false, #7 true. A rusher who takes the photo's right as her right reads EAMPY.
  4. *The rest is looking:* #1, #3, #5 true; #4, #6 false.
  5. *Read the true commenters' first letters:* E M P T Y.
- **Answer** `EMPTY`.
- **Proof** (check): verdicts TFTFTFTFT; photo-right-as-her-right gives EAMPY; believing the lane's "left at dawn" (flipping #8, #9) gives EMPTH; every comment fits a line at 13 units; the pinned slipper is her left.
- **Shortcut check.** The nine initials (EAMSPRTHY) make 75 five-letter words; in order they hide EARTH as well as EMPTY, so the initials do not single it out; read straight they are not a word; EMPTY is not in the story before the riddle (the after-text of `sweets` says "Nothing hangs on it", not "empty").
- **Trick.** Judge the claims: true or false against the photos, with a perspective twist.
- **Hints** (1) "Every comment is a claim you can check in the photos. Some are wrong." (2) "On Monday and Tuesday the line goes round the slippers. What does it do today?" (3) "Which way do the slippers' toes point? Stand where Paati stood when she stepped out of them." (4) "The pin is on her left slipper. Five comments are true: read their first letters." (5) "What the corner was."
- **Gives** `gone_before_dawn` · Divya's photos · GONE BEFORE DAWN (tile: Paati's left slipper, toe up, the pin through its strap).

## 4. `notes`: "Who did Paati owe?" (Chapter 2)

- **Story beat.** Paati keeps what she owes on the back page of the chit book, so Divya can't read it. Divya opens the book on the cane stool, beside the old beige landline. The back page is four lines of numbers that are not amounts: key presses, the way people once texted. The first line says PAY THE ARTIST; the others RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Selvam goes red.
- **Scene** `notes_scene`, 300x420, day panel, accent turmeric.
  - Top left (x 14-150, y 14-150): the cane stool (#e3a23b) with the beige landline (#f0e2cc), handset on its cradle, its keypad small; a leader line to a **zoom inset** (rounded box x 156-292, y 10-158, outline 3) showing the keypad large: twelve keys in four rows, each key a rounded square 40x30 with its numeral (15 units) and letters under it (13 units): `1` / `2 ABC` / `3 DEF` // `4 GHI` / `5 JKL` / `6 MNO` // `7 PRS` / `8 TUV` / `9 WXY` // `*` / `0` / `#`. No Q, no Z anywhere.
  - Bottom (x 14-286, y 170-410): the chit book open at its ruled back page. Four lines in Paati's blue ink (13 units, digits joined by short dashes, words separated by a wide gap):
    1. `7-2-999   8-44-33   2-77-8-444-777-8`
    2. `77-2-888-444   66-666   222-2-77`
    3. `3-444-888-999-2   66-666-8   222-2`
    4. `66-444-555-2-777   333-33-33-777`
  - On the facing page (a herring): a column of chit amounts "Month 9 · 2,500 x 12 = 30,000" and dates (they use 0 and 1, which the back page never does); Paati's reading glasses; a pencil stub.
- **Answer format** `_ _ _ _ _ _`.
- **Rule line** none. Prompt: "Who did Paati owe?"
- **Deduction chain**
  1. *The tell.* The back page uses only 2 to 9, never 0 or 1, and repeats a digit at most three times in a group: these are keys pressed, one letter per group.
  2. *Mapping.* The keypad beside the book: the digit is the key, the number of presses the letter on it. 7 is P, 2 is A, 999 is Y: PAY.
  3. *Twist.* This is an old keypad: 7 is P R S, 9 is W X Y. Your own phone's 7 is P Q R S, which turns 77 into Q: PAY THE AQTIRT, RAVI into QAVI.
  4. *Read:* PAY THE ARTIST. (And RAVI NO CAR, DIVYA NOT CA, NILAS FEES, which the ink reads aloud.)
  5. *Who did she owe?* The artist.
- **Answer** `ARTIST`.
- **Proof** (check): every letter of the notes is on the old keypad; the page decodes to the four notes; with a phone-today keypad the PAY line reads AQTIRT; the page uses only keys 2-9, at most three presses a group.
- **Shortcut check.** The page shows digits only; the only letters in the scene are the keypad's 24, which make 2,473 six-letter words; ARTIST is not in the story before the riddle and is not a name, so the six boxes no longer point at SELVAM.
- **Trick.** Key presses decoded with the phone in the picture (multi-tap on an old keypad).
- **Hints** (1) "Which digits does she use, and how many times in a row?" (2) "She typed it, the old way. The phone is right beside the book." (3) "Use the keys in the picture, not the ones on your phone. Count the 7s." (4) "The first line is PAY THE ..." (5) "Six letters. Someone who makes pictures."
- **Gives** `paatis_notes` · Paati's notebook · PAY THE ARTIST (detail: her page also says RAVI NO CAR, DIVYA NOT CA, NILAS FEES).

## 5. `practice`: "Selvam's pages" (Chapter 3)

- **Story beat.** Selvam: "Look at my pages. They came loose in the shed. Then look at her page." He plans every kolam the night before; Divya's page has posted Paati's kolam at 6:00 every morning. Matched, Saturday to Wednesday, every post is one of his plans: the page has been posting a milk boy. The letters he pencils on each plan, in date order, spell their private joke: GHOST. Thursday's plan is one line, and was never drawn: today's two loops match nothing of his.
- **Scene** `practice_scene`, 300x500, day panel, accent turmeric.
  - Top (y 8-200): Divya's phone (#12121a frame) showing her page grid, six square posts in two rows of three, each 88x88 with a caption under it (13): "SAT 6:00", "SUN 6:00", "MON 6:00" / "TUE 6:00", "WED 6:00", "THU 6:00". Each post is the step from her window: grey slabs, the brass threshold strip along the photo's **bottom** edge, a white flour kolam on 3x4 dots; THU shows the two-loop doorstep kolam. Like counts and a heart under each (herrings).
  - Bottom (y 210-500): the shed floor (#8a7a66) among blue milk crates, and Selvam's seven loose pages (each 86x86, cream, set at most 5 degrees askew), in pencil: a 3x4-dot sikku kolam (same drawing key as `kolam`), the word "DOOR" printed along the page's **top** edge (13 units), and one small pencil capital in the bottom-right corner (13 units). As they lie, left to right, top to bottom:

    | floor position | letter | H joints | V joints |
    |---|---|---|---|
    | 1 | T | `X|X/|X|/X|X` | `XXX|/|XXX` |
    | 2 | R | `XXX/X|X/XXX` | `XXXX/XXX|` |
    | 3 | O | `XXX/XXX/=XX` | `XXXX/X=|X` |
    | 4 | G | `=|X/XXX/X|=` | `=XXX/XXX=` |
    | 5 | E (headed "THU" in his small capitals) | `XXX/|XX/XXX` | `|XXX/X==X` |
    | 6 | H | `XX=/XXX/XXX` | `X|=X/XXXX` |
    | 7 | S | `XX|/X=X/|XX` | `X==X/X==X` |

    The posts show these plans **turned a half turn** (as the window sees the step): SAT = G, SUN = H, MON = O, TUE = S, WED = T. G, S and T look the same either way up; O is exactly H turned round.
  - Herrings: a pencil, flour on a page corner, his cycle key on a ring, a crate's printed number.
- **Answer format** `_ _ _ _ _`.
- **Rule line** none. Prompt: Selvam: "Look at my pages. Then look at her page."
- **Deduction chain**
  1. *Mapping.* Divya's posts and Selvam's plans are the same kolams.
  2. *Twist.* He plans standing in the lane, door ahead of him (DOOR at the top of his page); her phone looks down from above the door (threshold at the bottom of her photos). Turn one set upside down before comparing. Compared as they are, SUN and MON swap (O is H turned round) and the word breaks: GOHST.
  3. *Match:* SAT G, SUN H, MON O, TUE S, WED T. Thursday's plan (E) matches nothing; today's post matches no plan.
  4. *Read in date order:* G H O S T.
- **Answer** `GHOST`.
- **Proof** (check): all seven plans are one line; turned the right way each dated post matches exactly one plan; today's post matches none; the THU plan is one line and unposted; unturned matching reads GOHST; the trap pair is an exact half-turn pair and the other three posted plans are half-turn symmetric.
- **Shortcut check.** The seven letters (TROGEHS) make 10 five-letter words (ETHOS, GHOST, GORES, HORSE, OGRES, OTHER...); the floor order hides no five-letter word; GHOST is not in the story before the riddle.
- **Trick.** Match drawings to photos (under a half turn), then read in date order.
- **Hints** (1) "Some of her posts are some of his pages." (2) "Where's the door in his drawings? Where's the door in her photos?" (3) "Turn one of them upside down before you compare." (4) "Saturday's post is his page with the G. Read his letters in date order." (5) "Five letters. What he is to her page."
- **Gives** `not_selvam` · Selvam's book · NOT SELVAM'S HAND.

## 6. `cake`: "Surprise tomorrow" (Chapter 3), kept, two fixes

- **Story beat.** Ravi's message to the family last night with **two** photos: the cake on the table, then the box shut. "Cake in fridge. Surprise tomorrow. Don't tell Amma." He says the line just died while he was sending them. The phone's cord runs out of the picture towards the camera; the switched-off TV is a black mirror of the wall behind him.
- **Fixes.** (a) The clock is now drawn large in a zoom inset with all 60 minute ticks. (b) The plug step is necessary: one photo has the plug in, the other has it on the floor, so the answer is the time of the second photo, and the first photo's clock (9:21) is a trap.
- **Scene** `cake_scene`, 300x470, night panel (walls #3a3354, lamp halo gold).
  - Chat bubble (top, x 14-286, y 8-58): "Ravi Mama" (13, bold), "Cake in fridge. Surprise tomorrow. Don't tell Amma." (13), "9:38 pm" (13).
  - **Photo A** (x 0-300, y 66-262): the hall: the cane stool with the beige landline, handset on its cradle, its grey cord coiling then running down and out of the photo's bottom edge at x 150; the table with the open cake ("HAPPY 75 AMMA" in icing); the TV (screen x 182-292, y 90-196, #12121a) whose reflection (flat #3d2230 and #7b8794) shows the wall behind the camera, left-right reversed: a round clock and below it a switchboard of four sockets with the landline's plug **in** the fourth. Zoom inset (framed box x 8-128, y 74-174, leader to the TV) showing that clock large (r 40, all 60 minute ticks, numerals mirrored: 12 top, 6 bottom, the **3 on the left and the 9 on the right, each drawn reversed**), hour hand (width 5, length 22) at 79.5 degrees clockwise from 12, minute hand (width 3.5, length 34) at 234 degrees (2:39 as drawn), and under it the switchboard large, plug in.
  - **Photo B** (x 0-300, y 270-466): the same corner a few minutes later: the cake box shut, a bakery sticker "BAKED 9:12 PM" (13) on its side; the landline's cord again out of the bottom edge; the TV reflection: the fourth socket **empty**, the plug lying on the floor under it with its grey cord. Zoom inset (x 8-128, y 278-378) with the clock (hour 73.5 degrees, minute 162 degrees: 2:27 as drawn) and the empty socket and the plug on the floor.
  - Herrings: Paati's weekly pill box (WED PM still full), the TV remote, slippers by the door, the fridge edge, the lamp.
- **Answer format** `_ : _ _` (keys 0-9).
- **Rule line** none. Prompt: "Ravi says the line died by itself while he was sending these. By what time was it already dead?"
- **Deduction chain**
  1. *The cord* leaves both photos towards the camera: the socket is on the wall behind Ravi.
  2. *Mapping.* The black TV reflects that wall: a switchboard and a clock.
  3. *The plug.* Photo A: in. Photo B: on the floor. The line was pulled between the two photos, and was dead by photo B.
  4. *Twist.* The clocks are mirror images (the 3 is on the left). As drawn they read 2:39 and 2:27; flipped back, 9:21 and 9:33.
  5. *Not 9:38* (when he sent them), *not 9:12* (the box sticker), *not 9:21* (the plug was still in): 9:33.
- **Answer** `933` (typed as 9:33).
- **Proof** (check): both clocks read as believable times as drawn (2:39, 2:27) and flip to consistent times (9:21, 9:33); exactly one photo has the plug out; the photos fall between the sticker and the message, in order; every tempting time differs from the answer.
- **Shortcut check.** Times drawn in the scene: 2:39 and 2:27 (in the TV), 9:38, 9:12; 9:33 appears nowhere and is not in the story before the riddle.
- **Trick.** Reflection: read mirrored clocks in a black TV, and pick the photo by the plug.
- **Hints** (1) "Follow the phone's cord. Where is its socket?" (2) "A switched-off TV is a black mirror." (3) "Compare the switchboard in the two photos." (4) "That clock is in a mirror: its 3 is on the left." (5) "The photo with the plug on the floor."
- **Gives** `line_pulled` · Ravi's cake photo · LINE PULLED 9:33.

## 7. `wardcall`: "Who rang?" (Chapter 4), unchanged

The cracked caller ID, exactly as `docs/puzzles-v5.md` section 7 (scene `wardcall_scene`, 300x360; format `04362 + 6 digits`; keys 0-9; answer `156903`; six hints). The old landline's keypad in this scene must match `notes` (7 PRS, 9 WXY, no Q or Z). Gives `ward7` · WARD 7 and `attender_stub` · ATTENDER STUB; the stub in the nurse's photo and on its tile carries the bottom halves of four handwritten capitals along its zigzag top edge (glyphs in the check).

- **Shortcut check.** Trusting only the lit bars leaves 840 numbers; the answer is not one of the BP file's printed numbers (152414, 152467) and is not in the story.
- **Trick.** Calibrate a faulty display from digits you already know (the code on the BP file, the time on the wall clock). Twist: the crack makes two pieces with different dead bars.

## 8. `tracker`: "The financier's box" (Chapter 4)

- **Story beat.** Murugan's financier fitted a box to his auto. The free app shows only how far the auto was from the station stand (a ping every two minutes) and a road map with the lodges' signboards and milestones. Read where he stopped: pilgrims' lodges, station to Swamimalai, and never Paati's lane or the Thanjavur road.
- **Scene** `tracker_scene`, 300x520, a phone (#12121a frame) showing the app.
  - Header (y 0-34): "LAST NIGHT · 23:38-01:14 · PING EVERY 2 MIN" (13), and "DISTANCE FROM THE STATION STAND (km)" (13).
  - **The chart**, in two rows (row 1 y 40-150: pings 1-25, 23:38-00:26; row 2 y 156-266: pings 26-49, 00:28-01:14). Each row: x 26-290, gridlines at 0-6 km labelled at the left (13 units), time labels at each row's ends (13), one ping dot (r 2.5) every 11 units joined by a line (2). The 49 distances: `0 1 2 2 3 4 4 4 3 2 1 0 1 2 3 3 2 3 4 4 4 4 3 2 1 | 1 1 0 1 2 3 3 2 1 0 1 2 3 4 4 4 3 2 3 4 5 5 6 6`. App legend under the chart (13): "● ping · ●● stop".
  - **The map** (y 272-516): flat town colours. The station stand (an auto under a platform roof) at (196, 392). Four roads, each with milestone stones every km (small white stones, "1 km", "2 km"... 13 units) and lodge signboards (a box with a bed icon and a name, 13 units), names alternating above and below the road:
    - North road (up): PALANI 1 km, APSARA 2, VIJAY 3, SRIRAM 4.
    - West road (left): MURALI 1 km; at 2 km **a fork** (a milestone "2 km · FORK"): the upper branch "RIVER ROAD" with ELITE 3, KAMAL 4; the lower branch "SWAMIMALAI ROAD" with a bare 3 km stone, DURGA 4, ASHOK 5, and the **SWAMIMALAI STAND** (a gopuram outline) at 6.
    - East road (right): ANBU 1 km; at 2 km "KULAKKARAI ST" turns off (a kolam-dot marker: Paati's lane).
    - South road (down): MANI 1 km, RAJA 2, then an arrow "THANJAVUR 40 km".
  - Herring below the map: "Fuel 38%".
- **Answer format** `_ _ _ _ _ _ _ _`.
- **Rule line** (the app's legend, in the scene) "● ping · ●● stop". Prompt: Murugan: "It knows where I've been better than my wife does."
- **Deduction chain**
  1. *Mapping.* A stop (two or more pings at one distance) sits at a milestone; its height says how many km from the station.
  2. *Most distances fit two or three lodges* (2 km: APSARA, RAJA; 3: VIJAY, ELITE; 4: SRIRAM, DURGA, KAMAL; 1: four). Only 5 km is one lodge.
  3. *Twist: the dips.* Between two stops the line goes down to where their roads meet: back to 0 means through the station, down to 2 means through the west-road fork, no dip means the same road. Stop 1 (2 km) then stop 2 (4 km) with no dip: one road with both, the north road (APSARA, SRIRAM). Down to 0, up to 3: not VIJAY (same road as SRIRAM, no need to pass the station), so ELITE. Down to 2 (the fork), up to 4: the other branch, DURGA. Straight down to 1 with no dip: MURALI, on the same road. Through 0, up to 3: VIJAY. Through 0, up to 4: DURGA or KAMAL (not SRIRAM, which is on VIJAY's road). Down to 2 (the fork), up to 5: ASHOK, the only 5 km lodge, on the Swamimalai road; so the 4 km stop before it was on the other branch, KAMAL. Then parked at the Swamimalai stand.
  4. *First letters* (ASEDMVKA) are nonsense. The pings at each stop, 2 3 2 4 3 2 3 2, pick the letter: APSARA 2nd P, SRIRAM 3rd I, ELITE 2nd L, DURGA 4th G, MURALI 3rd R, VIJAY 2nd I, KAMAL 3rd M, ASHOK 2nd S.
  5. *Read:* PILGRIMS. Never the east road (Kulakkarai St) or the Thanjavur road; the line never passes 6 km.
- **Answer** `PILGRIMS`.
- **Proof** (check): the stops and dips fit exactly one run of lodges; the chart never passes 6 km and moves at most 1 km a ping; of the 864 readings by distance alone, the only word is PILGRIMS; first letters give ASEDMVKA; the route never touches the east or south roads; the night's run is 34 km (the auto's trip meter in the meta).
- **Shortcut check.** The signboards' letters make 2,290 eight-letter words; the lodges' first letters (PAVSMDAEKAMR) cannot make PILGRIMS at all; PILGRIM(S) is not in the story before the riddle (the app no longer says "Stops: lodges", and no parked "P" pin gives the endpoint away).
- **Trick.** Read a distance graph against a road map: heights are milestones, dips are where roads part; a count (pings) picks a letter.
- **Hints** (1) "Flat stretches are stops. Their height is a milestone on the map." (2) "Several lodges share each distance. Between two stops, how low does the line go? That's where their roads meet." (3) "The first two stops, 2 km then 4 km, have no dip between them: the same road." (4) "First letters make nonsense. How many pings at each stop? Take that letter of the name." (5) "APSARA, two pings: P."
- **Gives** `swamimalai` · Murugan's tracker · MURUGAN AT SWAMIMALAI (detail: his auto never entered the lane or the Thanjavur road; 34 km all night; tile: the chart and map, ending at the gopuram, with the "THANJAVUR 40 km" arrow).

## 9. `timelapse`: "Night session" (Chapter 5), kept, one fix

As `docs/puzzles-v5.md` section 9 (seven 300x220 stills as panels, tap to enlarge; four one-way things, each still showing two and blocking two; screens S G D R N E I; format `_ _ _ _ _ _`; answer `DESIGN`), with one change.

- **Fix: date the odd still by the moon, not the banner.** The window is re-cropped so the banner (which hangs lower, gate to neem) is out of every still. In the window's top-left pane, in the same place in every still, sits the moon (r 7, light ink #f3e9dc on the sky #2a2440): in last night's six a fat, nearly full moon (lit on the right, a thin dark crescent on its left); in still 4, a **half** moon (straight edge, lit right half). Still 4 also has Jaya's grey hatchback under the neem, as any normal night; the six show the road under the neem empty. Everything else as v5.
- **Deduction chain** (1) seven stills, six letters: one doesn't belong; (2) *twist:* six share one moon, the seventh's is half: another night (and it fits the coil-and-coffee chain perfectly, so nothing else rules it out); (3)-(5) sketch 2, 6, 11; battery 3, 2, 1; coil three turns, two, half: 3, 6, 1, 7, 2, 5; (6) the screens: D E S I G N.
- **Proof** (check): six stills share the moon, the odd one has the car; the six have one order; Monday's still also fits the chain; dropping any still, the only word ever is DESIGN by dropping still 4; each still shows two things; the moon is in the same pane in all six, so it never orders them.
- **Shortcut check.** The seven screen letters anagram to fifteen words (DESIGN, SIGNED, RESIGN, SINGER, RIDGES...), so anagramming does not decide it; the stills as shown read SGDRNEI; DESIGN is not in the story before the riddle (Ravi's accusation no longer says "design school").
- **Trick.** One-way changes order the stills; the moon dates the odd one.
- **Hints** (1) "Seven stills, six letters. One of these isn't from last night." (2) "Look at the sky." (3) "Each still shows two of four things: the sketchbook, the battery, the coil, the coffee. Order the stills that share one, then link the groups." (4) "Sketchbook: 2, 6, 11 strokes. Battery: 3, 2, 1 bars. The fullest sketch shares a still with the fullest battery." (5) "Coil: three turns, two, half. Now read the letter on each screen, in order." (6) "The first screen shows D, the last shows N."
- **Gives** `divya_home` · Divya's timelapse · DIVYA HOME (the six stills show the road under the neem empty, 11:30 to 1:30).

## 10. `whose_hand`: "Whose hand?" (the meta, the final banger)

- **Story beat.** 9:50, police at the end of the lane, Ravi about to take the blame. Everything since 6:40 is on the table.
- **Type** `riddle` with a `board` first step (`snap: false`, `checkOnlyAtEnd: true`) and `final: { format: '_ _ _ _', answer: 'JAYA', reveal: 'car_reveal' }`.
- **The board.** The seven minute-one and story cards (each 300x220, two across on wide screens): `bus_stand`, `lane_chat`, `tank_lane`, `doorstep`, `chit_notice`, `car_interior` (was `jaya_car`) and `midnight_status` (was `jaya_status`); under them a tray of all ten pieces (120x120 tiles). Drag a piece onto any detail; while held, two buttons (or a two-finger twist) turn it a quarter. Dropped pieces stay where they land, at the turn they were dropped; nothing snaps, nothing slides back, nothing sounds. A **Check** button under the tray. A failed Check shows "Not yet." and nothing else. A passing Check locks the board and opens the close-up.
- **New details in the art** (added to the minute-one cards; every detail at the same contrast, nothing highlighted):
  - `bus_stand`: the auto's black fare meter on its stalk by the driver's seat, display "TRIP 34.0" (13 units) (`auto_meter` 140, 60, 44, 40).
  - `car_interior`: a red kumkum smudge on the gear knob (`gear_knob` 118, 166, 44, 44); the dashboard cluster's trip meter "TRIP A 81.6 km" (`trip_meter` 180, 54, 66, 40); the passenger seat keeps its coiled stethoscope and cloth bag (`passenger_seat`, now a home).
- **The homes** (one detail each; turns where the picture needs them; everything else anywhere is wrong):

| piece | home | turn | why it is the only fit |
|---|---|---|---|
| `two_loops` | `car_interior.sticker` | 1 or 3 | The dashboard sticker is the doorstep kolam stuck sideways. Unturned the rings run the wrong diagonal. Other kolams: two rings side by side (`tank_lane` wall), four loops (`lane_chat` avatar), one line (`bus_stand` auto sticker), and the step itself (its own source). |
| `attender_stub` | `car_interior.slip` | 0 | The pale-green slip behind the sticker has a zigzag bottom edge and the top half of a lotus; the stub's zigzag and lower half close it. Other torn edges: the bus ticket (half a bus wheel), the chit strips (straight), the fare book (torn by hand). |
| `gone_before_dawn` | `car_interior.footwell` | 3 | The nurse: one slipper, the right; "the other must be in whatever brought her". The pinned left slipper lies in the passenger footwell, toe left. |
| `divya_home` | `midnight_status.status_car` | any | A "midnight" photo of the car under the neem, while Divya's window had that spot empty 11:30-1:30. The 6:50 am car in `tank_lane` does not contradict it (she was back by 4:05). |
| `kumkum` | `car_interior.gear_knob` | any | Whoever took the tin key from the kumkum box had kumkum on their fingers. The decoy hook: the mirror hook with jasmine (not bare). |
| `paatis_notes` | `car_interior.passenger_seat` | any | NILAS FEES: the stethoscope is Nila's first year of medicine. |
| `ward7` | `car_interior.trip_meter` | any | Ward 7 is in Thanjavur, 40 km (the tracker map's arrow): there and back is the car's 81.6 km. |
| `swamimalai` | `bus_stand.auto_meter` | any | Murugan's tracked night run was 34 km: the auto's trip meter. It never went to Thanjavur. |
| `not_selvam` | `doorstep.step_kolam` | any | This morning's doorstep kolam was not Selvam's hand. |
| `line_pulled` | none: stays in the tray | | True, but nothing on these pictures. Placing it anywhere fails the Check. |

- **The close-up** (`car_reveal`, opens on a passing Check): the dashboard, the sticker lifted at one corner, the stub joined to the slip so the lotus is whole and "ATTENDER PASS / FEMALE WARD 7" reads across them; a zoom inset (200x90) of the name the attender wrote across the perforation: on the slip the top three rows of four 5x7 capitals, on the stub the bottom four (`FONT` in the check). Then the ANSWER slot.
- **Deduction chain**
  1. *Pieces explain details.* Each piece is evidence about one thing in the morning's pictures; one piece (LINE PULLED) explains nothing there.
  2. *The car.* The nurse's "whatever brought her" sends the slipper to the only car in the lane, turned toe-left. Then everything else in that car: the sideways sticker (TWO LOOPS, turned a quarter, with NOT SELVAM'S HAND on the step), the slip (the stub), the kumkum (KEY GONE), the stethoscope (NILAS FEES), the trip meter (WARD 7 plus the tracker's 40 km).
  3. *The alibis.* The auto's 34 km is the tracker's night (MURUGAN AT SWAMIMALAI). The midnight status shows the car where Divya's window saw an empty road (DIVYA HOME).
  4. *Twist.* Check gives no detail, so every placement must be argued, not tried; a rusher who puts every piece somewhere fails on LINE PULLED, and one who drops the kolam or slipper unturned fails too.
  5. *The extraction.* In the close-up the attender's name runs across the tear. The stub alone is the register's "scrawl" (8 readings: J, A/H, T/Y, A/H); the slip alone 18. Joined: J A Y A.
- **Answer** `JAYA`.
- **Answer data for the engine.** One hash of the sorted placements, turns normalised (two_loops mod 2 stored as 1; slipper 3; slip 0; every other piece's turn ignored, stored as 0), `line_pulled` absent: `attender_stub@car_interior.slip:0|divya_home@midnight_status.status_car:0|gone_before_dawn@car_interior.footwell:3|kumkum@car_interior.gear_knob:0|not_selvam@doorstep.step_kolam:0|paatis_notes@car_interior.passenger_seat:0|swamimalai@bus_stand.auto_meter:0|two_loops@car_interior.sticker:1|ward7@car_interior.trip_meter:0`. Then the final answer's hash as usual.
- **Proof** (check): nine pieces have a home, LINE PULLED none; each placed piece has exactly one home detail; the kolam fits only at turns 1 and 3, the slipper only at 3; the 6:50 am car does not take the timelapse; the placed pieces come from eight of the nine feeder riddles; about 1.3 x 10^21 possible boards and a failed Check names nothing; no card, detail or piece id contains JAYA; joined across the tear each letter has one reading; stub alone 8 readings, slip alone 18, and the stub's halves are not RAVI's.
- **Shortcut check.** The four-box slot opens only after the board passes; three cast names have four letters (JAYA, RAVI, NILA); no id names her; the slip on the minute-one card is too small to read (the halves are only legible in the close-up).
- **Trick.** An evidence board checked only at the end, then a name joined across a tear.
- **Hints** (1) "Most of your pieces explain one thing you saw this morning. One explains nothing in these pictures." (2) "The nurse said the other slipper is in whatever brought her. Start in the only car in the lane." (3) "Two vehicles have trip meters. Which pieces know how far each one went?" (4) "Divya's empty road against the midnight photo. Then everything else in that car: the sticker, the slip, the smudge, the seat." (5) "Once the board takes it: the name was written across the tear. Join the halves."
- **Gives** the finale.

## 11. Uncertain, worth playtesting

- **Tracker** is the longest feeder (about 7 minutes): reading 49 pings in two rows on a phone. If the panel finds it heavy, drop the ping-count extraction and read initials from a richer decoy set (the check would need the initials shortcut re-run).
- **Kolam tracing** of nine small kolams relies on clean drawing of `|` and `=` joints at a 22-unit dot pitch; an art proof at 340px should be checked before the panel.
- **Practice** depends on players accepting "turn the phone upside down"; hint 2 points at the door labels.
- **The meta's Check** with no feedback could frustrate; if testers stall, a softer option is "Not yet: N pieces are where they belong" after three failed Checks (this would weaken the no-brute-force rule; not built).
