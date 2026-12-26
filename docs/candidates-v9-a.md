# TWO LOOPS v9: candidates, designer A (kolam, sweets, slippers)

Senior puzzle designer A, Dec 26, 2026. This doc covers three slots: `kolam` (Chapter 1, the doorstep), `sweets` (Chapter 1, Paati's fridge card) and `slippers` (Chapter 2, the 6:00 photos). Each slot has three candidates, each with a different trick, and one pick.

**Proof:** `npx tsx tools/puzzle-checks/v9-a.ts`, run from the repo root. It ends with ALL CHECKS PASS. For every candidate the script:

- holds the scene's clue values as data and runs the deduction;
- proves the answer is the only one the scene allows;
- shows that each rushed reading stops the player. Stopping means one of two things: the reading is gibberish at least two edits away from every dictionary word (substitute, insert or delete), or the result is plainly impossible (12 letters for 6 boxes, a letter past the end of a word, a tick on another line);
- runs the v9 shortcut checks: (a) an anagram of the visible letters doesn't single out the answer; (b) the answer isn't in the story before the riddle and isn't a cast name; (c) no visible ordering of the letters gives the answer or hides it as the only word; (d) the true/false or chosen/not-chosen pattern isn't regular.

**Unchanged in every candidate:** the puzzle id, the story beat, and the piece id and label (`two_loops` / The doorstep kolam, `kumkum` / The kumkum box, `gone_before_dawn` / Divya's photos). All three picks keep their v8 answers (FRIDGE, KUMKUM, EMPTY), so the piece values don't change.

**Tricks owned elsewhere, avoided here:** reflection or a view flip (cake), calibrating a faulty display (wardcall), and ordering by one-way change (timelapse). None of the nine candidates uses a camera flip or a left/right reversal.

## Picks at a glance

| slot | pick | trick | twist that stops a rusher | answer | min |
|---|---|---|---|---|---|
| kolam | **K1 Her line** | follow one line and read its letters in the order you pass them | the slate kolam secretly has two lines; hers comes home after six letters | FRIDGE | 4-5 |
| sweets | **S1 The laddu pyramids** | count what you can't see | the stacks hide laddus behind the front ones, and two pyramids have lost their top laddu | KUMKUM | 4-5 |
| slippers | **L1 What the line went round** | negative space: the line remembers what was on the step when it was drawn | the photo shows six o'clock; the line shows drawing time (a cat that has left; milk lying on top) | EMPTY | 5 |

---

# Slot 1: `kolam`, "The doorstep" (Chapter 1)

Every candidate keeps today's two-loop doorstep below the slate, with tiles unchanged (r1 `SE EW SW .` / r2 `NS SE X SW` / r3 `NE X NW NS` / r4 `. NE EW NW`), and gives `two_loops`. In every candidate the slate teaches the one-line rule, and the letter order comes only from tracing. No visible attribute gives the order: not position, dots, size, bounces or crossings. Each candidate uses one kolam of at most 3x4 dots, or several smaller ones.

**Drawing key for sikku kolams (all three candidates).** Dots in a grid. The line makes four arcs round every dot. At each joint between two neighbouring dots, the line does one of three things:

- **X**: the two strands cross diagonally;
- **|**: the strands curve back round their own dots, like `)(`;
- **=**: the strands run from one dot to the other above and below the gap, without crossing.

Round the outside, the line wraps each outer dot with one **cap**. Caps are named T0-T3 (top, left to right), R0-R2 (right, top to bottom), B0-B3 (bottom, left to right) and L0-L2 (left, top to bottom). `H` lists the joints between left-right neighbours, row by row. `V` lists the joints between up-down neighbours, row by row.

## K1. "Her line" (PICK)

- **Trick.** Follow and read. Follow one line through a kolam and read the letters in the order you pass them.
- **Scene** `kolam_scene`, 300x520.
  - **Gate and slate.** Top (y 8-300): Paati's green gate bars, with the chalk slate (#2f3b36, rx 8) hung on them at x 10-290, y 16-292.
    - Header in chalk, 13 units: "Kannu - only mine." Signed "- P".
    - One sikku kolam on **3x4 dots**, pitch 44, centred at (150, 160): dots at x 84, 128, 172, 216 and y 116, 160, 204. Chalk stroke 3.
    - Joints: `H = =X= / X|X / XXX`, `V = XXXX / XXXX`. In words: the top row has a run-alongside, a crossing and a run-alongside; the middle row has a crossing, a bounce and a crossing; everything else crosses.
  - **Letters on the caps.** Twelve chalk letters (bold, 16 units) sit just outside the caps, each about 22 units out from its dot:
    - top: T0 **R**, T1 **F**, T2 **P**, T3 **S**;
    - right: R0 **U**, R1 **G**, R2 has no letter (see star below);
    - bottom: B0 **O**, B1 **T**, B2 **D**, B3 **E**;
    - left: L0 **I**, L1 **A**, L2 blank.
  - **Star.** On R2, the right-hand wrap of the bottom-right dot, Paati's chalk **star** (r 7), with a small arrowhead on the wrap pointing **up** (the way she set off).
  - **Doorstep.** Bottom (y 320-520): the step from above, door side at the bottom. 4x4 slabs at x 70-230, y 340-500. Today's two-loop kolam in rice flour, as in v8.
  - **Herrings:** Selvam's cycle wheel, a milk crate, two marigold petals on the step, the gate latch.
- **Player text.**
  - Rule line (Selvam, already in the story): "Paati's rule: one line, and back where it started. Where strands cross, you go straight on."
  - Format `_ _ _ _ _ _`.
- **Hints.**
  1. "Start at her star and go the way its arrow points."
  2. "Straight on at every crossing; round at every bounce. Note each letter as your line passes it."
  3. "Stop when you're back at the star. How many letters did her line pass?"
  4. "Six. The other six are on a second line. That one isn't hers."
  5. "F, R, I... Somewhere in the kitchen."
- **Solution.**
  1. "Only mine" plus the rule: Paati's line is the one closed line that starts at her star.
  2. Trace from the star upward, straight on through crossings. The line passes T1 F, T0 R, L0 I, B2 D, R1 G and B3 E, then comes home to the star.
  3. **Twist:** the line came home having passed only half the letters. The slate kolam is **two** lines. The other line (O P S U T A, and the blank L2) isn't hers, exactly as the step's second loop isn't. The answer is FRIDGE.
  4. Trace the step the same way: it is two loops (the piece).
- **Why only this.** The kolam is exactly two lines of seven caps each (checked). From the star, only the arrow's direction is drawn. The other line reads no word from any start in either direction.
- **Rushed readings (all stop):**
  - Assume one line: then all twelve letters are on it, which is 12 letters for 6 boxes.
  - Turn with the curve at crossings: GUSPFRIAOTDE, 12 letters.
  - Bounce at crossings: E.
  - Go against the arrow: EGDIRF.
  - Read round the edge from the star: GUSPFRIAOTDE.
- **Shortcuts (checked).**
  - (a) The 12 letters make **160** six-letter words (ADRIFT, ADROIT, ARGUED, DEPOTS...).
  - (c) FRIDGE isn't hidden in any visible order: the ring in both directions from all 14 starts, rows and columns, forwards and backwards.
  - Selection is no shortcut either. You only know which six letters are hers by tracing her line, and that same trace gives the order.
  - (b) FRIDGE isn't in the intro.
- **Est. 4-5 min.**
  - One large kolam replaces v8's nine small ones, with dots 44 apart; v8's cells were at 22.
  - Letters are 16 units.
  - Tracing a 3x4 kolam is about 24 arc-steps per line.
- **Why a casual Indian teen likes it.** The milk boy's rule becomes a finger-trace with a payoff. The moment the line snaps shut halfway ("wait, it came home already?") is a real aha. It also teaches, before the step does, that one drawing can hide two lines, so the doorstep's second loop lands as a recognition, not a lecture.
- **Story note** for the story owner. After-text: "She hid two lines in one kolam. Hers came home after six letters: FRIDGE. The other line was never hers." The slate header becomes "Kannu - only mine." without "fewest dots first", and the intro line quoting it changes to match.

## K2. "A line for a letter"

- **Trick.** Trace, count, pick. Count each kolam's lines; that count both orders the kolams and picks a letter from each word.
- **Scene.** The slate holds six small chalk kolams in a 2x3 layout. Each cell is 130x88 at y 40-300, dot pitch 18, with a chalk word under each kolam (13 units). Header: "Kannu - fewest lines first."

  | slate cell | word | dots | H | V | lines |
  |---|---|---|---|---|---|
  | row 1 left | SWING | 2x4 | `||X/||X` | `|XXX` | 5 |
  | row 1 right | TREE | 2x2 | `X/X` | `XX` | 2 |
  | row 2 left | TEMPLE | 3x4 | `|X|/XXX/X|X` | `|XX|/XXXX` | 6 |
  | row 2 right | FISH | 2x4 | `|||/XXX` | `XXXX` | 1 |
  | row 3 left | BIRD | 2x2 | `|/|` | `||` | 4 |
  | row 3 right | RAIN | 3x3 | all X | all X | 3 |

  The doorstep below is as in K1.
- **Player text.** The same rule line. Format `_ _ _ _ _ _`.
- **Hints.**
  1. "Count the lines in each kolam. Straight on at crossings."
  2. "FISH has three bounces and still only one line."
  3. "Put them in order, fewest lines first."
  4. "A kolam with n lines gives the n-th letter of its word."
  5. "FISH -> F, TREE -> R..."
- **Solution.**
  1. Count the lines: FISH 1, TREE 2, RAIN 3, BIRD 4, SWING 5, TEMPLE 6.
  2. Fewest lines first.
  3. Take the n-th letter of each word: F, R, I, D, G, E.
  4. **Twist:** bounces suggest more lines, but FISH has three bounces and only one line. Sorting by bounces or dots gives TRH??E or TIIH?E.
- **Rushed readings (all stop).**
  - First letters: FTRBST.
  - N-th letters in slate order: GREFDI.
  - Order by bounces: TRH??E, with letters past the end of words.
  - Order by dots: TIIH?E.
- **Shortcuts.** (a) The slate's letters make many six-letter words. (c) No visible order gives FRIDGE: slate, dots, bounces, crossings and word length were each checked, both as first letters and as the k-th letter of the k-th word.
- **Est. 6-7 min.** Six tracings.
- **Weakness.** The indexing step is admin, and the trick is closest to v8's trace-and-count, which scored 5.9.

## K3. "Mend her line"

- **Trick.** Repair by the rule. Rebuild rubbed-out joints using the one-line rule, then read from star to tick.
- **Scene.** One 3x4 kolam on the slate, the same geometry as K1, with joints `H = X|X / XXX / X|X` and `V = all X`.
  - **Smudges.** The slate's string has rubbed out three joints, drawn as grey chalk smudges (r 14): top row between dots 2-3, top row between dots 3-4, and right column between rows 1-2. Paati's key in the corner shows her only two joints: "X" and ")(".
  - **Letters:**
    - top: T0 N, T1 A, T2 F, T3 G;
    - right: R0 D, R1 R, R2 = star;
    - bottom: B0 E, B1 B, B2 I, B3 T;
    - left: L0 W, L1 L, L2 = tick.
  - **Star and tick.** The star on R2 has its arrow pointing up. A chalk tick sits on L2. Header: "Kannu - one line. From my star to my tick."
- **Hints.**
  1. "Each smudge hid a crossing or a bounce."
  2. "Only one way of drawing them back makes a single line."
  3. "Then from the star, up, straight on through crossings, to the tick."
  4. "The first smudge (top row, middle) was a bounce."
  5. "F, R, I..."
- **Solution.**
  1. Try the smudges. Only "bounce, cross, cross" makes one line (all 8 fills checked).
  2. Trace star to tick: T2 F, R1 R, B2 I, R0 D, T3 G, B0 E.
- **Twist:** the default reading, all crossings, gives two lines. The tick is then on the other line, so the reading is impossible. Every wrong fill reads as impossible, FE, or FDGE (checked).
- **Shortcuts.** (a) 12 letters, many words. (c) No ring, row or column order hides FRIDGE.
- **Est. 6 min.**
- **Weakness.** Trying fills is trial and error for most players, and the extraction is K1's.

**Kolam pick: K1.** It is the only one where the rule ("one line, back where it started") is itself the twist, and the one with the most phone-friendly single large drawing. It also sets up the doorstep reveal.

---

# Slot 2: `sweets`, "Paati's fridge card" (Chapter 1)

**Fixed in all three candidates:**

- Paati's card on the fridge door: "Kannu. Solve before you eat. Then you'll know where the good sweets are."
- Herrings: the milk card, the calendar ("THU - KANNU 7 AM"), the temple magnet, the BP file and the takeaway menu.
- Six numbered plates, a letter per plate (A = 1).
- Answer KUMKUM, giving `kumkum` (KEY GONE).

There are no letters on the plates, so there is no letter pool to anagram or read in order. In each candidate the twist bites by plate 3, before the word repeats; this fixes the setter's "KUM, so KUMKUM" complaint.

## S1. "The laddu pyramids" (PICK)

- **Trick.** Count what you can't see. Laddus are stacked like at a sweet shop, as square pyramids drawn front-on.
- **Scene** `sweets_scene`, 300x460.
  - **The card** (squared paper) at x 24-276, y 16-450.
  - **Worked example** at the top (y 50-120): one two-high pyramid on a plate, front view, showing 1 laddu on top of 2, with "= E" in her hand (15 units). Beside it, a small plan inset (a loupe, r 30) shows the same stack from above: one laddu sitting in the hollow of a 2x2 square.
  - **Six plates,** each 116x92, in two columns at y 140-440, numbered in her hand at the top left. Laddus are yellow circles, r 9, outline 2. Every stack is drawn front-on: a 2-high pyramid is 1 over 2, a 3-high is 1 over 2 over 3.
  - **Eaten tops.** An eaten top is drawn as a flat-topped 2-over-3 with brown crumbs (5 dots) where the top laddu sat, and a bite-shaped gap in the outline.

  | plate | stacks (left to right) | laddus |
  |---|---|---|
  | 1 | 2-high, 2-high, single | 5+5+1 = 11 K |
  | 2 | 3-high, 2-high, single, single | 14+5+1+1 = 21 U |
  | 3 | 3-high with its top eaten | 13 M |
  | 4 | single, 2-high, 2-high | 11 K |
  | 5 | 3-high, top eaten; 2-high; single x3 | 13+5+3 = 21 U |
  | 6 | 2-high, single, single, 2-high, single | 13 M |

- **Player text.** Format `_ _ _ _ _ _`. No rule line; the worked example is the rule.
- **Hints.**
  1. "You can see three laddus in her example. Why is it E?"
  2. "E is 5. Look at the little view from above: a pyramid has laddus behind the front ones."
  3. "Every layer is a square. Three high is 1 + 4 + 9."
  4. "Look at the top of plate 3."
  5. "Plate 1 is 11: K."
- **Solution.**
  1. E = 5, but only 3 laddus are visible, so the hidden ones count.
  2. From the plan view, a 2-high pyramid is a 2x2 square under 1.
  3. Extend the pattern: a 3-high pyramid is 1 + 4 + 9 = 14.
  4. **Twist:** on plates 3 and 5 the top laddu has been eaten (the crumbs), so those stacks are 13.
  5. Totals 11 21 13 11 21 13 give KUMKUM.
- **Rushed readings (all stop):**
  - Count what you see: GKEGKI.
  - Miss the eaten tops: KUNKVM.
  - Three-high as 1 + 3 + 6: KQIKQM.
  - Three-high as 1 + 2 + 3, doubled: KPHKPM.
  - Count stacks: CDACEE.
- **Shortcuts.**
  - No letters on the plates (only the worked E).
  - KUMKUM isn't in the story before the riddle.
  - Plate 4 repeats plate 1's total in a different arrangement, so the hidden count must already be understood to get K.
- **Est. 4-5 min.** At most five stacks a plate and pyramids at most three high.
- **Why a teen likes it.** Every Indian kid has seen the laddu pyramid in a sweet-shop window. "There are laddus I can't see" is a genuine visual aha. The crumbs where Divya (who else) ate the tops is a small joke that sets up "KANNU. NOT DIVYA."
- **Art note.** Draw every pyramid strictly front-on, so the hidden count can't be read off the picture. Only the worked example gets a plan inset.

## S2. "Paati's balance"

- **Trick.** Read the scales. A level balance is an equation; a tilted one isn't.
- **Scene.** At the top of the card, four small drawings of her brass kitchen balance (each 120x60), plus "kaju katli = A":
  - level: jalebi | katli + katli;
  - level: laddu | jalebi + katli;
  - **tilted**, the right pan down: murukku | laddu + laddu;
  - level: murukku + katli | laddu + laddu.

  Six plates: (1) murukku, laddu, jalebi, katli; (2) murukku x3, laddu x2; (3) murukku x2, laddu; (4) murukku, jalebi x2, katli x2; (5) murukku x3, jalebi x3; (6) laddu x3, jalebi x2.
- **Hints.**
  1. "A kaju katli is A, worth 1."
  2. "Level pans weigh the same."
  3. "Is every balance level?"
  4. "Jalebi 2, laddu 3."
  5. "The murukku is 5, not 6."
- **Solution.** The level balances give jalebi 2, laddu 3 and murukku 5. The tilted one only says murukku < two laddus, which agrees. Totals give KUMKUM. The values are unique (all values 1-12 searched).
- **Twist:** reading the tilted scale as level gives murukku 6 and LXOLXM.
- **Other rushed readings:** counting sweets gives DECEFE.
- **Est. 5 min.**
- **Weakness.** It is algebra; Priya and Sneha will call it maths homework.

## S3. "Loops, not gaps"

- **Trick.** Count the strand, not the spaces. A jalebi is one piped strand. Where its loops overlap, they enclose extra gaps; the worked plates show a jalebi is worth its loops.
- **Scene.** As v8, but every jalebi's loops visibly overlap in a chain, so an n-loop jalebi shows 2n-1 enclosed gaps.
  - Worked plates: a 3-loop jalebi and a kaju katli "= C"; a 5-hole achu murukku and a 3-loop jalebi "= H".
  - Plates: (1) achu 6, jalebi 3, jalebi 2, katli; (2) achu 6, achu 5, jalebi 4, 3, 3; (3) achu 5, achu 4, jalebi 4, laddu; (4) achu 6, achu 5; (5) achu 6, 6, jalebi 4, 3, 2; (6) achu 6, achu 4, jalebi 3, laddu.
- **Hints.**
  1. "C is 3. What on plate one comes in threes?"
  2. "Count each jalebi's loops as the strand makes them, not the spaces in between."
  3. "Achu murukku: one per hole."
  4. "Plate 1 is 11."
- **Solution.** Loops plus holes per plate: 11 21 13 11 21 13, which gives KUMKUM.
- **Twist:** counting enclosed gaps gives N?PK?O, with totals past Z.
- **Est. 5 min.**
- **Weakness.** It is v8's idea improved; the panel already rated the family 5.6.

**Sweets pick: S1.** It is the only one with a perceptual aha, it is the most Indian picture of the three, and its twist (crumbs on a missing top) is drawn, not computed.

---

# Slot 3: `slippers`, "Tuesday, 6:00" (Chapter 2)

**Shared scene** (L1-L3), `slippers_scene`, 300x560.

- **Divya's page** (@onelinekolam, header 13 units).
- **Five 6:00 posts**, one per row: SUN, MON, TUE, WED and THU (today). Each row is 300x96: the photo (92x92) on the left, a zoom loupe of the step on the right. Door at the bottom of every photo, gate at the top.
- **On each step:**
  - Paati's potted jasmine at the left edge, always there;
  - her blue slippers in the bottom-right corner (Sun-Wed);
  - the lane's grey cat;
  - Selvam's two milk packets;
  - the folded newspaper.
- **The flour line** bends round whatever was on the step when it was drawn, with a clear gap of about 3 units round the object's outline. An object put down later lies **on top of** the flour, covering the line.

| post | line bends round (at drawing) | in the 6:00 photo | lies on the flour |
|---|---|---|---|
| SUN | jasmine, slippers, cat | jasmine, slippers, milk, paper | milk, paper |
| MON | jasmine, slippers | jasmine, slippers, milk | milk |
| TUE | jasmine, slippers | jasmine, slippers, milk, paper | milk, paper |
| WED | jasmine, slippers, cat | jasmine, slippers, milk, paper | milk, paper |
| THU | jasmine | jasmine, milk, paper (milk in the bare corner) | milk, paper |

- **The cat's empty bend.** On SUN and WED the cat has gone by six. Its bend is a cat-shaped empty gap in the line, a curled oval with two ear points, so the line shows something now missing.
- **Today.** The line runs straight through the bare slipper corner.
- **Why the left slipper still matters.** The pin is on Paati's left slipper (the finale needs it). That no longer comes from a riddle twist: the SUN inset shows the pin plainly, and the after-text and tile say it.

## L1. "What the line went round" (PICK)

- **Trick.** Negative space. The line remembers what was on the step when it was drawn; the photo shows only what's there at six.
- **Scene.** The shared scene. Under each post, its top comment as one word (13 units, bold, with the handle in grey): SUN "BLESSED" (meena.dots), MON "OMG" (rekha_s), TUE "EPIC" (praveen_m), WED "CUTE" (anitha_r), THU "YIKES" (harini.v).
- **Player text.**
  - Prompt (Divya): "Same phone, same minute, from my window above the door." Selvam: "Her line goes round whatever's sitting on the step. Always."
  - Format `_ _ _ _ _`.
- **Hints.**
  1. "Selvam's rule. What did each line have to go round?"
  2. "Look for bends with nothing in them."
  3. "Milk and newspaper lie on top of the flour. Were they there when it was drawn?"
  4. "Sunday's line went round three things. Take that letter of its top comment."
  5. "Today's went round one thing only."
- **Solution.**
  1. Count the bends, including empty ones: SUN 3 (jasmine, slippers, the cat's empty bend), MON 2, TUE 2, WED 3 (the cat again), THU 1 (jasmine only).
  2. Take that letter of each top comment: BLESSED gives E, OMG gives M, EPIC gives P, CUTE gives T, YIKES gives Y. The answer is **EMPTY**.
  3. **Twist:** the photo isn't the moment the line was drawn. Milk and paper on top don't count; the cat's empty bend does.
  4. Today: no bend in the corner, so the corner was empty when the line went down. Her slippers were gone before the kolam.
- **Rushed readings (all stop):**
  - Count what's in the photo: SGCEK.
  - Miss the empty bends: LMPUY.
  - Count everything: impossible, since CUTE has no 5th letter.
- **Shortcuts.**
  - (a) The comments' letters make many five-letter words.
  - (c) Many five-letter words hide in the comments in order, not just EMPTY. First letters (BOECY), last letters and k-th letters don't give it.
  - (b) EMPTY isn't in the story before.
- **Est. 5 min.**
- **Why a teen likes it.** "The line went round a cat that isn't there any more" is the same perceptual click as the cake's mirror clock: an ordinary thing (a flour line) turns out to hold the past. The fan comments feel like scrolling a real page, and the final read ("today it went round nothing") is the story's own deduction.
- **Story note.**
  - Divya's line becomes "Here. This week. Same phone, same minute, from my window above the door."
  - The after-text keeps "on Monday and Tuesday her line went round her slippers; today it runs through their corner", and adds Divya's "Left one's pinned. Since Pongal."
  - Hint 3 of v8 (the perspective step) is retired.

## L2. "Who's right?"

- **Trick.** Judge the claims. Every comment needs the line and the photo read together; there is no camera flip and the true/false pattern is irregular.
- **Scene.** The shared scene, with nine comments (each one line, 40 characters or fewer, 13 units):

  | # | handle | comment | true |
  |---|---|---|---|
  | 1 | eshwar.k | Sun: a cat slept there. See the gap? | yes |
  | 2 | anitha_r | Mon: the milk came before the kolam | no |
  | 3 | meena.dots | Line goes round the jasmine every day | yes |
  | 4 | rekha_s | Wed: nothing on the step left before six | no |
  | 5 | uma.k | Thu: slippers there when it was drawn | no |
  | 6 | praveen_m | Thu: the corner was empty when drawn | yes |
  | 7 | tamil.kolam | Wed: the cat again, gone by six | yes |
  | 8 | lakshmi.n | Tue: paper landed before the kolam | no |
  | 9 | yazhini | Mon, Tue: same things inside the line | yes |

- **Solution.** The true comments' handles start E, M, P, T, Y, giving EMPTY.
- **Twist:** judging by the 6:00 photo alone gets 4 of the 9 verdicts wrong and gives AMRPL.
- **Shortcuts.**
  - The verdict pattern TFTFFTTFT isn't periodic, a block or a mirror.
  - The initials EAMRUPTLY hide AMPLY, APTLY, EARLY and ERUPT as well as EMPTY.
- **Est. 5-6 min.**
- **Weakness.** It is still written claims plus initials, which the setter calls a logic-book trope.

## L3. "What lies on top"

- **Trick.** Layering. Whatever lies on the flour came after the line was drawn.
- **Scene.** The shared scene. Top comments: NEAT, MAGIC, EPIC, STUNNING, SYMMETRY. Today the milk packets lie on the flour **in the slipper corner**.
- **Solution.** Count the things on top of each line (2, 1, 2, 2, 2) and take that letter of each comment: E, M, P, T, Y. Selvam's milk lying on the flour in the bare corner shows the corner was empty when he came at 4:46, and the line was already down.
- **Rushed readings (all stop):**
  - Count the photo: TGCNM.
  - Count the bends: AAPUS.
  - Count both: impossible.
- **Est. 4 min.**
- **Weakness.** It is the mirror image of L1. The count is small and samey (2 1 2 2 2), and the beat only follows indirectly, through the milk.

**Slippers pick: L1.** It is the only one whose twist is the beat itself (the line, not the photo, says when the corner was empty), and it drops v8's text wall and its camera flip.

---

## What the other files need

These are for the story and finale owner; this designer doesn't edit those files.

- **kolam:**
  - slate header "Kannu - only mine.";
  - the intro's quote of it;
  - `after_kolam`: "Hers came home after six letters... the other line was never hers";
  - `sikku_demo` is unchanged.
- **sweets:**
  - `after_sweets` first line: "KUMKUM. Every laddu counted, even the ones behind, and two tops gone to crumbs."
- **slippers:**
  - five posts in place of three ("this week"), with a jasmine pot and the lane's cat on the step;
  - the pin-on-the-left fact moves to dialogue;
  - the bible's slipper puzzle text needs the same update.
- **wrongFeedback suggestions:**
  - kolam `EGDIRF` -> "Which way does her arrow point?";
  - sweets `GKEGKI` -> "Only what you can see?", `KUNKVM` -> "Check the tops.";
  - slippers `SGCEK` -> "That's six o'clock. When was it drawn?", `LMPUY` -> "Some bends are empty."
