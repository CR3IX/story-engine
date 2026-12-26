# TWO LOOPS: global adaptation (story director, Dec 26, 2026)

The owner's direction, in his words: "I don't want the story to be Tamil or Indian specific. It has to feel like global." This file is the change list for everyone who touches the case after the story: `cases/two-loops/case.ts`, `cases/two-loops/meta.ts`, the four art files, `docs/riddles-v10.md`, `docs/puzzles-for-panel-v10.md` and the proof `tools/puzzle-checks/two-loops-v10.ts`. The story itself is already done: `docs/story-bible.md` and `cases/two-loops/story.ink` are rewritten for the new setting (same knots, same `#img` keys; the ink compiles).

What does not change: the plot spine, the culprit, the motive, every clue's logic, every puzzle id, every piece id, every art key, every detail id on the board, the board homes, nine of the ten riddle tricks, eight of the ten answers' logic, and the finale's CHEATER read. **One answer changes: `sweets` KUMKUM becomes ROUGE** (five letters, five plates; section 3.2). One caption changes because of it (FRESH KUMKUM becomes FRESH ROUGE) and three captions change wording (section 4). CHEATER still comes out, letter for letter.

---

## 1. The new setting

**Pond Lane**, in a small, unnamed river town that could sit in a dozen countries: a short lane of twelve low houses running down to the old town pond, a stone-edged square of water with steps down one side where children paddle in summer, a wooden bandstand on the steps at the far end, and a bakery on the corner whose vans load at four every morning. An old fig tree stands across from Gran's green gate, and the one neighbour who drives parks under it. It is warm enough for open windows and mosquito coils. Traffic keeps to the left (the scenes say so). The city, with Riverside General Hospital, is forty kilometres down the river road; the capital, where the player works, is a night-bus ride away; the Hill, seventeen kilometres the other way, is a pilgrim climb with guesthouses at its foot, where the midnight train's passengers walk up for sunrise. Money is never named, only numbers (a 250 monthly share, a 3,000 pot, 80 on the taxi meter). Every morning for fifty years, Gran has drawn one chalk pattern on her step: a grid of dots and one unbroken line looping round them, back where it started. The same idea lives in many places (Celtic knotwork, sand drawings, doorstep drawings in India, the old two-loop "Solomon's knot" in Roman floors and West African cloth); in the story it is simply Gran's habit, explained in one line, and that is all a player needs.

The voice stays warm and particular: a grandmother who has never once called anyone twice, a milk boy who says "4:46. Not 4:45.", a powder box with a bag of toffees marked SPARROW. NOT NOOR., a taxi with a taped-up door, a bakery queue that knows everything.

## 2. Cast

| Old | New | Role (unchanged unless noted) |
|---|---|---|
| Rukmini Paati | **Gran** (Ada; the lane calls her **Teacher Ada**) | 75 today, retired maths teacher, keeps the savings-circle tin; her one rule, one chalk line. Offstage till noon. |
| Kannu (her endearment for the player) | **Sparrow** | Only Gran, Lena and Uncle Marco use it ("since you were small and ate like one"). Everyone else uses `{name}`. Ink fallback name changes from "Kavi" to "Sam". |
| Jaya Akka | **Lena** | 44, tutor two doors down, Gran's old student, grey hatchback under the fig. Cataract, no night driving since August. **Culprit.** Her name across the perforation becomes LENA (four capitals, as before). |
| Nila | **Sofia** | Lena's daughter, first-year medicine in the city; her place was paid for, not won on marks. |
| Ravi Mama | **Uncle Marco** (Marco) | 48, Gran's son, two phones, jobless, car repossessed, pulled the landline. Sleeps in the bandstand. |
| Divya | **Noor** | 24, Marco's daughter, upstairs at Gran's for her third try at her accountancy finals; runs @onelinestep (214k); wants design school. |
| Murugan | **Tomas** | 34, taxi driver and circle collector; drives Gran to her BP doctor in the city; Gran taught him fractions free when he was fourteen. Night guesthouse runs to the Hill. |
| Selvam | **Kai** | 17, milk delivery on a bike, final year of school, wants architecture; has drawn Gran's pattern at 4:45 every morning since her knee. |
| Gomathi Akka (No. 9) | **Rosa** (No. 9) | 50s; her daughter's wedding money is in the tin. |
| Sundaram (No. 14) | **Viktor** (No. 14) | Lane group only. |
| Nurse, Matron | Nurse, Matron | Female Ward 7, Riverside General. No Tamil. |
| Amma / Appa | Ma (Marco's word for Gran) / Dad (Noor's word for Marco); Noor's mother is "Mama" on the phone | |

Proof `CAST` list becomes: `ADA, GRAN, LENA, MARCO, NOOR, TOMAS, KAI, ROSA, VIKTOR, SOFIA, SPARROW`. Proof `EXTRA` dictionary words: drop KUMKUM, KOLAM, KOLAMS, LADDU, LADDUS, JALEBI, PAATI, AMMA, APPA, SEMMA; keep FRIDGE, CHEATER, HECTARE, PILGRIMS; add ROUGE if the word list lacks it.

## 3. Every culture-specific item and its replacement

| Old | New |
|---|---|
| Kumbakonam, Tamil Nadu | an unnamed river town |
| Kulakkarai Street (temple-tank lane) | Pond Lane |
| temple tank | the town pond (stone-edged square of water, steps down one side) |
| stone mandapam on the tank steps | the wooden bandstand on the pond steps |
| temple wall with a painted two-ring kolam | the bakery's painted sign: two rings side by side |
| chappals heaped at the temple gate | a heap of children's sandals by the paddling steps |
| five o'clock pooja (why cars park at the tank at four) | the bakery vans load at the pond at four |
| neem tree | the fig tree |
| kolam (rice-flour doorstep drawing) | Gran's chalk pattern on her step: a grid of dots, one line looping round them |
| sikku kolam | a dot pattern / one-line pattern |
| rice flour (on the tin lid, the steering wheel, Selvam's pouch) | chalk dust; Kai keeps a cloth bag of chalk sticks on his handlebar |
| @onelinekolam; kolam.quiz | @onelinestep; step.quiz |
| kolam sticker on Jaya's dashboard | a square knot sticker: two linked loops on a dot grid (an old Solomon's-knot design); Lena copied it onto the step |
| kolam sticker on the auto | a round sticker of a one-line eight-petal flower on the taxi's back window |
| chit fund, chit tin, chit book, chit meeting, month-9 draw | the savings circle: the circle tin, the circle book, the circle meeting, the month-9 draw |
| 2,500 x 12 = 30,000; "three lakhs" | 250 x 12 = 3,000; "a tin of three thousand" |
| kumkum box in the pooja corner | Gran's old powder box on the hall dresser: face powder and a cracked pot of rouge |
| kumkum on fingers, on the gear knob | rouge on fingers, a red rouge smudge on the gear knob |
| adhirasam packet "KANNU. NOT DIVYA." | a paper bag of toffees "SPARROW. NOT NOOR." |
| laddus (stacked sweets on the fridge card) | truffles rolled in toasted coconut (drawn exactly as the laddus are) |
| jasmine pot on the step; jasmine string | a potted geranium; a geranium on the window bar |
| milk packets | milk cartons |
| auto-rickshaw, barred right doorway | a small taxi; its right rear door taped shut ("USE OTHER DOOR") |
| auto fare meter; men's chappals on the auto floor | taxi meter "TRIP 34.0"; men's rubber sandals on the taxi's rear floor |
| tea stall charging board | the bus-stand kiosk's charging board |
| Bengaluru; overnight bus; "past Hosur" | the capital; the night bus; "past the tunnels" |
| Muscat (parents) | "overseas" |
| Thanjavur; Cauvery District Hospital | the city; Riverside General Hospital |
| STD code 04362 | area code 04362 (digits unchanged) |
| printed lotus on the register stub and attender pass | the hospital's printed crest: a round-crowned tree; the stub has the trunk and roots, the pass the crown |
| Trichy depot | the north depot |
| Swamimalai, lodges, morning pooja | the Hill, guesthouses at its foot, the sunrise climb to the shrine at the top |
| lodge names PADMA ... SABARI | guesthouse names with the same initials (section 3.8) |
| BSNL | "the phone company" |
| Diwali; Pongal | New Year; spring |
| CA (chartered accountancy), "third CA attempt", "CA FINAL" | accountancy finals, "third try", "ACCOUNTS FINAL" |
| management-quota seat | a paid place ("a donation"), not marks |
| told the whole temple | told the whole bakery queue |
| saree; dupatta | cardigan / dress; scarf |
| steel tumbler (Gran); steel tumbler on a davara (timelapse coffee) | a mug (Gran); a tall clear glass of coffee (timelapse, so the level shows) |
| Ganesha on the rear-view mirror | a small red woollen tassel |
| Tamil code-switching (edu, vaa, seri, illa, aamaa, podhum, kadavule, paavam, neenga family-aa) | plain short English; "Come, come", "Fine", "No?", "Yes", "Oh, thank God", "Poor thing", "You're family?" |
| Rukmini teacher (the lane's 6:15 word) | Teacher Ada (TEACHER stays, so "Same letters. Wrong word." still lands) |
| HAPPY 75th PAATI | HAPPY 75th ADA |
| "Happy 75th, Rukmini Teacher. My first maths teacher." | "Happy 75th, Teacher Ada. My first maths teacher." |
| keep-left assumed | stated: Tomas's prompt says traffic keeps left, and a KEEP LEFT sign is on the tracker map |

`meta.ts` (others edit): blurb "Pond Lane, 6:40 am. Your grandmother is gone, the savings-circle money with her, and the lane says she ran. Her doorstep chalk line says someone else drew it."; tags `['small town', 'family', '10 visual riddles']`.

---

## 3.1 to 3.10 Riddle by riddle

Rule cards, engine affordances and every trick are unchanged unless listed. Only text, names, objects and one answer change. In case.ts, every `Paati` becomes `Gran`, `Kannu` becomes `Sparrow`, `Divya` `Noor`, `Selvam` `Kai`, `Ravi` `Marco`, `Murugan` `Tomas`.

### 3.1 `kolam`: "The doorstep" (answer FRIDGE, unchanged)

- **Scene `kolam_scene`:** slate header "Sparrow - from my star, round my line, home again." (was "Kannu - ..."), signed "- G" (was "- P"). Geometry, letters, star, arrow, magnifier, flat crossing: unchanged. Doorstep below: today's two-loop pattern drawn in **white chalk** on the stone slabs (same tiles, same colour as now). Herrings: Kai's bike wheel and a milk crate at the right edge, two marigold petals, the gate latch.
- **Prompt (case.ts):** "Gran's slate on the gate, and Kai remembering her rule: one line, and back where it started. Where strands cross, you go straight on."
- **Hints, feedback, format, config:** unchanged.

### 3.2 `sweets`: "Gran's fridge card" (answer **ROUGE**, was KUMKUM)

Why it changes: the box that hides the good sweets and the circle key has to be something every grandmother might own, and its powder has to end up on Lena's gear knob. Gran's old **powder box** keeps a cracked pot of **rouge** she hasn't worn in years: red powder, like the kumkum it replaces, so the gear-knob smudge is the same art. ROUGE also keeps the riddle's best twist: plate 3 is exactly KUMKUM's U plate (a clean "2 over 3" beside a crumbed one).

- **Scene `sweets_scene`** (300x460): Gran's card text "Sparrow. Solve before you eat. Then you'll know where the good sweets are." Worked examples unchanged ("1 over 2 = E", "2 over 3 = H", top-view loupes). Truffles drawn exactly as the laddus are now (r 7, #e9c46a, outline 2, three flecks of toasted coconut instead of sesame), crumbs unchanged (five brown crumbs, a bite dent below).
- **Five plates** (was six): rows y 140-228 (plates 1, 2 at x 10-144 and 156-290), y 240-328 (plates 3, 4), y 340-428 (plate 5, centred at x 83-217). Numbered in her hand at each plate's top left.

  | plate | stacks, left to right (as drawn) | truffles | letter |
  |---|---|---|---|
  | 1 | 1 over 2; 2 over 3; 1 over 2 | 5+8+5 = 18 | R |
  | 2 | one; 2 over 3 **with crumbs**; one | 1+13+1 = 15 | O |
  | 3 | 2 over 3; 2 over 3 **with crumbs** | 8+13 = 21 | U |
  | 4 | one; 2 side by side **with crumbs**; one; one | 1+4+1+1 = 7 | G |
  | 5 | 2 side by side **with crumbs**; one | 4+1 = 5 | E |

  Widest plate 122 of 124 units (plate 1). Herrings around the card: milk card with dates ticked; calendar sheet "THU - SPARROW 7 AM"; a souvenir lighthouse magnet (was the temple magnet); Gran's BP file in its sleeve; a takeaway menu.
- **Rushed readings** (checked with the v10 criteria in a scratch run; the proof must be re-run): crumbs ignored (every "2 over 3" the ridge, a crumbed "2" = 2): **RJPEC**; count what you see: **KGJEC**; imagine the eaten tops back: **RPVHF**; every "2 over 3" a truncated 3x3 (example H ignored): **WOZGE**. None is a word, none is within one edit of a word, each has more than five common words as close as ROUGE. Under the crumbs rush only plate 1 is right; plates 2 and 3 (O and U) both need the crumbs. ROUGE is in no knot before `after_sweets` and on no earlier piece; it is not a cast name. These are the only three designs of ROUGE that pass; this table is the first.
- **Format** `_ _ _ _ _`. **Config** `{ type: 'riddle', scene: 'sweets_scene', w: 300, h: 460, format: '_ _ _ _ _', answer: 'ROUGE' }`. **Feedback:** `RJPEC` "Check the tops."; `KGJEC` "Only what you can see?".
- **Hints:** (1) "You see three truffles in her E. Why is it 5?" (2) "Look at her little views from above. Count the ones behind." (3) "A clean 2 over 3 is her H: a long ridge." (4) "Crumbs on top: what sat there? Which stack has one truffle on top?" (5) "Plate 1 is 18: R."
- **Prompt (case.ts):** '"Sparrow. Solve before you eat. Then you\'ll know where the good sweets are."'
- **Hashes:** `HASHES.sweets` must be regenerated (`tools/gen-hashes.ts`), and `solutions.ts` updated.
- **Proof edits:** `PLATES` = `[['pyr2','ridge','pyr2'], ['single','eaten3','single'], ['ridge','eaten3'], ['single','eaten2','single','single'], ['eaten2','single']]`, `ANS = 'ROUGE'`; the "KUM never appears" assertion becomes "under the crumbs rush (RJPEC) plates 2 to 5 are wrong; plates 2 and 3 both need the crumbs"; the board's "riddle answers sit in the captions" list replaces `FRESH KUMKUM` with `FRESH ROUGE`.

### 3.3 `slippers`: "This week, 6:00" (answer AHEAD, unchanged)

- **Scene `slippers_scene`:** header "@onelinestep · 214k"; pinned comment handle "step.quiz" (text unchanged). Gran's potted **geranium** replaces the jasmine (same place and outline size, x 8-28, y 40-64; a round pot with a few scalloped leaves and a red flower head). Kai's two **milk cartons** replace the milk packets (same place, white 12x16, a folded gable top drawn from above). Flour line becomes the chalk line (same white). Slippers (blue rubber, safety pin on the left), cat, dog, newspaper: unchanged.
- **Top-comment handles** (initials kept, so the proof's handle check is unchanged): SUN mei.dots, MON rafa_s, TUE pablo_m, WED aiko_r, THU hana.v. Comment words unchanged (BEAUTIFUL, CHARMING, SUPERB, CLASSY, ODD??).
- **Prompt (case.ts):** 'Noor: "Here. This week. Same phone, same minute, from my window above the door." Kai: "Her line goes round whatever\'s sitting on the step. Always."'
- **Hints, feedback, format:** unchanged.

### 3.4 `notes`: "Who did Gran owe?" (answer ARTIST, unchanged)

- **Scene `notes_scene`:** the book is the **circle book**: left-page header "CIRCLE · MONTHS 5-8" (was "CHIT · MONTHS 5-8"); herring under the grid "Month 9 · 250 x 12 = 3,000"; top strip: a wicker stool's edge (was cane), Gran's reading glasses, a pencil stub. Drop the turmeric smear on the account book; a pale coffee ring instead. Register marks, the square of capitals, "PAY THE", the zoom: unchanged.
- **Prompt (case.ts):** 'Noor: "She writes it so I can\'t read it. Only you\'d bother."' Title "Who did Gran owe?".
- **Last quarter's page** (story and piece detail): MARCO NO CAR, NOOR NOT ACCOUNTS, SOFIAS FEES.
- **Hints, feedback, format:** unchanged.

### 3.5 `practice`: "Her whole page" (answer GHOST, unchanged)

- **Scene `practice_scene` and `practiceHide` tiles:** header "onelinestep · 214k". Bright tile = a big 5x5 chalk pattern filling the square; dim tile = a small 3x3 pattern in the middle of grey stone (unchanged look, chalk white). Zoom captions unchanged ("THU 6:02", "▶ 1:40 AM", ...). Kai's book at Wednesday: "WED · BIG" and "LAST ONE. TOP LEFT." unchanged; the cloth flour pouch on the page corner becomes a small cardboard box of chalk sticks. Shed floor: milk crates, his bike key.
- **Prompt (case.ts):** 'Kai: "Not my pages. Her page. All of it."'
- **Hints:** (3) "Kai's note: Wednesday's post belongs top left. What's in front of it now?" Others unchanged.

### 3.6 `cake`: "Surprise tomorrow" (answer 9:33, unchanged)

- **Scene `cake_scene`:** chat sender name "Uncle Marco" (was "Ravi Mama"); message unchanged ("Cake in fridge. Surprise tomorrow. Don't tell Ma." — "Amma" becomes "Ma"); the icing on the cake reads "ADA 75" (was "PAATI 75"); the switchboard becomes a plain wall plate with a socket and two switches (same place, same plug in / plug on the floor logic). Clocks, TV mirror, sticker "BAKED 9:12 PM", sent 9:38 pm: unchanged.
- **Prompt (case.ts):** "Marco says the line died by itself while he was sending these. By what time was it already dead?"
- **Hints:** (3) "Compare the wall socket in the two photos." Others unchanged.

### 3.7 `wardcall`: "Who rang?" (answer 156903, unchanged)

- **Scene `wardcall_scene`** (and `bp_file`, `caller_id`): the BP file card reads, line for line at the same positions: "RIVERSIDE GENERAL" / "HOSPITAL · THE CITY" / "AREA CODE 04362" / "Enquiry 152414" / "Casualty 152467". The strip's digits and bars are unchanged (the calibration needs 0 4 3 6 2). "OUTPATIENT FILE" can stay. The keypad and cake box stay as decoration.
- **Story:** the city is another area code, so the code goes first; the format `04362 _ _ _ _ _ _` is unchanged.
- **Hints:** unchanged.

### 3.8 `tracker`: "The financier's box" (answer PILGRIMS, unchanged)

- **Scene `tracker_scene`:** geometry, dots, piles and lanes unchanged. Renamed: the temple tank is **the town pond** (same stepped square, same water colour); "SWAMIMALAI" stand becomes **"THE HILL"** (draw a hill outline with a zigzag path of steps to a small pitched-roof shrine with a bell, in place of the gopuram); "KULAKKARAI ST" herring road becomes **"POND LANE"** (a small dot-grid marker for Gran's lane); "THANJAVUR 40 km" becomes **"CITY 40 km"**; "STATION" stays; "Fuel 38%" stays.
- **The rule, stated:** a round blue **KEEP LEFT** road sign (white arrow pointing down-left) beside the station stand, 30 units across, plus the prompt line below. The legend card: a small **taxi** icon labelled "TAXI" with a strip of tape across its right rear door and the words "right rear door" / "taped shut" (was "AUTO" / "barred" / "right side").
- **Guesthouse signs** (initials unchanged, so the proof's tracker logic is untouched; only the displayed names change):

  | pile | kerb on his left (clockwise) | other kerb |
  |---|---|---|
  | 1 (heading east) | PEARL (north) | KITE (south) |
  | 2 (pond south side, heading west) | IVY (south) | TULIP (north) |
  | 3 | LINDEN (south) | NEST (north) |
  | 4 | GARDEN (south) | EDEN (north) |
  | 5 (pond west side, heading north) | ROSE (west) | IRIS (east) |
  | 6 | ISLA (west) | TEAL (east) |
  | 7 | MAPLE (west) | ACORN (east) |
  | 8 (heading west) | SUMMIT (south) | OLIVE (north) |

  Clockwise, his left reads P I L G R I M S. Anticlockwise, the left-hand signs read PEARL, ACORN, TEAL, IRIS, EDEN, NEST, TULIP, SUMMIT: P A T I E N T S, as before.
- **Prompt (case.ts):** 'Tomas: "It knows where I\'ve been better than my wife does." Traffic here keeps to the left.'
- **Hints:** (4) "We keep left here. His passengers get out on his left." (6) "First pile, heading east: PEARL." Others unchanged. Feedback `PATIENTS` unchanged.

### 3.9 `timelapse`: "Night session" (answer DESIGN, unchanged)

- **Stills `timelapse`, `timelapse_1` to `timelapse_7`:** the tree in the window is a **fig** (broad lobed leaves in the cut-paper crown, same size and place as the neem); the coffee is in a **tall clear glass** on a coaster (was a tumbler on a steel davara), the fill line as now; the textbook spine reads "ACCOUNTS FINAL" (was "CA FINAL"); the mosquito coil stays; the moon logic stays (full moon high overhead, out of the window in the six; half moon low in the west in still 4, with Noor's raised arms hiding the road). Window still faces west over the lane.
- **Moon note:** a full moon at midnight rides high (60 degrees or more) anywhere from the tropics to about 40 degrees north in winter, which is enough for "out of the window"; the half moon low in the west at 10:40 pm is true at any latitude. The story never names the latitude.
- **Prompt (case.ts):** "Noor's folder of stills, in a jumble. Tap a still to see it full size."
- **Hints:** unchanged.

### 3.10 `board` and `whose_hand` (answer CHEATER, unchanged)

- **Homes, detail ids, rects, rule set:** unchanged. The decoy that was a Ganesha on the mirror is now a small red woollen tassel (no hook, no mark).
- **Board tab titles (case.ts):** "Bus stand", **"Pond lane"** (was "Tank lane"), "Car", "Midnight photo".
- **Board hints (case.ts):** (4) "The midnight photo: what does Noor's window say about the fig tree at midnight? And who is at the gate with a box?" Others unchanged.
- **Final:** prompt and format unchanged; feedback `CAFFGNC` unchanged (first letters are still C A F F G N C).

## 4. Pieces: labels, captions (values) and details

Captions are read in seat order (seat, footwell, gear knob, trip meter, wheel, sticker, slip), one letter further into each: **C**IRCLE BOOK, A**H**EAD OF THE CHALK, FR**E**SH ROUGE, FEM**A**LE WARD 7, GHOS**T**, NOT ON**E** LINE, COUNTE**R**PART: **CHEATER**.

| id | label | value (caption) | detail |
|---|---|---|---|
| `two_loops` | The doorstep pattern | NOT ONE LINE | Two closed rings, linked corner to corner. Gran's line is always one. |
| `kumkum` | The powder box | **FRESH ROUGE** | The tin key's brass hook in Gran's powder box is bare, with rouge dust round it. Whoever took the key got rouge on their fingers. |
| `gone_before_dawn` | Noor's photos | **AHEAD OF THE CHALK** | Her slippers left before the chalk went down. The pin is on her left one; the nurse has the right. |
| `paatis_notes` | Gran's notebook | **CIRCLE BOOK: SOFIAS FEES** | Her circle book: PAY THE ARTIST, and last quarter's page: MARCO NO CAR, NOOR NOT ACCOUNTS, SOFIAS FEES. Sofia is in first-year medicine. |
| `not_selvam` | Kai's book | GHOST: NOT HIS HAND | Kai drew her step for eleven months, every pattern one line. The two loops came from another hand, which left chalk on the tin lid. |
| `line_pulled` | Marco's cake photo | LINE PULLED 9:33 | Marco's photo from Gran's hall: the boxed cake, string tied in a cross, round bakery sticker; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38. |
| `ward7` | The caller ID | FEMALE WARD 7, 40 KM | Riverside General, in the city, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon. |
| `attender_stub` | The register stub | COUNTERPART MISSING | Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed tree. Its counterpart, the attender pass, went with her. |
| `swamimalai` | Tomas's tracker | PILGRIMS, 34 KM | His taxi never entered the lane or the city road. 34 km all night. |
| `divya_home` | Noor's timelapse | DESIGN: AN EMPTY ROAD | At her desk 11:30 pm to 1:30 am. Under the fig, the whole time, an empty road. |

Checked in a scratch run with the v10 criteria: seat order stepping reads CHEATER; first letters CAFFGNC (no seven-letter anagram); right to left COOAHOB; last letters SKEMDEG; tray order stepping NRECTER; top to bottom NOMCTRF; none within one edit of a word, each with more than five words as close as CHEATER. No caption contains CHEAT. Six riddle answers still sit in captions (ROUGE, AHEAD, GHOST, 9:33, PILGRIMS, DESIGN), ROUGE taking KUMKUM's place. The proof's `PIECE_DEFS` takes this table verbatim; its docs check also needs `docs/riddles-v10.md` section 11 and `docs/puzzles-for-panel-v10.md` updated to these captions and to ROUGE, or it will fail.

## 5. Art keys: what each must change

Style rules are unchanged. `docs/art-direction.md` (not edited here) should swap its touchstones and props to match: keep Saul Bass and screenprinted picture books; replace "Indian matchbox-label and railway-ticket ephemera" with "matchbox labels and transit tickets from anywhere"; props list: taxi meter, kiosk price board, cork notice board, bus ticket, chalk dot grid, bicycle with milk crates, enamel mug, bakery van. Skin tones stay the full palette range; the cast is mixed.

### `cases/two-loops/art/a.ts`

- `kolam`: header "Sparrow - from my star, round my line, home again.", signature "- G"; step pattern in chalk (unchanged look); herring cycle becomes Kai's bike (same wheel). Nothing else.
- `sweets`: card text with "Sparrow"; laddus become truffles (same circles, toasted-coconut flecks); **five plates** per section 3.2 (new stacks); calendar "THU - SPARROW 7 AM"; temple magnet becomes a souvenir lighthouse magnet.
- `slippers`: "@onelinestep · 214k"; "step.quiz · pinned"; jasmine becomes a potted geranium; milk packets become milk cartons; handles mei.dots, rafa_s, pablo_m, aiko_r, hana.v.
- `sikku_demo`: unchanged drawing (four dots, one white line, three arrows); it is now just "the dot pattern" (chalk on dark stone).
- `kumkum_box`: Gran's old powder box on the hall dresser, lid open: a round face-powder tray (pale pink) and a cracked pot of red rouge with red dust spilled across the box; a paper bag of toffees "SPARROW. NOT NOOR."; a small brass hook inside the lid with nothing on it and red dust round it; the circle book in the lid pocket (spine "CIRCLE"). Drop the kumkum and turmeric cups.
- `lane_chat`: group name "Pond Lane"; bubbles "Teacher Ada left at dawn" / "with the circle tin." (No. 9) and "Police at 10." (No. 14); avatars: a geranium (was jasmine) and a scooter; Noor's avatar a four-loop chalk pattern; the "CHIT" label becomes "CIRCLE".

### `cases/two-loops/art/b.ts`

- `notes`: "CIRCLE · MONTHS 5-8"; "Month 9 · 250 x 12 = 3,000"; wicker stool; coffee ring instead of the turmeric smear.
- `practice` and `practiceHide` tiles: "onelinestep · 214k"; chalk patterns (unchanged look); chalk box instead of the flour pouch on Kai's page; his rubber sandals by the door can stay (call them sandals).
- `cake`: sender "Uncle Marco"; message "Cake in fridge. Surprise tomorrow. Don't tell Ma."; icing "ADA 75"; wall plate with socket and two switches; any jasmine string on a bar becomes a small geranium pot on the sill.
- `chit_notice`: "POND LANE SAVINGS CIRCLE" / "Month 9 draw" / "Thursday 10 am" / "at Teacher Ada's"; tear-off strips unchanged.
- `selvam_book`: Kai's book: one-line dot patterns on 3x4 dots marked BIG or SMALL with dates, "WED · BIG ... LAST ONE. TOP LEFT.", a THU birthday plan, "TODAY ??" with the two linked rings in pencil; a chalk box on the shed floor instead of the flour pouch.
- `divya_calls`: Noor's lock screen; missed calls from "Gran" (was "Paati"); any "AMMA" contact becomes "MAMA"; "Study mode until 6:00", "silenced" unchanged.

### `cases/two-loops/art/c.ts`

- `wardcall`, `bp_file`: card lines per section 3.7. `caller_id`: unchanged.
- `register_stub`: the printed lotus becomes the hospital crest, a round-crowned tree; the zigzag tear runs through it, the stub keeping the trunk and roots. Text "FEMALE WARD 7 · 12:55 AM · Relation: granddaughter" unchanged; the scrawl is the bottom halves of **L E N A** (was J A Y A). Check at 340 px that the bottoms alone don't read as a name (the L and E bottoms look alike; slant and run them together as now).
- `tracker`: section 3.8 (pond, THE HILL with a shrine on a hill, POND LANE, CITY 40 km, KEEP LEFT sign, taxi legend, guesthouse names).
- `timelapse`, `timelapse_1`..`_7`: fig tree, tall glass of coffee, "ACCOUNTS FINAL" spine; any banner text fragment in the window reads "PY 75th AD" (cropped "HAPPY 75th ADA").
- `ward_noon`: Gran sitting up in a maroon cardigan over a nightdress (drop the saree border), grey bun, eyebrows raised, holding a white enamel mug; Sparrow on a stool; drip stand; one blue slipper under the bed.

### `cases/two-loops/art/d.ts`

- `bus_stand` (300x220, details at the same rects): left, a kiosk with a kettle and a charging board of plugs, one phone face-up lit (`charging_board`); centre, the back of a night bus; right, **Tomas's small taxi** seen from behind and the kerb side with the rear left door open: on the back window a round sticker of a one-line eight-petal flower (`auto_sticker`), one tail lamp cracked and dark, a fare-book page with a hand-torn edge in the back-window corner (`fare_book`), men's rubber sandals on the rear floor through the open door (`auto_floor`), and the taxi meter on its stalk by the driver's seat reading "TRIP 34.0" at 13 units (`auto_meter`). A TAXI roof sign. Foreground: Sparrow's hand with the bus ticket (zigzag tear, half a bus-wheel logo) (`ticket`).
- `tank_lane` (same rects): from the pond steps: the wooden bandstand on the steps bottom-left with a rolled jacket in it (`mandapam`); the bakery wall top-left with its painted sign of two rings side by side (`wall_kolam`); a heap of children's sandals by the paddling steps (`gate_chappals`); the "HAPPY 75th ADA" banner (`banner`); Kai's bike by the gate with milk crates on the carrier and a cloth bag of chalk on the handlebar (`flour_pouch`); the fig tree with Lena's grey hatchback under it (`neem_car`); a small crowd at Gran's green gate. No gopuram tip: a bakery chimney or a water tower behind instead.
- `car_interior` (same rects, right-hand drive, Lena in the driver's seat on the right): stethoscope and cloth bag (`passenger_seat`); one blue rubber slipper with a safety pin (`footwell`); a red **rouge** smudge on the gear knob (`gear_knob`, same red as the old kumkum); "TRIP A 81.6 km" (`trip_meter`); white **chalk** smudges on the wheel rim (`steering_wheel`); the square knot sticker, the doorstep pattern turned a quarter (`sticker`, drawing unchanged); the pale-green slip behind it, zigzag bottom edge, **top half of the printed tree crest**, tops of four blue capitals (`slip`). Decoys: the mirror with a small red woollen tassel (was the Ganesha) (`mirror`); steel water bottle (`cup_holder`).
- `midnight_status`: status name "Lena"; "12:00 am"; caption "Happy 75th, Teacher Ada. My first maths teacher."; Marco at the green gate with the cake box (`status_gate`); banner "HAPPY 75th ADA" (`status_banner`); the fig with the grey hatchback (`status_car`).
- `doorstep`: the two-loop pattern in white chalk on Gran's step (unchanged look); geranium pot instead of jasmine at the edge.
- `car_reveal_pre`, `car_reveal`: caption strip CIRCLE BOOK: SOFIAS FEES / AHEAD OF THE CHALK / FRESH ROUGE / FEMALE WARD 7, 40 KM / GHOST: NOT HIS HAND / NOT ONE LINE / COUNTERPART MISSING; rouge on the knob, chalk on the wheel; stub joined to the slip so the **tree** is whole, "ATTENDER PASS / FEMALE WARD 7" across them; zoom of the name **LENA** across the perforation. Still no CHEATER.
- Tiles: `tile_two_loops` unchanged (chalk on stone); `tile_kumkum` the open powder box from above (rouge pot, red dust, bare brass hook, a red fingertip smear on the lid's edge); `tile_gone_before_dawn` unchanged; `tile_paatis_notes` the line **SOFIAS FEES** in Gran's ink; `tile_not_selvam` Kai's book at WED (unchanged text); `tile_line_pulled` unchanged; `tile_ward7` unchanged; `tile_attender_stub` stub with the lower half of the tree crest; `tile_swamimalai` the dot trail once round the pond to the Hill stand, "34 km"; `tile_divya_home` the moonlit fig with empty road, "23:30 > 01:30".
- `tin_found`: a dented steel cash tin on blue milk crates in a tin-roof shed, lid open and empty, padlock with its key in it, white chalk fingerprints on the lid; a bike wheel at the edge.
- `epilogue_step`: dawn, Kai crouched on the step drawing one closed chalk line; an old phone taped to an upstairs window grille.
- `cover`: Pond Lane at dawn, the fig, the step's two loops; no Indian-specific props.

## 6. Other docs

`docs/riddles-v10.md`, `docs/puzzles-for-panel-v10.md` and `docs/puzzles-v5.md` (wardcall and timelapse drawing specs) still describe the Kumbakonam version; whoever owns them should apply sections 3 to 5. The proof's last block reads the bible, riddles-v10 and the panel doc together, so all three must carry the new captions and ROUGE before it passes. The story-side asserts already hold in the new ink: no "only car", "last Wednesday" and "half moon" in `after_timelapse`, "1:40" in `after_practice`, "C. H. E. A. T. E. R." in the finale, no answer word before its riddle, no CHEAT before the finale.

## 7. Unsure, worth a look

- **ROUGE** is an old-fashioned word to some players ("blush" now). It is earned from the counts, not guessed, and the story explains it in Noor's next line. If testers dislike it, the only other strong pass among kitchen and dresser words was PEPPER, which loses the red smudge.
- **Five plates** instead of six: art layout change (plate 5 centred on the last row).
- **LENA's scrawl:** the bottom halves of L and E are similar; the illustrator should check that the four bottoms don't read as a name before the reveal.
- **Keep left** is now stated outright; it makes the tracker slightly easier for players who already knew it, and fair for everyone else.
- **Sparrow** as the family endearment: warm and universal, but it is a real word; it appears on the toffee bag and the calendar, and in no answer.
