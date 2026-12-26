# TWO LOOPS v9: the finale `whose_hand` and the timelapse moon

Finale and story owner, Dec 26, 2026. This file replaces `docs/riddles-v8.md` section 10 (the meta) and the moon paragraph of section 9 (timelapse). Proof: `npx tsx tools/puzzle-checks/v9-finale.ts` (ALL CHECKS PASS). Story changes are applied in `cases/two-loops/story.ink` (the ink compiles) and `docs/story-bible.md`.

## 0. What v8 got wrong, and what v9 must do

The panel and setter found four faults in the v8 board:

- **The answer was known before the board.** The story said three times that the lane's only car is Jaya's, so the four-letter slot read JAYA before any piece was placed.
- **The board did not make the answer.** The tear in the close-up read the name out, and the board was only a form.
- **Several pieces had a second home that a player could defend.** TWO LOOPS fitted the step it came from, the slipper fitted the empty corner, KEY GONE fitted the tin message, and PAY THE ARTIST or RAVI NO CAR fitted the avatar or the car. The script ruled these out by fiat.
- **The Check was silent and counted turns.** It said only "Not yet", so a player either brute-forced or quit.

Requirements for v9:

1. The answer can't be known from the story before the meta.
2. At least seven feeder pieces, combined, make the answer.
3. Every piece has exactly one home a player can defend, proven by script with no hidden rules.
4. The feedback can't be brute-forced, but it never leaves a player stuck.
5. Keep the minute-one car (the sideways sticker that matches the two loops, and the torn slip that matches the stub) and the empty space under the neem in the timelapse.

## 1. Three candidates

| | name | how the answer is made | answer | verdict |
|---|---|---|---|---|
| A | **Right letters, wrong order** (PICK) | Ten pieces, ten homes. Seven of them land in one car. Read the first letters of their captions as they sit, left to right: CHEATER. The same letters spell TEACHER, the lane's word at 6:15 ("Rukmini teacher left at dawn..."). | `CHEATER` | Pick |
| B | **Look through it** | Each tile's own hole (the kolam's loops, the safety pin's eye, the hook's ring, the stub's punch hole, the socket) frames one letter of the world text at its home. The letters, in case order, spell the answer. | `IN THE BOOT` | Rejected |
| C | **Spare keys** | The story gives three people the car's key (Jaya; Murugan, who drove it home in November; Ravi, who borrowed it after his car went). The board finds the car. The pieces rule out Murugan (tracker) and Ravi (the attender was a woman). The tear names the driver. | `JAYA` | Rejected |

**Why A.**

- It is the only one where the combination itself is the answer. Seven placements give seven letters, and the order comes from where they landed.
- Its twist is in the story. The lane wrote the right letters at 6:15 and pinned them on the wrong teacher.
- It needs no new art trick. Captions are on the tiles already, and the car is already drawn.
- It depends on no changeable feeder answer (section 6).

**Why not B.** Every one of 25 details would need world text under exactly the right spot for every tile, and the alignment would have to be perfect on a phone. Letters showing through on contact would also act as feedback, so a player could brute-force them by dragging.

**Why not C.** It is still a four-letter name with two or three candidates, so the last step is a coin flip once the car is found. It also needs story surgery: who held which key, and when.

## 2. The pick: "Right letters, wrong order"

- **Beat.** It is 9:50. The police jeep is at the end of the lane and Ravi is about to take the blame. Kannu asks for five minutes.
- **Type.** `riddle` with a `board` first step and `final: { format: '_ _ _ _ _ _ _', answer: 'CHEATER', reveal: 'car_reveal' }`. The answer slot opens only after the board passes. Requires all ten pieces.

### 2.1 What the player sees

- **The question card** (top, not a drop target): `doorstep`, today's two-loop kolam, captioned "Whose hand?". The step is the thing being explained, so nothing is pinned to it. This removes v8's "a piece can't go back where it came from" fiat: TWO LOOPS and the slipper now have no source detail to fall back on.
- **Four pictures**, each 300x220, in one column (two across on wide screens): `bus_stand`, `tank_lane`, `car_interior`, `midnight_status`. `lane_chat` and `chit_notice` are off the board, because text cards invite word-matching ("CHIT BOOK" on the chit notice).
- **The tray** of ten tiles, each 120x120. Each tile shows the evidence picture with its caption across the bottom at 13 units or more. No letter is coloured or marked.
- **Pinning.** Drag a tile onto a detail and it pins there as a small card. There is no rotation at all, and nothing snaps to the right answer. A pinned tile can be moved again.
- **Rule card.** "Pin each piece on the one thing in these pictures that it explains." / "Not all details will be important."
- **Check** works only when all ten pieces are pinned.
  - A failed Check says "**N of 10 are where they belong.**" and nothing else.
  - After three failed Checks, a picture whose pins are all right, and which holds no wrong pin, gets a small tick, and the next hint unlocks.
  - A passing Check locks the board, plays the lock sound and opens `car_reveal`.

### 2.2 Pieces (captions are the piece values; ids and labels unchanged)

| id | label | caption (value) | detail line | tile art (120x120) |
|---|---|---|---|---|
| `two_loops` | The doorstep kolam | TWO LOOPS | Two closed rings, linked corner to corner. Paati's line is always one. | The restored 4x4 two-loop kolam, white on slab grey, rings top-left to bottom-right. |
| `kumkum` | The kumkum box | EMPTY HOOK | The tin key's brass hook is bare, with kumkum dust round it. Whoever took the key got kumkum on their fingers. | Small brass hook on carved wood, nothing on it, red dust. |
| `gone_before_dawn` | Divya's photos | HER LEFT SLIPPER | Her slippers were gone before the kolam went down. The pin is on her left one; the nurse has the right. | Paati's left slipper, top-down: blue rubber, a safety pin through the strap. |
| `paatis_notes` | Paati's notebook | CHIT BOOK: NILAS FEES | The back page of her chit book, the line she wrote last: Nila's fees. First-year medicine. | A crop of the back page: only the decoded last line, NILAS FEES, in Paati's hand. The other three lines are cut off, so they can't argue for other homes. |
| `not_selvam` | Selvam's book | ELEVEN MONTHS, ONE LINE | Every kolam on her step for eleven months was his, and every one was one line. The two loops were drawn by another hand, and that hand left rice flour on the tin lid. | Selvam's THU page: a one-line 3x4 sikku kolam, "DOOR" along the top. |
| `line_pulled` | Ravi's cake photo | LINE PULLED 9:33 | Ravi's photo from Paati's hall: the boxed cake, BAKED 9:12 PM; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38. | A crop of photo B: the shut white cake box tied with string, a round bakery sticker reading "BAKED 9:12 PM", and the plug on the floor in the TV behind it. |
| `ward7` | The caller ID | RUKMINI S., WARD 7 | Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon. | The cracked LCD strip with half-lit digits. |
| `attender_stub` | The register stub | ATTENDER STUB | Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus. | The stub: a tea ring, the scrawl, and the zigzag through the lower half-lotus. |
| `swamimalai` | Murugan's tracker | MURUGAN AT SWAMIMALAI | His auto never entered the lane or the Thanjavur road. 34 km all night. | The app screen (whatever the tracker riddle draws) with "34 km" in its corner. |
| `divya_home` | Divya's timelapse | DIVYA HOME | At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road. | A crop of the timelapse window: the moonlit neem with an empty patch of road under it, and the overlay "23:30 > 01:30". |

### 2.3 The pictures and their details (x, y, w, h in 300x220)

The art changes from v8 are marked **new**.

- `bus_stand`
  - `charging_board` 14,60,70,56: phones charging, plugs in.
  - `ticket` 14,150,76,56: zigzag tear, half a bus wheel.
  - `fare_book` 236,24,50,44: torn by hand.
  - `auto_sticker` 200,90,44,44: a one-line eight-petal kolam.
  - `auto_floor` 196,156,76,46: a pair of men's chappals.
  - `auto_meter` 140,60,44,40: "TRIP 34.0".
- `tank_lane`
  - `wall_kolam` 14,30,70,50: two rings side by side.
  - `banner` 96,20,190,40.
  - `flour_pouch` 108,96,56,56 (**new**): Selvam's cycle with milk crates, a cloth flour pouch on the handlebar.
  - `neem_car` 196,96,90,60: the grey hatchback at 6:50.
  - `mandapam` 14,150,80,60: a rolled towel.
  - `gate_chappals` 108,168,56,42: a heap.
- `car_interior` (**relaid** so the seven homes have clearly different left-to-right positions; Jaya sits on the right, the seats are seen from behind)
  - `passenger_seat` 6,60,60,56: coiled stethoscope, cloth bag.
  - `footwell` 30,166,60,50: one blue slipper, safety pin through the strap.
  - `gear_knob` 78,110,44,44: red kumkum smudge.
  - `slip` 100,52,44,44: pale-green slip poking out to the left of the sticker. It has a zigzag bottom edge, the top half of a lotus, and the tops of four blue capitals, too small to read here.
  - `mirror_jasmine` 120,0,50,40: hook with jasmine.
  - `sticker` 158,52,48,48: the doorstep kolam stuck on a quarter turn.
  - `cup_holder` 150,166,44,44: steel water bottle.
  - `steering_wheel` 218,96,48,64 (**new**): white rice-flour smudges on the rim, where a left hand holds it.
  - `trip_meter` 250,40,46,44: "TRIP A 81.6 km" at 13 units, on the cluster's right edge, above the wheel.
  - Every detail is at the same contrast; nothing is highlighted.
- `midnight_status`
  - `status_banner` 30,20,240,40.
  - `status_gate` 24,74,64,80 (**new**): at Paati's green gate, a man in a half-sleeve shirt, back half-turned, carrying a white cake box tied with string. The round sticker on the box is a white dot here; the box is recognisable as the cake photo's box by its shape, string and dot.
  - `status_car` 190,100,84,56: the grey hatchback under the neem.
  - `status_text` 24,168,252,44: "Happy 75th, Rukmini Teacher. My first maths teacher. · 12:00 am".

Every detail is at least 40x40 and at least 12 apart (checked).

### 2.4 Homes (one each), and why only there

The script uses one rule set for every piece, so it doesn't keep a fit list per piece. A piece explains a detail only if one of the following holds:

1. **Same drawing.** The piece's drawing equals the detail's drawing at some quarter turn.
2. **Torn halves.** Two torn halves have the same edge and the same print, and they close.
3. **Same object.** The piece and the detail show the same object with the same marks.
4. **Same mark.** The detail shows the same kind of mark the piece names, such as kumkum or flour.
5. **Same distance.** A meter shows the distance the piece knows.
6. **Medical object.** The piece is about medicine and the detail is a medical object.
7. **Empty road.** The piece says the road under the neem was empty, and the detail shows a car there at a time inside that window.

| piece | home | why |
|---|---|---|
| `two_loops` | `car_interior.sticker` | The same drawing, a quarter turned. It was copied as it sits. |
| `kumkum` | `car_interior.gear_knob` | Kumkum on the fingers, kumkum on the knob. |
| `gone_before_dawn` | `car_interior.footwell` | Her left slipper, pinned. The nurse: "the other must be in whatever brought her." |
| `paatis_notes` | `car_interior.passenger_seat` | NILAS FEES: the stethoscope is first-year medicine. |
| `not_selvam` | `car_interior.steering_wheel` | Rice flour from a hand that was not Selvam's, on the wheel of the car. |
| `attender_stub` | `car_interior.slip` | The zigzag and the two half-lotuses close. |
| `ward7` | `car_interior.trip_meter` | Thanjavur is forty km; 81.6 is there and back. |
| `swamimalai` | `bus_stand.auto_meter` | 34 km all night; the auto says TRIP 34.0. |
| `line_pulled` | `midnight_status.status_gate` | The same cake box. Ravi brought it at quarter past nine and left at 9:38, so the "midnight" photo is from nine-something. |
| `divya_home` | `midnight_status.status_car` | The road was empty 11:30-1:30; a car there at "12:00 am" is a lie. |

**Tempting wrong homes, each refuted by something visible** (21, all asserted):

- TWO LOOPS:
  - The wall kolam has its rings side by side, not linked.
  - The auto sticker is one line.
- ELEVEN MONTHS, ONE LINE:
  - The auto sticker is not his drawing and explains nothing about the step.
  - The flour pouch is Selvam's own flour, not a mark left by another hand.
  - The gear knob's mark is red, not white.
- EMPTY HOOK:
  - The mirror hook holds jasmine and has no kumkum.
  - The wheel's mark is white flour.
- ATTENDER STUB:
  - The ticket's print is half a bus wheel.
  - The fare book was torn by hand.
- HER LEFT SLIPPER:
  - The auto floor has a pair of men's chappals.
  - The gate heap has no blue pinned slipper.
- LINE PULLED:
  - The charging board's plugs are in.
  - The mandapam has nothing from 9:21-9:38.
- RUKMINI S., WARD 7:
  - The auto meter reads 34.
  - The status caption only names her.
- MURUGAN AT SWAMIMALAI: the car's meter reads 81.6.
- DIVYA HOME:
  - The 6:50 car is outside 11:30-1:30.
  - Neither banner is about the road.
- CHIT BOOK:
  - The cup holder has a water bottle.
  - The status caption is a caption, not a medical object.

### 2.5 Feedback

- **Brute force.** There are 25 details. A blind search that moves one piece per Check needs about 130 Checks. Even a perfect codebreaker reading "N of 10" needs at least 14. After that, the answer still has to be read from the car.
- **Never stuck.**
  - Counting the home and the tempting wrong homes above, a player who tries only plausible details needs at most 21 more Checks, moving one piece at a time. In practice it is 1 to 4, because most pieces have one obvious home.
  - After three failed Checks, the per-picture ticks show which picture is still wrong, and the hints unlock.
  - There are no turns to get wrong.

### 2.6 The extraction (`car_reveal`)

- **Close-up** (300x300, emphasis stroke 4):
  - The car interior, with the seven tiles pinned where they belong, each as a small card with its caption.
  - The stub slid onto the slip, so the lotus is whole and "ATTENDER PASS / FEMALE WARD 7" reads across them.
  - A 200x90 zoom of the name across the perforation: JAYA in blue capitals. This is the narrative confirmation, not the answer.
- **Prompt.** "Seven pieces in one car. Read them as they sit." Format `_ _ _ _ _ _ _`.
- **Chain.**
  1. Seven pieces are in the car: one letter each.
  2. Their captions' first letters are T, E, H, C, E, R, A. The rusher's anagram is **TEACHER**: the lane's word at 6:15, which the story has already ruled out (Rukmini teacher was asleep in Ward 7). TEACHER differs from the answer in 5 of 7 places.
  3. "As they sit" means left to right across the car: seat C, footwell H, gear knob E, slip A, sticker T, wheel E, trip meter R. The answer is **CHEATER**. Left edges, centres and right edges give the same order.
- **Other readings are gibberish.**
  - Right to left: RETAEHC.
  - Top to bottom: RATCEEH.
  - Case order: TEHCERA.
  - Captions A to Z: ACEEHRT.
  - Labels A to Z: HCERTEA.
- **Shortcut checks.**
  - (a) The ten initials TEHCELRAMD make 27 seven-letter words, so nothing is singled out.
  - (b) CHEATER (and CHEAT) appear nowhere in the story before the finale, and the answer is not a name.
  - (c, d) In case order, the initials neither read nor hide CHEATER.
  - The slot opens only after the board passes, so anagram-guessing never skips the board.
- **Why it's the banger.**
  - The lane had the right letters at 6:15 and the wrong teacher.
  - The word is the motive the story has hidden all along. Nila's seat was bought, Paati told the temple it was marks, and the hand that drew the two loops copied a sticker. "On marks" becomes CHEATER.
  - Jaya says the word herself in the finale.
- **Wrong-answer lines** (suggested):
  - `TEACHER`: "Right letters. Is that how they sit?"
  - `TEHCERA`: "That's the order you found them, not where they are."
  - `RETAEHC`: "From the left."
- **Answer data.**
  - The board is one hash: `${caseId}:whose_hand:` + the sorted placements, with no turns: `attender_stub@car_interior.slip|divya_home@midnight_status.status_car|gone_before_dawn@car_interior.footwell|kumkum@car_interior.gear_knob|line_pulled@midnight_status.status_gate|not_selvam@car_interior.steering_wheel|paatis_notes@car_interior.passenger_seat|swamimalai@bus_stand.auto_meter|two_loops@car_interior.sticker|ward7@car_interior.trip_meter`.
  - Check compares each pin to the per-piece homes, to give the count.
  - The final answer `CHEATER` is hashed as usual.
- **Hints.**
  1. "Each piece explains one thing in these four pictures. Pin it there."
  2. "The nurse said the other slipper is in whatever brought her. Find it."
  3. "Two vehicles have trip meters. Which pieces know how far each one went?"
  4. "The midnight photo: what does Divya's window say about the neem at midnight? And who is at the gate with a box?"
  5. "Once the board takes it: seven pieces are in one car. Read their first letters as they sit."
  6. "Left to right: C, H, E..."
- **Trick.** An evidence board whose placements spell the answer, with an anagram of the rumour. No other riddle uses it.
- **Minutes.** 8 to 12 on the board, 1 on the read.
- **Why a casual Indian teen likes it.**
  - The slipper in the footwell and the cake box in the "midnight" photo are pure detective moments.
  - TEACHER turning into CHEATER, with "management quota" behind it, is the kind of reveal every Indian student has an opinion about.

## 3. Story changes (applied)

`cases/two-loops/story.ink` (compiles):

- `after_slippers`: Ravi now says "Jaya. You've got a car." instead of "the only car in this lane".
- `after_tracker`: Divya's "I was doing letters for my portfolio. One letter a sitting." becomes "I was at my desk the whole time." This drops the DESIGN hint.
- `after_timelapse`, the moon: "Six of them have no moon in the window at all. Last night's was full, straight overhead. The seventh has a half moon, low over the neem. And a car under it." Divya: "That one's last Wednesday. The laptop keeps the last still of every session. I hadn't opened the file since."
- `after_timelapse`, Gomathi: her "only car" line becomes "At four? Half of Kumbakonam parks at the tank for the five o'clock pooja." and "And don't look at Jaya. She doesn't drive at night. We all heard her."
- `finale`:
  - The board summary now covers the slipper, the sticker, the kumkum, the flour on the wheel, the stethoscope, the meter, the slip, and the midnight photo's empty road and cake box.
  - Then: "Seven pieces in one car. Read as they sit: C. H. E. A. T. E. R." and "At 6:15 the lane wrote 'Rukmini teacher'. Right letters. Wrong order." The name across the tear follows.
  - Kannu adds Ravi at the gate at quarter past nine.
  - Jaya: "So say it, Kannu. Cheater. I've said it to myself every day since we paid."

`docs/story-bible.md`:

- "Only car" is gone from the setting, the cast and the cast card.
- Timeline:
  - At 9:15, Ravi is at the gate with the cake in Jaya's photo.
  - At 4:22, the floury hand leaves flour on the wheel.
  - The odd timelapse still is from last Wednesday.
- Pieces table (section 6) and the timelapse rows (P9).
- Meta (section 8), rewritten.
- Ending (section 9).
- Cards (section 10): `tank_lane`, `car_interior`, `midnight_status`, `car_reveal`.
- Verification row (section 11).

## 4. Timelapse: the moon, fixed (replaces the moon paragraph of `riddles-v8.md` section 9)

- **Problem.** In v8, a half moon on Monday and a fat, nearly full moon on Wednesday was impossible: two nights after a half moon the moon is about 71% lit. The moon also sat in the same pane for two hours.
- **Fix.**
  - Last night was the full moon (age about 14). From 11:30 to 1:30 it rides 65 to 85 degrees up at Kumbakonam (latitude 11° N). The window, seen from behind Divya's chair, shows sky only up to about 35 degrees, so **none of the six stills shows the moon**. The lane is moonlit instead: the neem's crown and the road are silver and flat, with no shadows drawn, because shadows would act as a clock.
  - **The odd still (grid 4, screen R) is from last Wednesday, seven nights earlier**, when the moon was half (first quarter, age about 7, 46% lit). At about 10:40 pm that moon hangs 23 degrees up in the west, low over the neem in the west-facing window (Paati's house faces west onto the lane). It is drawn with its straight edge and lit right half. Jaya's car is under the neem, as on any normal night.
  - The six stills show the road under the neem empty.
- **Why no drifting moon.** A moon that moves from still to still is a one-way change. It would order the six stills by itself and skip the sketch, battery and coil chain. With no disc in the six, nothing in the sky orders them, and the half moon still dates the odd one.
- **Data change in the grid table.** Moon column: grids 1, 2, 3, 5, 6, 7 show "none (moonlit sky)"; grid 4 shows "half, low in the west". Everything else is as v5 and v8: the sketch, battery, coil and coffee, the blockers, the screens S G D R N E I, and the answer DESIGN.
- **Chain and proof.** Unchanged. The six have one order. Last Wednesday's still also fits the chain, so the sky (or the car) is needed to set it aside. Dropping any still, the only word is DESIGN by dropping grid 4 (`two-loops-v8.ts`, still passing). The moon physics is checked in `v9-finale.ts` section 5.
- **Hints.** Unchanged ("Look at the sky."). The "after" text and Divya's line are as in section 3.

## 5. Dependencies on other designers' slots

The meta depends on **no feeder answer** except the three fixed ones: 9:33 (cake), Ward 7 via 156903 (wardcall), and the empty road via DESIGN (timelapse). It does depend on these **beats**, which must stay:

- **kolam.** The doorstep kolam is the v5-v8 tile grid. The sticker is defined as that kolam turned a quarter, so if the grid changes, the sticker changes with it.
- **sweets.** The tin key's hook in the kumkum box is bare, with kumkum dust.
- **slippers.** The slippers were gone before the kolam, and the pin is on her left slipper (in dialogue is fine, as designer A proposes).
- **notes.** NILAS FEES is a line on Paati's back page.
- **practice.** Selvam drew every kolam on her step for eleven months, all one line; today's isn't his.
- **cake.** The boxed-cake photo with "BAKED 9:12 PM", and the plug pulled by 9:33.
- **tracker.** Murugan's auto did 34 km all night.

The **captions** in 2.2 belong to the meta. If a feeder's answer changes, its caption does not.

## 6. Proof summary (`tools/puzzle-checks/v9-finale.ts`)

| part | what is checked |
|---|---|
| Board | Every piece has exactly one home under the seven-kind rule set, all ten are used, and no two share a home. The doorstep is not a target. The sticker fits only a quarter-turned kolam. The two alibi breaks are on the midnight photo. All 21 tempting wrong homes are refuted. |
| Layout | All four cards: every detail at least 40x40, inside the card and at least 12 apart. No id names Jaya or the answer. |
| Feedback | A blind search needs about 130 Checks. A perfect codebreaker needs at least 14. A player trying only plausible homes needs at most 21. |
| Extraction | Seven car pieces. Left to right (by edge or centre) reads CHEATER, with neighbouring centres at least 20 apart. The anagram TEACHER is in the lane message and differs in 5 of 7 places. Eight other orders are gibberish. 27 seven-letter words come from the ten initials. CHEATER is neither read nor hidden in case order, is not in the story, and is not a name. |
| Story | No "only car". No portfolio line before the timelapse. No "fat moon". The odd still is from last Wednesday, with a half moon. The finale reads C. H. E. A. T. E. R. |
| Moon | Last night's full moon stays 65 to 85 degrees up, out of the window. The odd still's half moon is 23 degrees up in the west and 46% lit. v8's two-night gap would be 71% lit, so v8 was impossible. |
