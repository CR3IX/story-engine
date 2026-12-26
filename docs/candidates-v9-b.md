# TWO LOOPS v9: candidates for `notes`, `practice`, `tracker` (designer B)

Senior puzzle designer's pass, Dec 26, 2026. Three genuinely different candidates per slot, each a visual riddle in the Thinky Dailies mould (`docs/research.md`): the scene is the puzzle, a mapping between two parts of the picture, a format-hint ANSWER slot, a late twist, a typed answer. Every candidate is proven in `tools/puzzle-checks/v9-b.ts` (run `npx tsx tools/puzzle-checks/v9-b.ts` from the repo root; it ends ALL CHECKS PASS).

Answers by slot: `notes` ARTIST (all three), `practice` GHOST (all three), `tracker` PILGRIMS (T1, T2) or 34 km (T3). Puzzle ids, story beats, piece ids and labels are kept; piece values stay PAY THE ARTIST, NOT SELVAM'S HAND and MURUGAN AT SWAMIMALAI (the tracker detail "34 km all night" stays true for T3 and is simply not shown by T1/T2).

## 0. At a glance

| slot | cand. | title | primary trick | twist (what a rusher gets) | answer | min |
|---|---|---|---|---|---|---|
| notes | **N1 (pick)** | Unpaid windows | overlay: the chit register's unpaid boxes are windows on her letter square | pencil ticks are promises, not payments; counted as paid you get **AST** (3 letters for 6 boxes) | ARTIST | 4-5 |
| notes | N2 | Pricked pledge | hidden marks: pinpricks over letters of the printed National Pledge | three holes are compass centres (each inside a faint pencil circle); counted, the creditor reads **ARPTNIST** | ARTIST | 4 |
| notes | N3 | Paati's Venn | region logic: which circles a note sits in | a steel tumbler's brown ring looks like a fourth circle; taken for PAID it leaves **four** debts | ARTIST | 3 |
| practice | **P1 (pick)** | The whole page | mosaic: big and small kolams make bright and dim thumbnails that spell his tag | today's post went in at the top left and pushed every tile along: as shown, **no letters at all** | GHOST | 5 |
| practice | P2 | Ghost letters | figure and ground: capitals drawn only by their drop shadows | two pages were lit from the other side; read as lit from the left they fit **no letter** (G?O?T) | GHOST | 4-5 |
| practice | P3 | Pressed through | impressions: each loose page carries the dent of the page written before it | floor order gives **SGTHO**; the dents read as letters give **ONSGH** | GHOST | 4 |
| tracker | **T1 (pick)** | Keep left | direction of travel picks the lodge: moving dots sit in the left lane, he pulls over to his left | the bunch straddles the road; the right-hand lodges give **AKDVETOB**; the railway-gate bunch adds a ninth letter | PILGRIMS | 4-5 |
| tracker | T2 | Half size | scale: a mapless trail laid on the auto's printed town map | at the app's own size the trail runs off the streets after 4 km: impossible | PILGRIMS | 4 |
| tracker | T3 | Every trip comes back | parity: each drive is its own strand; odd ends mark where the night began and ended | counting each road once gives **12**; assuming he drove home gives **40** | 34 (km) | 4 |

No candidate repeats a trick already in the case (cake reflection, wardcall calibration, timelapse one-way ordering) or uses a view flip, kolam tracing or matching, sums of shape values, or judging claims. The nine tricks above are all different from each other.

**Note to designer A and the finale designer.** My picks use: a grille/overlay (N1), a thumbnail mosaic with a one-tile shift (P1), and keep-left road logic (T1). T1's left/right judgment is about direction of travel, not perspective, but if slippers keeps a "whose left?" twist, take T2 instead.

---

## NOTES (Chapter 2): "Who did Paati owe?"

### N1 (pick): "Unpaid windows"

- **Trick.** Overlay of two same-shape grids (the Information Gap aha): the chit register's unpaid boxes are windows on Paati's letter square.
- **Story fit.** Paati, the retired maths teacher who leaves Kannu a puzzle on every visit, keeps what she owes on the back page "so Divya can't read it": two words and a square of capitals. The key is the register on the facing page, which only someone who runs the chit would think of. It also quietly seeds Murugan's secret: No. 5's last three months are ticked in pencil.
- **Scene** `notes_scene`, 300x420, day panel, accent turmeric.
  - Top strip (y 6-40): the cane stool's edge, the beige landline (left, small, decoration), Paati's reading glasses folded on the stool.
  - The chit book open across the scene (x 8-292, y 44-412), cream pages, a spine shadow at x 150.
  - **Left page, the register.** Header (y 50, 13 units, Paati's blue ink) "CHIT · MONTHS 5-8". Column heads "5 6 7 8" (13) over four columns at x 70, 90, 110, 130 (cells 20 wide). Twelve rows, 26 tall, y 80 to 392, each labelled at x 14-60 "No. 2", "No. 3", "No. 4", "No. 5", "No. 6", "No. 7", "No. 8", "No. 9", "No. 10", "No. 11", "No. 12", "No. 14" (13). Marks, month 5 to 8:

    | house | 5 | 6 | 7 | 8 |
    |---|---|---|---|---|
    | No. 2 | ⓥ | v | v | v |
    | No. 3 | v | v | v | v |
    | No. 4 | v | v | v | · |
    | No. 5 | v | p | p | p |
    | No. 6 | v | v | ⓥ | v |
    | No. 7 | v | v | v | v |
    | No. 8 | v | v | v | v |
    | No. 9 | v | p+v | v | · |
    | No. 10 | v | ⓥ | v | v |
    | No. 11 | v | v | v | v |
    | No. 12 | v | v | v | ⓥ |
    | No. 14 | v | v | v | · |

    `v` an ink tick (bold, #1f3a93, stroke 2.5); `ⓥ` an ink tick inside an ink circle (that month's pot-taker, one per month); `p` a pencil tick (thin, #8a8a8a, stroke 1.2, a little sketchy, a faint smudge beside it); `p+v` a pencil tick with an ink tick drawn over it (both visible); `·` an empty box. Under the grid (y 400, 13): "Month 9 · 2,500 x 12 = 30,000" (herring).
  - **Right page, the back page.** Paati's heading (y 58, 15 units, blue ink) "PAY THE". The square: twelve rows of four capitals, row for row level with the register (same y), columns at x 196, 216, 236, 256, 15-unit capitals in Paati's blue ink, no labels, no lines:
    `GBJH / BDNH / VPUA / VRTI / LAGC / CBIC / VILO / HAAS / LDPA / VHHO / WHUY / RYGT`.
  - **Zoom inset** (loupe, outline 3, leader to the register rows No. 4 to No. 9): those six rows, months 5-8, at twice the size, so pencil and ink are unmistakable at 340 px.
  - Herrings: a pencil stub on the gutter, a rubber band, the reading glasses.
- **Player text.** Prompt: "Who did Paati owe?" (Divya: "She writes it so I can't read it. Only you'd bother.") Rule cards as standard. ANSWER `_ _ _ _ _ _`.
- **Hints.** (1) "Her square has exactly as many rows and columns as the register beside it." (2) "Most boxes in the register are paid. Which aren't? Lay those boxes over her square." (3) "Read the letters in the unpaid boxes, row by row." (4) "Three letters can't fill six boxes. Look hard at No. 5's ticks." (5) "Pencil is a promise, ink is money. No. 9's month 6 has both." (6) "PAY THE A _ _ _ _ T."
- **Solution path.**
  1. *Mapping.* The square is 12 x 4, the register is 12 houses x 4 months: lay one on the other.
  2. *Windows.* A paid box hides its letter; an unpaid box lets it through. The empty boxes (No. 4, No. 9, No. 14, month 8) give A, S, T: three letters, not a word.
  3. *Twist.* No. 5's months 6, 7, 8 are ticked in pencil, not ink. No. 9's month 6 shows a pencil tick later inked over: she pencils a promise and inks it when the money comes. So No. 5's three boxes are unpaid too: R, T, I.
  4. *Read row by row:* No. 4 A, No. 5 R T I, No. 9 S, No. 14 T: **ARTIST**. PAY THE ARTIST.
- **Answer** `ARTIST`. Gives `paatis_notes` · Paati's notebook · PAY THE ARTIST.
- **Rushed readings (proved).** Pencil counted as paid: AST (3 letters). The circled boxes as windows: GGDY. Windows read month by month: RTAIST (2 letters off any word). Every non-plain box: GARTIGASDYT (11 letters).
- **Shortcut checks (proved).** (a) The square's 48 letters make 899 six-letter words. (b) ARTIST is not in the story before the riddle and is not a name; "PAY THE" plus six boxes fits TAILOR, PRIEST, DOCTOR, BARBER as well. (c) No row or column of the square contains ARTIST either way. (d) Read row by row the square hides 47 six-letter words, column by column 56. (e) The windows follow the register, not a pattern; the circles (one per month) read GGDY.
- **Est.** 4-5 minutes: one aha (same shape), six lookups, one twist.
- **Why a casual Indian teen likes it.** Everyone's family has a chit or a committee and someone's ledger with ticks. "Pencil means he only promised" is a real-life detail, and the pencil row is a small grin later when Murugan's arrears come out.
- **Story needs (for the story designer).** End of `after_slippers`: replace "The back page is four lines of numbers. Not amounts." with "The back page is two words, PAY THE, over a block of capitals. Beside it, the register." Start of `after_notes`: "The unpaid boxes are windows on her square. Pencil is only a promise. PAY THE ARTIST." The other three notes (RAVI NO CAR, DIVYA NOT CA, NILAS FEES) can come off the previous back page with last quarter's register, read aloud in the ink, so nobody does that lookup by hand. If house numbers are used, Murugan is No. 5 (nobody remarks on it now).
- **Tile art** `paatis_notes`: the register strip with No. 5's three pencil ticks beside the square, the six window letters circled faintly, PAY THE in ink above.

### N2: "Pricked pledge"

- **Trick.** Hidden marks: compass pricks over letters of a printed text (the old pinprick code), with a second kind of hole as the trap.
- **Story fit.** The chit book is an old school notebook; the National Pledge is printed inside its back cover, as in every Indian notebook. Paati pricks letters with the point of her compass. Divya: "She writes it so I can't read it."
- **Scene** `notes_scene`, 300x420: the book open at the back. Left (x 8-148): the last ruled page with month-9 sums (herring). Right (x 152-292, y 40-410): the inside back cover, printed "PLEDGE" (15, bold) and the pledge in 13-unit capitals, 14 lines of about 16 letters (the art director wraps it): *INDIA IS MY COUNTRY. ALL INDIANS ARE MY BROTHERS AND SISTERS. I LOVE MY COUNTRY AND I AM PROUD OF ITS RICH AND VARIED HERITAGE. I SHALL ALWAYS STRIVE TO BE WORTHY OF IT. I SHALL GIVE MY PARENTS, TEACHERS AND ALL ELDERS RESPECT AND TREAT EVERYONE WITH COURTESY. TO MY COUNTRY AND MY PEOPLE, I PLEDGE MY DEVOTION. IN THEIR WELL-BEING AND PROSPERITY ALONE LIES MY HAPPINESS.*
  - **Pricks** (a dark dot r 1.6 with a pale rim, just above the letter): P of PROUD, A of VARIED, Y of ALWAYS, T of STRIVE, H of WORTHY, E of GIVE, A of PARENTS, R of TEACHERS, T of TREAT, I of WITH, S of COURTESY, T of TO.
  - **Compass centres** (the same dot, but each the exact centre of a faint pencil circle r 18-26 drawn across the print, as if she'd tried the compass): A of the first SHALL, P of RESPECT, N of EVERYONE.
  - Two loupe insets (outline 3) over lines 6-7 and 10-11 so the holes and the circles read at 340 px. Paati's compass lies open on the stool.
- **Player text.** Prompt "Who did Paati owe?" ANSWER `_ _ _ _ _ _`.
- **Hints.** (1) "Paati didn't write anything. Look closer at the print." (2) "Some letters have a tiny hole over them. Read only those, in order." (3) "Fifteen holes, and it falls apart. What else makes a hole in paper?" (4) "Three holes sit dead centre of a pencil circle: that's where the compass point stood." (5) "PAY THE ..."
- **Solution path.** (1) The pledge has pinholes over some letters. (2) Read in order: P A A Y T H E A R P T N I S T: nearly PAY THE, then nonsense. (3) Twist: three holes are the centres of faint pencil circles: compass points, not pricks. (4) Without them: PAY THE ARTIST: **ARTIST**.
- **Rushed (proved).** All holes: the creditor reads ARPTNIST (8 letters for 6 boxes).
- **Shortcuts (proved).** (a) The pledge's letters make 4,482 six-letter words. (b) ARTIST not in the story before. (d) Every hole in order hides 6 six-letter words. Pricks are never side by side, so no run of holes shows a word.
- **Est.** 4 minutes. **Appeal.** School assembly nostalgia plus a real spy trick; the compass circles are the "something ordinary" that gives the trap away. Weaker on "mapping between two parts" than N1, and a little text-heavy.

### N3: "Paati's Venn"

- **Trick.** Region logic in overlapping circles (a maths teacher's ledger), with a ring stain posing as a circle.
- **Scene** `notes_scene`, 300x420: the back page. Three pencil circles in Paati's hand, each labelled on its rim in small capitals: **OWE** (centre 110,205, r 78), **PAID** (centre 200,205, r 78, drawn lighter), **SECRET** (centre 150,320, r 70). A brown, fuzzy, unlabelled ring with a drip (her steel tumbler's; centre 95,130, r 44) straddles OWE's top rim; the tumbler stands beside the book. Notes (13 units, two lines each where needed, centres): PAY THE ARTIST (115,268), PAY THE TAILOR (155,170), PAY THE PRIEST (150,205), MILK 30 A DAY (158,240), RAVI NO CAR (150,345), DIVYA NOT CA (115,325), NILAS FEES (185,350), KANNU THU 7 AM (255,395). No note sits within 6 units of any rim (checked).
- **Player text.** Prompt "Who did Paati owe?" ANSWER `_ _ _ _ _ _`.
- **Hints.** (1) "Three of the PAY THE notes have six letters. Only one is still owed." (2) "Each circle is a list: what's written on its rim?" (3) "Owed, and not paid." (4) "That brown ring isn't Paati's. What stood on this page?"
- **Solution path.** (1) Three six-letter creditors: the notes alone don't decide. (2) The circles are labelled sets. (3) Owed and not paid: inside OWE, outside PAID. (4) Twist: the dark brown ring isn't one of hers (no label, a drip, the tumbler beside it); the real PAID circle is the light pencil one. (5) One note left: **ARTIST**, and it sits in SECRET too.
- **Rushed (proved).** Notes alone: TAILOR, PRIEST, ARTIST (contradiction). The ring taken for PAID: four notes owed (contradiction).
- **Shortcuts.** The answer is visible as text among three equal-length rivals; only the circles decide. ARTIST not in the story before.
- **Est.** 3 minutes. **Appeal.** Venn diagrams are school maths everyone did; quick and clear. But shallow (the answer is printed on the page), so it ranks third.

---

## PRACTICE (Chapter 3): "Selvam's pages"

### P1 (pick): "The whole page"

- **Trick.** A mosaic: each morning's kolam was big (a bright thumbnail) or small (a dim one), and Divya's three-wide profile grid turns the thumbnails into pixels. One extra post shifts the whole grid by one tile. No kolam is traced or compared: you only see light and dark squares.
- **Story fit and beat.** Selvam found @onelinekolam in the summer (it posts his work at 6:02 every day; he didn't know whose page it is until this morning's comments). Like a graffiti artist he signed it: since late September he has chosen each kolam's size so that, newest first, the grid spells his and Paati's joke. It finished on Wednesday, when Wednesday's post sat at the top left; the page wore his name for one day. Today's post, the stranger's two loops, went in at the top left and pushed everything along. Only someone who planned ninety mornings ahead could have drawn these: he is the page's artist, and today's isn't his. His book (story, after the riddle) has the plan.
- **Scene** `practice_scene`, 300x600, day panel, accent turmeric.
  - Left (x 14-70, y 30-590): **Divya's long scrolling screenshot** of @onelinekolam, shrunk to fit: header strip (y 30-48) "onelinekolam · 214k" (13); then the grid, 3 columns of square thumbnails 16 wide with 1 gap (x 18-68), 31 rows (y 52-579, 17 per row). Each thumbnail is a tiny photo of the grey step: **bright** = a big 5x5 kolam whose flour fills the square (mostly white); **dim** = a small 3x3 kolam in the middle (mostly grey). The 91 tiles, newest first, read left to right, row by row (`#` bright, `.` dim); the first tile is today's two-loop post:

    ```
     1 #..   2 .##   3 ##.   4 .#.   5 ##.   6 ###   7 #..   8 .#.
     9 ##.  10 ###  11 ##.  12 ##.  13 #..  14 .##  15 ##.  16 ##.
    17 ##.  18 ###  19 #..  20 .##  21 ##.  22 .##  23 #..  24 ###
    25 #..  26 .##  27 #.#  28 ..#  29 ..#  30 ..#  31 .
    ```
    (Proof data: Selvam's plan is the 3x5 letters G H O S T, each followed by a dim row, under one dim top row, 90 tiles; today's tile is put in front.)
  - Right top (x 90-292, y 30-200): **zoom inset** of the first two rows at full size: six thumbnails 60 wide with captions (13) "THU 6:02" (today's two loops), "WED 6:02", "TUE 6:02" / "MON 6:02", "SUN 6:02", "SAT 6:02". Each a one-line kolam, big or small; nothing to compare.
  - Right middle (x 90-292, y 220-400): **Selvam's book**, open at Wednesday's page (cream, pencil): a small 3x3 one-line plan (decoration), "WED" in his small capitals, and under it in pencil (14 units): "LAST ONE. TOP LEFT." A cloth pouch of flour on the page corner.
  - Right bottom (y 410-550): the shed floor, milk crates, his cycle key (herrings).
- **Player text.** Prompt: Selvam: "Don't look at one post. Look at her whole page." ANSWER `_ _ _ _ _`.
- **Hints.** (1) "Forget the drawings. Some squares are bright, some dim." (2) "Bright and dim, three to a row. Step back: they almost make shapes." (3) "Selvam's note: the last one belongs at the top left. Where is Wednesday now?" (4) "One post too many pushed every square along by one. Start reading at Wednesday." (5) "Read the shapes, three squares to a row, from Wednesday down. The first is G."
- **Solution path.**
  1. *Perceptual aha.* The thumbnails are bright (big kolam) or dim (small): the grid is a picture made of pixels.
  2. As shown, the bright squares make slanted blobs, not letters (proved: no letters at all).
  3. *Mapping.* Selvam's page: "LAST ONE. TOP LEFT." Wednesday's post was meant to sit at the top left; today it is second.
  4. *Twist.* Today's post went in first and pushed everything one square along. Leave it out and read the grid in threes from Wednesday: a dim row, then G, H, O, S, T.
  5. **GHOST**.
- **Answer** `GHOST`. Gives `not_selvam` · Selvam's book · NOT SELVAM'S HAND (detail unchanged: every kolam he has put on her step since April is one line).
- **Uniqueness and rushed readings (proved).** Removing any one of the 91 posts gives letters only when it is today's (post 1). As shown: nothing. Skipping the top row: nothing. Reading oldest first: no word. Shifting the other way: nothing. The result does not depend on whether today's tile is bright or dim.
- **Shortcut checks.** No letters are drawn anywhere, so there is no pool to anagram and no order to read. GHOST is not in the story before the riddle. Risk worth naming: a player who already thinks "secret artist" might guess GHOST; no line or hint uses the word, and the five boxes alone don't suggest it.
- **Est.** 5 minutes. **Appeal.** Every teen knows an Instagram grid, puzzle feeds, and the pain of one extra post wrecking a planned grid. Seeing his name surface from ninety ordinary thumbnails is a proper wow, and it is the milk boy's own cleverness that clears him.
- **Story needs.** End of `after_notes`: Selvam's last lines become "Not my pages. Her page. All of it." and Divya takes a scrolling screenshot back to September. `after_practice` opens: "Big kolam, small kolam, ninety mornings: her page has been spelling GHOST. On Wednesday it sat right. Today's post pushed it along." Selvam: "She calls me her ghost." Selvam knew the page but not whose it was (consistent with the bible: the comments told him). Thursday's own plan (one line, for her birthday) can still be shown on his next page in the after-text. *Option:* if the story wants Divya's 1:40 am reel seeded here, the reel can be the extra tile instead of today's post (the proof is the same: one tile in front); not needed.
- **Tile art** `not_selvam`: the screenshot strip with the GHOST pixels lit, Wednesday's tile at the top left.
- **Art risks.** Bright vs dim must read as value, not colour (white flour vs grey slab): fine. The strip is narrow; the inset carries legibility for the captions.

### P2: "Ghost letters"

- **Trick.** Figure and ground: architects' shadow lettering. Each plan page has one capital drawn only by its drop shadow; you read the white letter the shadow outlines.
- **Story fit.** Selvam practises lettering for the architecture entrance exam in his plan pages' corners. Paati calls them his ghost letters.
- **Scene** `practice_scene`, 300x500: six loose cream pages on the shed floor (2 rows of 3, each 88x110, set at most 5 degrees askew), headed in his small capitals SAT, SUN, MON / TUE, WED, THU (13). On each: a tiny one-line plan (decoration only), and in the lower half a shadow-only capital: the 3x5 font in the script doubled (6 x 10 cells of 5 units, so 30 x 50 units), the letter itself left blank, only the shadow cells drawn in soft pencil grey, offset one cell. In each page's top margin a small 45-degree arrow (architects' light convention): on SAT, MON, WED, THU the arrow points down-right (light from the top left, shadows to the lower right); on SUN and TUE it points down-left (shadows to the lower left).
- **Player text.** Prompt: Selvam: "Look at my pages. Then look at her page." (Her page has posted SAT to WED; today's isn't his.) ANSWER `_ _ _ _ _`.
- **Hints.** (1) "The grey shapes aren't letters. What could cast them?" (2) "Each is the shadow of a white letter. Find the letter it hugs." (3) "Check each page's little arrow: where is the light coming from?" (4) "Two pages were lit from the other side." (5) "Her page posted Saturday to Wednesday. Read those."
- **Solution path.** (1) The grey shapes are drop shadows; the letters are the white gaps. (2) The arrow says which side each shadow falls. (3) Twist: SUN and TUE are lit from the top right. (4) Read SAT to WED: **GHOST** (THU's E was never posted).
- **Rushed (proved).** The grey shapes are no letter at all. Every page read as lit from the top left: SUN and TUE fit no letter (G?O?T). THU included: six letters for five boxes.
- **Shortcuts.** Letters exist only as shadows; for each page exactly one of the 26 capitals casts that shadow under its arrow (proved). GHOST not in the story before.
- **Est.** 4-5 minutes. **Appeal.** The "can you read this?" shadow-letter illusion goes round every WhatsApp group. But it doesn't prove he is the page's artist (the story has to say so), so it ranks second.

### P3: "Pressed through"

- **Trick.** Impressions: Selvam presses hard, so each page carries the faint dent of the letter on the page he wrote before it. The dents chain the loose pages into their order.
- **Scene** `practice_scene`, 300x500: seven loose pages on the shed floor, as they lie left to right, top to bottom. Each has a big pencil capital (30 units) and, elsewhere on the page, a pale embossed dent of another capital (light grey outline with a white highlight edge, 30 units). As they lie: S (dent O), E headed "THU" (dent T), G (dent N), R (dent A, an old plan), T (dent S), H (dent G), O (dent H). A loupe inset makes one dent clear.
- **Player text.** Prompt as P2. ANSWER `_ _ _ _ _`.
- **Hints.** (1) "Tilt your head: each page has a second, faint letter pressed into it." (2) "That dent came from the page lying on top of it in the book: the night before." (3) "Start from Thursday and walk back through the dents." (4) "One page belongs to some other week." (5) "Saturday's dent is Friday's letter, still in the book."
- **Solution path.** (1) Each page has a dent. (2) The dent is the previous page's letter. (3) From THU (E, dent T) back: T, S, O, H, G, and G's dent N is no loose page (Friday, still bound). The R page (dent A) joins nothing. (4) Forward, the five posted days: **GHOST**.
- **Rushed (proved).** Floor order: SGTHO (3 letters off any word). The dents read: ONSGH. The chain read backwards: TSOHG.
- **Shortcuts (proved).** (a) The seven pencil letters make 10 five-letter words (ETHOS, HORSE, OTHER, THOSE...). (d) Floor order hides no five-letter word. GHOST not in the story before.
- **Est.** 4 minutes. **Appeal.** "Ghost impressions" is a neat pun and a real detective trick. Risk: the backwards reading TSOHG can be spotted as reversed, so the twist bites less than P1's.

---

## TRACKER (Chapter 4): "The financier's box"

### T1 (pick): "Keep left"

- **Trick.** Road logic from everyday driving: the free app drops a dot every two minutes. Moving dots sit in the left lane (India drives on the left), so they show which way he went. Where he stood, the dots bunch across the road between two lodges facing each other; he pulls over to his left, so the lodge on his left is the stop. No chart, no ping list, one screen.
- **Scene** `tracker_scene`, 300x520: a phone (#12121a frame) with the app. Header (y 6-34, 13 units): "LAST NIGHT · A DOT EVERY 2 MIN · ACCURACY ±10 m". Map (y 40-515), flat town colours, roads drawn two lanes wide (14 units, dashed centre line). Coordinates below are the road centre line, y down.
  - **The route** (one path, drawn only by its dots): station stand (an auto under a platform roof) at (150,480) → north to (150,390) → west to (55,390) → north to (55,250) → east to (205,250) → south to (205,320) → east to (255,320) → north to the **Swamimalai stand** (gopuram outline) at (255,70).
  - **Moving dots** (r 2.5, white with a dark rim): about every 22 units along the route, each offset 4 units into the left lane for that direction of travel.
  - **Bunches** (3-5 dots jittered ±5 units across the centre line, so position alone doesn't pick a side), with a signboard (box, bed icon, name, 13 units) 18 units off each kerb. Left is the driver's left:
    1. (150,430) heading north: left PADMA (west), right ANBU.
    2. (95,390) heading west: left INDRA (south side), right KAMAL.
    3. (55,300) heading north: left LATHA (west), right DURGA.
    4. (110,250) heading east: left GANGA (north side), right VIJAY.
    5. (165,250) heading east: left RANI (north), right ELITE.
    6. (205,290) heading south: left ISWARYA (east side), right TARA.
    7. (230,320) heading east: left MEENA (north), right OM SAKTHI.
    8. (255,150) heading north: left SABARI (west), right BABU.
  - **Railway gate** at (55,350): a level crossing (rails across the road, a striped boom), a bunch of 4 dots, UMA LODGE on the left kerb (a train, not a stop).
  - **Lodges passed with no bunch:** CHITRA (150,455), HOTEL ARUN (55,275), PONNI (80,250), NALAN (255,250), EVEREST (255,110).
  - **The end:** a big blob of about 40 dots at the Swamimalai stand (three hours parked).
  - **Herrings:** from the station an east road with "KULAKKARAI ST" turning off (a kolam-dot marker, Paati's lane) and a south road arrow "THANJAVUR 40 km"; no dot on either. "Fuel 38%".
- **Player text.** Prompt: Murugan: "It knows where I've been better than my wife does." ANSWER `_ _ _ _ _ _ _ _`.
- **Hints.** (1) "A dot every two minutes. Where do the dots pile up?" (2) "Each pile sits between two lodges facing each other, across the road. GPS isn't sharp enough to say which." (3) "Look at the moving dots. Which side of the road are they on?" (4) "We drive on the left. To let passengers out he pulls over to his left. Which lodge is on his left at each pile?" (5) "One pile is at the railway gate. Trains don't stop at lodges." (6) "First pile, heading north: PADMA. P."
- **Solution path.**
  1. Dots every two minutes: where they pile up, the auto stood (eight piles, plus the big blob where it parked).
  2. Each pile straddles the road between two lodges: position alone doesn't decide.
  3. *Twist.* The moving dots run along one side of each road: the left lane, so they show which way he was going. An auto lets passengers out at its left kerb.
  4. At each pile, take the lodge on the driver's left: north (west side) PADMA, west (south side) INDRA, north LATHA, east (north side) GANGA, RANI, south (east side) ISWARYA, east MEENA, north SABARI. The railway-gate pile is a train: skip it.
  5. **PILGRIMS**. Never the lane, never the Thanjavur road; parked at Swamimalai.
- **Answer** `PILGRIMS`. Gives `swamimalai` · Murugan's tracker · MURUGAN AT SWAMIMALAI (detail: his auto never entered the lane or the Thanjavur road; parked at the Swamimalai stand till morning).
- **Rushed readings (proved).** Right-hand lodges: AKDVETOB (4 letters off any word). Of all 256 left/right mixes only all-left is a word. Railway gate counted: PIULGRIMS (9 letters). Every lodge the dots pass: 22 letters.
- **Shortcut checks (proved).** (a) The signboards' initials make 1,516 eight-letter words. (b) PILGRIMS is not in the story before the riddle. (d) All signboards in route order hide 2 eight-letter words (also CULPRITS); west to east and top to bottom hide no unique answer. (e) No screen rule works: the correct lodge is on the west, south, north and east side at different piles (always the upper/left sign gives a non-word, and so does always the lower/right).
- **Est.** 4-5 minutes; one screen, eight glances, one insight.
- **Why a casual Indian teen likes it.** It's a Rapido/Swiggy tracking map they already know, and the key is something every Indian knows without thinking: we keep left, and an auto pulls over to the left. The aha feels earned and is very desi without being regional.
- **Story needs.** End of `after_wardcall`: Murugan's line becomes "The free app only puts a dot on the map every two minutes. No times, nothing." (drop "how far the auto is from the station stand"). `after_tracker` stays (lodge runs, never the lane or Thanjavur road); "34 km all night" can stay as Murugan's spoken figure.
- **Tile art** `swamimalai`: the dot trail ending in the blob at the gopuram, the "THANJAVUR 40 km" arrow with no dots.

### T2: "Half size"

- **Trick.** Scale: the free app hasn't loaded the map (night, no data) and shows only the trail on its own grid with a scale bar. The auto carries a printed town map (on the back of its fare chart) at a different scale. Lay the trail on it from the station.
- **Scene** `tracker_scene`, 300x520. Top (y 30-230): the app, "MAP NOT LOADED · TRAIL ONLY" (13); a grey grid of 12-unit squares; scale bar "1 km" spanning **two** squares; N arrow; the trail from S: north 4 squares, east 2, north 2, east 4, north 2, east 2, north 6, with "●●" stop markers at 2, 4, 6, 8, 10, 12, 14 and 18 squares along it, and a P pin at the end. Bottom (y 240-515): the laminated printed map, streets on a 1 km grid (scale bar "1 km" spanning **one** square), the station stand at the origin; streets: north road (x 0, y -3 to 5), y 2 (x 0-3), x 1 (y 0-5), y 3 (x 1-5), x 3 (y 0-4), y 4 (x 2-5), x 4 (y 3-7), y 0 (x 0-4), y 5 (x 0-2); Kulakkarai St (x 2, y 0 to -2); Thanjavur road (x 0, y 0 to -3); Swamimalai stand at (4,7). Lodges (13 units) at: PADMA (0,1), INDRA (0,2), LATHA (1,2), GANGA (1,3), RANI (2,3), ISWARYA (3,3), MEENA (3,4), SABARI (4,5), ANBU (0,3), KAMAL (0,4), DURGA (2,2), ELITE (1,4), TARA (4,4), OM SAKTHI (4,6), VIJAY (2,0), BABU (3,1), UMA (0,-1).
- **Player text.** Prompt as T1. ANSWER `_ _ _ _ _ _ _ _`.
- **Hints.** (1) "The app's trail and the auto's map show the same streets." (2) "Start both at the station stand." (3) "It runs off the streets. Check the two scale bars." (4) "Half the size." (5) "Read the lodge under each stop marker."
- **Solution path.** (1) Overlay the trail on the printed map from the station. (2) At the app's size it goes 4 km up the north road and then off the streets: impossible. (3) Twist: the app's km is two squares, the map's one. (4) At half size every leg follows a street; the stop markers fall on PADMA, INDRA, LATHA, GANGA, RANI, ISWARYA, MEENA, SABARI: **PILGRIMS**.
- **Proved.** From the station the trail fits the streets only at half size (of x0.25, x0.5, x1, x2). Every lodge on the path: 11 letters. Never the lane or the Thanjavur road. Lodge initials make 221 eight-letter words; west to east and north to south hide none.
- **Est.** 4 minutes. **Appeal.** "Wrong scale" is a satisfying click, but overlaying by counting squares is a bit of admin.

### T3: "Every trip comes back"

- **Trick.** Parity: the app draws every drive as its own thin line beside the others, like strands of a rope. Every trip out comes back, except the last: odd strand ends mark where the night began and ended.
- **Scene** `tracker_scene`, 300x520: a road map with milestones every km (13 units) and the station stand at the centre. North road: PALANI 1, APSARA 2, VIJAY 3, SRIRAM 4. West road: MURALI 1, a fork at 2; river road ELITE 3, KAMAL 4; Swamimalai road 3, DURGA 4, ASHOK 5, the Swamimalai stand 6. East road to Kulakkarai St; south road "THANJAVUR 40 km". Strands per 1-km stretch (thin parallel lines, 3 units apart, zoom inset of the busy stretches): station-1 N 4, 1-2 N 4, 2-3 N 4, 3-4 N 2; station-1 W 3, 1-fork 3; fork-3 river 4, 3-4 river 2; fork-3 Swamimalai 3, 3-4 3, 4-5 1, 5-stand 1; east and south roads 0. Question: "Could his auto have gone to Thanjavur and back (80 km)? How far did it go?"
- **Player text.** ANSWER `_ _ km`, keys 0-9.
- **Hints.** (1) "Each thin line is one drive along that stretch." (2) "Every stretch is 1 km." (3) "Count the lines where roads meet: always even, except at two places. Why?" (4) "He started at the station and never came back from Swamimalai." (5) "Add up every line."
- **Solution path.** (1) Strands are drives. (2) At every junction strands come in pairs (there and back), except the station (start) and the Swamimalai stand (end): he parked there. (3) Each strand is 1 km: 34 km. (4) Far short of Thanjavur and back; never on the lane or Thanjavur road.
- **Proved.** Only the station and the stand have odd strand ends; one night's route uses every strand exactly once; total 34; rushed: each road once 12, adding a drive home 40.
- **Est.** 4 minutes. **Appeal.** "Odd means one-way" is a neat bit of maths, but it ends in counting and a sum, the answer is a number, and the twist is soft. Third.

---

## Picks

- **notes: N1 "Unpaid windows".** The clearest mapping between two parts of the picture, a twist that leaves the rusher three letters short, real chit-fund life, and a free seed for Murugan.
- **practice: P1 "The whole page".** A genuine visual wow from ordinary thumbnails, no kolam comparison, and the trick itself is the beat: only the planner of ninety mornings is the page's artist, and today's post broke his picture.
- **tracker: T1 "Keep left".** One short screen, a perceptual and everyday aha (keep left, pull over left), and a twist that can't be skipped: position alone never decides the side.

Proof: `npx tsx tools/puzzle-checks/v9-b.ts` → ALL CHECKS PASS.
