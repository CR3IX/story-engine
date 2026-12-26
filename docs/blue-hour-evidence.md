# THE BLUE HOUR: evidence (nine items and the case board)

Lead puzzle designer, Dec 26, 2026. Story: `docs/blue-hour-bible.md`. Proof: `npx tsx tools/puzzle-checks/blue-hour.ts` (from the repo root) ends with **ALL CHECKS PASS**. It holds every scene's clue values as data, runs each deduction, proves the answer unique, checks every rushed reading stops the player, runs the shortcut checks, and checks the ink (knots, evidence order, unique voice clips, calls closed, no answer in the story before its item).

## Conventions (all items)

- Every evidence item has the rule cards "Not all details will be important." and "Finding the answer may require multiple steps." Hints open one at a time.
- Kinds: `riddle` (typed answer; `format`: `_` is a box, `/` separates words, other characters are pre-filled; letters and digits only compared), `pick` (tap the parts of the scene that answer; `count` shown, so a wrong-sized pick says "Find N" and isn't checked), `order` (drag tiles into order), `caseboard` (final). Optional `draw: true` adds a finger highlighter layer with a Clear button.
- Scenes: flat SVG per `docs/art-direction.md`, viewBox 300 wide, outline 3, detail 1.5, text 13 units or more. Anything smaller that matters gets a zoom inset (circle, outline 3, thin leader line). No colour-only clue.
- `wrongFeedback` lines (never the answer) are listed per item.

## At a glance

| # | id | kind | trick | twist (what a rusher gets) | answer | min |
|---|---|---|---|---|---|---|
| 1 | glare | pick 4 | the copy inherited the photo's flaws | the 1978 snapshot's own glare hides a real boat (5 taps) | cloud + 3 dust dots | 4 |
| 2 | logbook | riddle | indented writing in raking light | two nights of grooves overlap; Wednesday says ALL QUIET | STUDIO LIGHT ON | 5 |
| 3 | spoon | riddle | a spoon's bowl turns the world upside down | a mirror reading fills the belt hooks; as-seen gives STUDIO (6) | STORE | 5 |
| 4 | bootprints | pick 1 | dust wears off a sole step by step | toes point in: they walked out backwards | the whitest print, by the lift | 4 |
| 5 | storecam | pick 4 | sightlines from a camera on a plan | the still is narrower than the room; the pillar alone hides 2 | A1 A3 C3 D3 | 6 |
| 6 | tape | riddle | torn edges fit like a jigsaw | a later strip sits between scrap and roll; DARA is one tooth off | INES | 5 |
| 7 | calliper | riddle | calibrate a cracked LCD | dead bars make a 2 look like a 3, and the calliper reads .88 shut | 25.00 | 6 |
| 8 | yardcam | order 6 | one-way change (a drying puddle) | the moon rises then sets: ordering by height fails | parcel, margit, fox, walker, empty, redcoat | 5 |
| 9 | bidform | riddle | wet ink set off across a fold | two lines, one struck: SIX HUNDRED doesn't fit | NINE HUNDRED | 5 |
| F | caseboard | caseboard | every clue removes one lot | the right lot is a portrait frame; "frame depth" leaves two | ORCHARD | 10-12 |

Nine different headline tricks. Two use reflection-like ideas (spoon, set-off), but they need different operations: one is a rotation, the other is reading back to front. The answers spread across picture taps, typed words, a number and an order. The clues all feed the board, and each removes a different lot.

---

## 1. `glare`: "The copy" (Chapter 1)

- **Story beat.** Minute one. Ines has proved it's a copy (the varnish is weeks old under UV). The question is how it was made. Yuki sends her catalogue photo, and Theo sends the only old photo of the real painting, from his grandmother's hallway in 1978.
- **Kind.** `pick`, `count: 4`, multi-select on the copy only.
- **Scene** `glare_scene`, 300 x 740, three versions of one master drawing of *The Blue Hour*.
  - **Painting master** (all coordinates relative to the painting's top-left; full size 280 x 210): blue curtain x 0-34, full height. Sky y 0-112 (gradient #2b3a67 to #c98a8a). Thin crescent moon at (176, 30), r 9. Lighthouse tower x 228-240, y 70-114 (white with a red band), lamp (234, 68). Its pale yellow beam is a wedge to the left, reaching x 150 and spanning y 56-80. Gulls are V-shapes 10 wide, stroke 2, at (214, 46) and (250, 34). Sea y 112-176. Boats: B1 at (70, 138), B2 at (124, 150), and B3 at (196, 156) with its mast tip and red pennant at (196, 128). Hull 22 wide, triangular sail. The woman's silhouette leans on the sill, x 36-90, y 70-210. Sill band y 176-210. Vase (150, 176-206) with three white flowers.
  - **The copy** (top, label "THE COPY · on Ines's easel" 13 units at y 14): painting at x 10-290, y 24-234, thin gilt frame. Bright, fresh colours. **Extra things painted in:** a soft pale "cloud", a rounded rectangle x 50-92, y 16-36 (#e9e2ee, rx 6). Three tiny dark round "birds" r 2: S1 (108, 58), S2 (134, 44), and S3 (178, 72), which sits inside the beam.
  - **Yuki's catalogue photo** (middle, label "YUKI'S CATALOGUE PHOTO · 3 weeks ago" at y 252): painting at x 10-290, y 262-472, identical to the copy. But the "cloud" is a crisp, bright white rectangle with a hard glossy edge (rx 3): a reflected softbox. The three dots are soft, blurred, perfectly round: sensor dust. Corner of a grey card outside the painting at the bottom right (herring).
  - **Theo's 1978 snapshot** (bottom, label "THEO'S PHOTO · 1978 · Grandma Greta's hallway" at y 490): rounded snapshot corners and a yellow cast (#f2d58a at 25%). Striped wallpaper behind, the painting in an old ornate frame at x 30-270, y 515-695 (scale 6/7). **No cloud, no dots.** A white flash glare (ellipse centred on B3's hull, rx 30, ry 20 at full scale) hides B3's hull and sail, **but B3's mast tip and red pennant poke out above the glare**. Gulls, moon, beam (faded by the cast), B1, B2, woman, vase and curtain are all visible.
  - **Tappables on the copy** (hit areas of at least 24 units): cloud, S1, S2, S3, gull 1, gull 2, moon, beam, B1, B2, B3, woman, vase, curtain.
- **Player prompt.** "Tap everything on the copy that was never on the painting." Count: **Find 4**.
- **Answer format.** Four taps: cloud, S1, S2, S3.
- **Hints.** (1) "The copy was painted from something. Which photo does it match exactly?" (2) "Theo's 1978 photo is the real painting. What does the copy have that it doesn't?" (3) "A flash can hide things, the way Yuki's lights added some. Look at Theo's glare." (4) "Something pokes out above the 1978 glare. Was that boat on the painting?" (5) "Yuki's softbox and the dust on her camera: four things."
- **Solution.**
  1. The copy matches Yuki's photo detail for detail, cloud and dots included.
  2. In Yuki's photo the "cloud" has a hard, glossy edge: a light reflected in the varnish. The dots are soft and round: dust on the camera sensor.
  3. Theo's 1978 photo of the real painting has neither. Those four were never on the painting.
  4. *Twist.* The 1978 photo is also missing the third boat. But that's under its own flash glare, and the boat's mast tip and pennant show above the glare. The boat was always there.
  5. Tap the cloud and the three dots.
- **The twist.** Absent from an old photo doesn't mean absent from the painting. A rusher who taps every difference from 1978 taps 5 and gets "Find 4".
- **Shortcut checks (proved).** Copy vs catalogue shows no differences (0 taps). "Every small mark in the sky" gives 5 (the gulls too). The three dots are drawn alike, so with 4 allowed you can't keep the boat by dropping one dot on principle. No answer letters are involved.
- **Clue** `from_photo` · **Painted from our photo** · "The 'cloud' and 'birds' are the glare and sensor dust in Yuki's catalogue shot. The copyist never saw the painting, only our file, cut to the stretcher: 61 x 46 cm. Whatever hides the original must be at least 61 x 46 inside."
- **wrongFeedback.** 5 taps: "Find 4." Boat 3 included: "Look above Theo's glare."
- **Minutes.** 3-4.
- **Config.** `{ kind: 'pick', scene: 'glare_scene', w: 300, h: 740, count: 4, targets: ['cloud','s1','s2','s3','gull1','gull2','moon','beam','b1','b2','b3','woman','vase','curtain'] }`.

## 2. `logbook`: "Kofi's Thursday" (Chapter 1)

- **Story beat.** Felix: "Kofi's log is too neat. Look at it." Felix's photo, with his torch held low across the page.
- **Kind.** `riddle`.
- **Scene** `logbook_scene`, 300 x 480. An open logbook on the guard desk. Left page x 10-146, right page x 154-290, y 30-460, ruled every 40 units from y 80. A torn stub (zigzag) along the gutter shows a page was removed.
  - **Left page (the neat rewrite)**, blue ink #2a4a9a, 13 units: "THU" at y 56. Then at y 80, 120 ... 360: "22:00 Locked up", "23:00 Round OK", "00:00 Round OK", "01:00 Round OK", "02:00 Round OK", "03:00 Round OK", "04:00 Round OK", "05:00 Round OK". Signed "K.M.".
  - **Right page (blank, raking light from the right)**, paper #f4efe2 with a light gradient. Grooves are drawn as embossed strokes: a white line, plus a dark line (#8a8070) one unit down and right for the deep layer only.
    - **Deep layer (Thursday)**, stroke 2, hand-printed capitals 14 units (panel fix: was 12), x 160: "THU" at y 56; then at y 80 + 40k: "22:00 LOCKED UP", "23:00 ROUND OK", "00:00 ROUND OK", "01:00 ROUND OK", "02:05 ROOF - AMA", "02:25 STUDIO LIGHT ON", "03:00 ROUND OK", "05:00 ROUND OK".
    - **Faint layer (Wednesday)**, stroke 1, white only (no shadow), shifted 10 down and 8 right (the pad slipped; panel fix: was 8 and 6, so less overlap on a phone): "WED" at (168, 64); then at y 88 + 40k: "22:00 LOCKED UP", "00:00 ROUND OK", "02:05 ROOF - AMA", "02:20 ALL QUIET", "04:00 ROUND OK". The faint lines sit tangled through Thursday's first five.
  - Herrings: a blue biro, a mug ("WORLD'S BEST DAD"), the torch.
  - Zoom inset over the right page, lines 4-6, at 2.5x. A **torch toggle** (panel fix) swaps the raking light from the right to the left: deep grooves keep their shadow, faint ones vanish into the paper, so depth reads without squinting.
- **Player prompt.** "Kofi rewrote his Thursday. What did he see when he came back?"
- **Answer format.** `_ _ _ _ _ _ / _ _ _ _ _ / _ _` -> **STUDIO LIGHT ON**.
- **Hints.** (1) "The right page is blank, but the torch shows grooves: a pen pressing through the page above." (2) "Some grooves are deep, some faint. Two different nights." (3) "Which night is which? Read the date at the top of each set." (4) "Compare Thursday's deep grooves with his neat page. What did he leave out?" (5) "He went up at 02:05. Read the line after that."
- **Solution.**
  1. The grooves are the torn-out page, pressed through.
  2. *Twist.* There are two sets: deep and faint, offset. The deep set is dated THU, the faint set WED.
  3. Thursday's deep lines against the neat page: two lines are missing, "02:05 ROOF - AMA" and "02:25 STUDIO LIGHT ON".
  4. He came back at 02:25 and saw **STUDIO LIGHT ON**.
- **The twist.** Wednesday's faint layer has a 02:20 line too, "ALL QUIET". Reading the wrong night gives a reassuring line that doesn't fit the boxes.
- **Rushed readings (proved).** Wednesday: ALL QUIET (3/5). The neat page: ROUND OK (5/2). The roof line: ROOF AMA (4/3). Mixed nights: STUDIO QUIET (6/5). None fits 6/5/2. Only one deep line fits the format.
- **Shortcuts.** The answer isn't in the story before (proved; the story avoids "light" until after this item).
- **Clue** `light_on` · **Kofi on the roof, studio lit** · "Every night at 02:05 Kofi goes up to the roof to call his daughter, with the roof key and the ladder-chain key on his belt. On Thursday, at 02:25, the studio light was on. Whoever did it had twenty minutes, and no ladder: nothing in a high bin."
- **wrongFeedback.** ALLQUIET: "That's Wednesday's grooves." ROUNDOK: "That's the page he rewrote."
- **Minutes.** 4-5.
- **Config.** `{ kind: 'riddle', scene: 'logbook_scene', w: 300, h: 480, format: '_ _ _ _ _ _ / _ _ _ _ _ / _ _' }`.

## 3. `spoon`: "Noodles at 01:59" (Chapter 2)

- **Story beat.** Kofi rings, ashamed. Every night at two he sends Ama a photo of his noodles. He forwards last night's, at 01:59, just before he went up. Felix adds this morning's photo of the key cabinet.
- **Kind.** `riddle`.
- **Scene** `spoon_scene`, 300 x 520.
  - **Kofi's photo** (y 10-330), white border, chip "Thu 01:59" (13 units) at top left. A white bowl of noodles, steam. A steel soup spoon rests in it with its bowl facing the camera: an oval x 110-210, y 120-250, with a steel gradient (the spoon is concave).
  - **In the spoon:** the cabinet behind Kofi, small and **upside down** (rotated 180°). A wooden board with 2 rows of 4 hooks. Keys **point up** from their hooks (the world is upside down). Kofi's head is upside down at the bottom of the bowl. As seen in the spoon, the empty hooks are: **top row 1st and 2nd from the left, bottom row 4th**. Everything else holds a key. No labels are readable in the spoon.
  - **Zoom inset** at (230, 80), r 56: the spoon's reflection at 3x, leader to the spoon.
  - **Felix's photo** (y 350-510), chip "Fri 08:41": the cabinet this morning, every key home and hanging down. Hook labels (13 units). Top row: ROOF, STUDIO, OFFICE, ANNEX. Bottom row: VAULT, LONG ROOM, STORE, LADDER.
  - Herrings: chopsticks, a phone propped on a mug, a sticky note "AMA 2:05" on the monitor.
  - In the feed (not the scene), Kofi's voice note: "The roof key and the ladder-chain key live on my belt all night."
- **Player prompt.** "Which key was already gone at 01:59?"
- **Answer format.** `_ _ _ _ _` -> **STORE**.
- **Hints.** (1) "The spoon shows the cabinet behind Kofi. Which way do the keys hang in it?" (2) "Keys hang down. In the spoon they point up. The inside of a spoon turns things upside down, not just left to right." (3) "Turn the spoon's picture all the way round: the top row becomes the bottom row, and left becomes right." (4) "Two empty hooks are Kofi's belt keys, roof and ladder. Do they land there?" (5) "The third empty hook: bottom row, second from the right."
- **Solution.**
  1. The keys point up in the spoon, so the picture is upside down: a concave spoon rotates the image.
  2. Rotate it back. The empty top-left and top-second become the bottom-right and bottom-third. The empty bottom-right becomes the top-left.
  3. On Felix's labels those are LADDER and ROOF (Kofi's belt, as he said), and **STORE**.
- **The twist.** Everyone expects the studio key. And a spoon isn't a mirror.
- **Rushed readings (proved).** As seen (no flip): ROOF, LADDER and STUDIO empty. That's consistent with the belt, but STUDIO has 6 letters for 5 boxes. Mirror (left-right flip): the belt hooks come out full (a contradiction) and three other keys go missing. Upside down only: the same contradiction.
- **Shortcuts.** The format leaves three 5-letter labels (VAULT, ANNEX, STORE), so a guess is 1 in 3, and nothing before points at STORE. The story never says "store" before this item (proved).
- **Clue** `store_key` · **Store key gone by 01:59** · "The basement store key was off its hook before Kofi went up, and back by morning. Whoever did this went down to the store first. That's where it went."
- **wrongFeedback.** STUDIO: "Count the boxes." VAULT or ANNEX: "Do the belt hooks come out empty?"
- **Minutes.** 4-5.
- **Config.** `{ kind: 'riddle', scene: 'spoon_scene', w: 300, h: 520, format: '_ _ _ _ _' }`.

## 4. `bootprints`: "The yard door" (Chapter 2)

- **Story beat.** Felix, excited: "Forget the keys. The yard door was unlatched this morning, and there are prints coming in. Someone broke in from the yard." His photo of the bay floor, from the top of a stepladder.
- **Kind.** `pick`, `count: 1`.
- **Scene** `bootprints_scene`, 300 x 380, the loading bay floor from above, grey concrete #8d9093 with a fine dust texture.
  - The lift's steel doors on the right edge, x 270-300, y 40-110, stencil "LIFT" (13 units). A torn sack of plaster at (262, 120) with a white heap spilling, r 20. The red yard roller door at the bottom left, x 0-60, y 300-380, stencil "YARD", latch hanging open. Stairs at the top left, x 0-50, y 0-60, "STAIRS".
  - **Chevron prints C1-C9**: boot soles 14 x 30 with chevron tread, from (240, 92) to (48, 284), step (-24, +24), alternating 6 units either side of the line. Short strides. **Every toe points up and right, toward the lift.** Whiteness (plaster opacity): C1 90%, then 10% less each print, so C9 is 10%.
  - **Kofi's flat prints K1-K6** (panel fix: the worked example): smooth soles with a heel block, from the top edge of the plaster heap toward the STAIRS, (252, 80) to (82, 35), passing above C1, toes pointing toward the stairs. Kofi's 03:00 round clipped the heap. Whiteness: K1 100% (the whitest print on the floor), then 11% less each. **His forward walk fades the way his toes point.**
  - Herrings: a pallet jack, a coil of strapping, a crate stencilled FRAGILE.
- **Player prompt.** "Felix says someone came in from the yard. Tap the first print the boot-walker made."
- **Answer format.** One tap: **C1**, the whitest print, beside the plaster at the lift.
- **Hints.** (1) "Two kinds of print: flat soles and chevron boots. The flat ones are Kofi's 03:00 round." (2) "Both trails picked up plaster at the heap. Which way does Kofi's fade, compared with where his toes point?" (3) "Plaster rubs off a sole a little with every step. Which end of the boot trail is whitest?" (4) "Kofi's toes point the way his white fades. The boots' toes point the other way." (5) "They walked backwards, from the plaster to the yard door. Start at the whitest boot print."
- **Solution.**
  1. Kofi's flat prints show how a normal walk looks: white at the heap, fading the way his toes point, toward the stairs.
  2. The chevron prints are white from the same heap, and the white fades print by print toward the yard door.
  3. Dust wears off as you walk. So the walker went from the lift to the yard door.
  4. *Twist.* The toes point the other way. They walked out backwards to fake a break-in. The first print is C1, at the plaster.
- **The twist.** "Prints coming in" were made going out.
- **Rushed readings (proved).** Following the toes: C9 at the yard door, which contradicts the fade (a walk from the yard would gain plaster, not lose it). Tapping the whitest print on the floor: K1, a flat sole, not the boot-walker. Kofi's trail fades with his toes, the boots' against.
- **Clue** `walked_out` · **Walked out backwards** · "Chevron-soled handler's boots walked from the plaster by the lift to the yard door, backwards, to fake a break-in. Someone inside left and wanted us looking outside. Only handlers wear those boots, and a handler packs the lots he checked himself: it's in a lot a handler checked."
- **wrongFeedback.** C9: "Where did the white come from?" Any K print: "Those are Kofi's flat soles."
- **Minutes.** 3-4.
- **Config.** `{ kind: 'pick', scene: 'bootprints_scene', w: 300, h: 380, count: 1, targets: ['c1'..'c9','k1'..'k6'] }`.

## 5. `storecam`: "No motion" (Chapter 2)

- **Story beat.** Margit: "The store camera recorded no motion all night, so nobody went down there." Felix agrees a little too quickly. You ask for the camera's still and the store plan.
- **Kind.** `pick`, `count: 4`, with a **ray tool** (panel fix): drag from the camera to draw a straight line that starts at the lens and runs to the wall. A finger line can't wobble. Up to four rays, with a Clear button.
- **Scene** `storecam_scene`, 300 x 560.
  - **The still** (y 10-250), monospace overlay "STORE CAM · 02:20 · NO MOTION" and slight noise. A wide sketch from high on the left wall, looking across the store: bins of upright frames, and the grey pillar close and right of centre, low, blocking part of the view. **Cut in half by the still's left edge: the green fire-exit door** ("FI" of "FIRE EXIT" visible). **Cut in half by the still's right edge: the red hose reel.**
  - **The plan** (y 290-530): plan box x 10-290, y 290-530 (280 x 240, plan coordinates = scene minus (10, 290)). Walls stroke 3. Camera icon on the left wall at plan (6, 120), with a short arrow pointing right (**no view cone**). Green fire-exit door on the top wall, plan x 126-146. Hose reel (red circle, r 6) on the bottom wall at plan x 124. Pillar: grey square, plan (84, 138) to (104, 162). Twelve bins, rectangles 22 x 12 centred at columns A x 52, B x 112, C x 172, D x 232 and rows 1 y 52, 2 y 124, 3 y 196. Each is labelled (13 units, just above it): A1 ... D3. "STORE DOOR" on the bottom wall at plan x 236-266. It lies in the pillar's shadow, which is why a night of "no motion" was possible (proved: the door and the walk from it to C3 are hidden). The service lift opens into the corridor outside this door, not into the store.
  - Herrings: a fire extinguisher, a rolling ladder chained to the wall, crates.
- **Player prompt.** "The store camera saw nothing all night. Tap every bin it can't see."
- **Answer format.** Count **Find 4**: **A1, A3, C3, D3**.
- **Hints.** (1) "The still shows exactly what the camera sees, edge to edge." (2) "What's cut in half at each edge of the still? Find both on the plan." (3) "Draw a line from the camera through the fire door, and one through the hose reel. Outside those lines it sees nothing." (4) "Now the pillar: lines from the camera past its corners. Behind it is hidden too." (5) "Two bins fall outside the view, two behind the pillar."
- **Solution.**
  1. The still's edges cut the fire door and the hose reel. On the plan, lines from the camera through them are the view's edges, at about 43° either side of straight ahead.
  2. *Twist.* The camera's view is narrower than the room. A1 (top left) and A3 (bottom left), close to the camera's own wall, fall outside it.
  3. The pillar's shadow from the camera covers C3 and D3.
  4. Hidden: **A1, A3, C3, D3**.
- **The twist.** The obvious blind spot is the pillar, but it only hides two bins.
- **Proved.** Every bin is wholly seen or wholly hidden, with all corners at least 2.5° from a view edge, so a finger-drawn line can't straddle a bin. Pillar only gives 2 bins and view edges only gives 2, both the wrong count.
- **Clue** `blind_bins` · **Blind bins** · "The store camera can't see bins A1, A3, C3 and D3, and the annex across the yard has no camera at all. Someone spent hours in the store without a single frame of motion. It's hidden where no camera looks."
- **wrongFeedback.** Only C3 and D3: "Is the still as wide as the room?"
- **Minutes.** 5-6.
- **Config.** `{ kind: 'pick', scene: 'storecam_scene', w: 300, h: 560, count: 4, rays: { from: [16, 410], max: 4 }, targets: ['a1','a2','a3','b1','b2','b3','c1','c2','c3','d1','d2','d3'] }`.

## 6. `tape`: "The scrap in the lift" (Chapter 3)

- **Story beat.** After Arthur's call, Ines rides the service lift and finds a scrap of blue-check paper tape on the floor. Four rolls in the building could have made it.
- **Kind.** `riddle`.
- **Scene** `tape_scene`, 300 x 460.
  - **The scrap** (y 10-150), label "FROM THE LIFT FLOOR": blue-check tape (check #3d6fd1 on cream), 46 wide x 70 long, horizontal on a white tile, torn at both ends.
  - **The copy's back** (y 160-300), label "THE COPY, BACK · this morning": canvas back and stretcher bars. Ines's white card "UV 07:40 · NOT OURS · I.D." is held on by **one strip** of the same tape, with both torn ends visible.
  - **Four rolls** (y 310-450), each with a short torn tail hanging, core labels 13 units: **INES** (studio bench, blue-check), **DARA** (trolley, blue-check), **FELIX** (trolley, blue-check), **YUKI** (plain blue painter's tape, wider).
  - **Torn ends** are 6-tooth zigzags, 3 units per height step, positive = a tooth sticking out (profiles, left to right across the tape):

    | edge | teeth |
    |---|---|
    | scrap, left end | 2, -1, 3, 0, -2, 1 |
    | scrap, right end | 1, 3, -2, 2, -1, 0 |
    | Ines's 07:40 strip, left end | -1, -3, 2, -2, 1, 0 |
    | Ines's 07:40 strip, right end | 0, 2, -3, 1, 2, -1 |
    | roll INES | 0, -2, 3, -1, -2, 1 |
    | roll DARA | -1, -3, 2, -2, 1, 1 |
    | roll FELIX | 3, 0, -1, 2, -3, 1 |
    | roll YUKI | 2, 1, 0, -2, 3, -1 |

  - A zoom affordance on each torn end (2x), and a **compare tray** (panel fix): tap any two torn ends to see them side by side, teeth facing, at 3x.
- **Player prompt.** "Whose roll did the scrap in the lift come from?"
- **Answer format.** `_ _ _ _` -> **INES**.
- **Hints.** (1) "Torn tape fits back together like a jigsaw: teeth into gaps." (2) "Try the scrap's ends against the rolls. Does any fit exactly?" (3) "Something was torn from a roll after the scrap. Look at the copy's back." (4) "Ines taped her note at 07:40. One end of her strip fits the scrap, the other fits a roll." (5) "Scrap, then Ines's 07:40 strip, then the roll it came from."
- **Solution.**
  1. The scrap's right end fits no roll exactly.
  2. *Twist.* A strip was torn after it: Ines's 07:40 strip on the copy. Its left end fits the scrap's right end tooth for tooth.
  3. Its right end fits the INES roll.
  4. So the scrap was the piece before Ines's morning strip, from her roll: **INES**.
- **The twist.** The tape chain runs through a later piece. Straight against the rolls, the nearest is DARA, one tooth off at the bottom edge (visible in the zoom).
- **Rushed readings (proved).** Exactly two edge pairs match in the whole scene (scrap to strip, strip to INES). DARA is 1 tooth off the scrap, and every other roll is 3 or more off. The scrap's left end matches nothing: it was torn off a longer strip.
- **Shortcuts.** The format leaves INES, DARA and YUKI (FELIX has 5 letters). DARA is the near-match trap, and YUKI's tape has no check print.
- **Clue** `studio_tape` · **Ines's tape** · "The scrap came off Ines's studio roll last night, the piece just before her 07:40 strip. Someone sealed something up with it: a paper backing, by hand. There was no time to unscrew a backboard."
- **wrongFeedback.** DARA: "Look at the last tooth." YUKI: "Is that the same tape?"
- **Minutes.** 4-5.
- **Config.** `{ kind: 'riddle', scene: 'tape_scene', w: 300, h: 460, format: '_ _ _ _' }`.

## 7. `calliper`: "Twenty-five" (Chapter 3)

- **Story beat.** Ines is stung but helps. If the original is hidden inside something, what size of gap does it need? She measures the copy's stretcher, which the copyist matched to ours, with her old calliper.
- **Kind.** `riddle`.
- **Scene** `calliper_scene`, 300 x 420. Ines's steel digital calliper drawn three times, stacked, each with a 4-digit seven-segment LCD "DD.DD" (digits 26 units tall). A diagonal crack runs across the window over digits 1 and 2. **Unlit and dead segments look the same: nothing.**
  1. **Jaws shut** (y 10-130). LCD: digit 1 lights a b c d f, digit 2 a b d e f, digit 3 all seven, digit 4 all seven. It reads like "0?.88" with broken zeros.
  2. **On the steel block stamped "10.00 mm"** (y 145-265). LCD: digit 1 b c, digit 2 a b d e f, digits 3 and 4 all seven.
  3. **On the copy's stretcher bar** (y 280-410), wood with a pencil mark "COPY". LCD: digit 1 **a b d g**, digit 2 **a d f g**, digits 3 and 4 all seven.
  - (Segments: a top, b upper right, c lower right, d bottom, e lower left, f upper left, g middle.)
  - Herrings: a ruler, a scalpel, Ines's coffee ring on the bench.
- **Player prompt.** "Ines measured the copy's stretcher with her old calliper. How deep is it?"
- **Answer format.** `_ _ . _ _ mm` -> **25.00**.
- **Hints.** (1) "Shut, it should read 00.00. On the block, 10.00. What does it actually show?" (2) "Some bars in the first two digits never light. Which? Compare with what the shut and block readings must be." (3) "Digit 1 can't light its lower-left bar. Digit 2 can't light its lower-right bar." (4) "And shut, it reads .88 too much. Take that off." (5) "Digit 1 on the bar is a 2 missing a bar, not a 3."
- **Solution.**
  1. Shut and on the block, the last two digits read 88, so the calliper adds 0.88. It was never zeroed.
  2. Digit 1 shows a 0 without its lower-left bar (e is dead). Digit 2 shows a 0 without its lower-right bar (c is dead).
  3. On the bar: digit 1 is a b d g. With e dead that's a **2**. A 3 would need c, which is alive in digit 1 (it lit for the "1"). Digit 2 is a d f g. With c dead that's a **5** (a 9 would need b, a 6 would need e, and both are alive).
  4. 25.88 - 0.88 = **25.00** mm.
- **The twist.** Two faults: dead bars, and a calliper that was never zeroed.
- **Rushed readings (proved).** Each digit has exactly one consistent reading. Reading a b d g as a 3 gives 35.88 or 35.00, ruled out by digit 1's shut reading (its lower-left bar is dead). Forgetting the offset gives 25.88, ruled out by the shut 00.88 and the block's 10.88.
- **Clue** `stretcher` · **A 25 mm stretcher** · "The copy's stretcher is 25.00 mm deep, cut to match ours. To hide the original behind another painting's canvas you need 25 mm of room: the frame's depth minus its own canvas."
- **wrongFeedback.** 2588: "What does it read with nothing in its jaws?" 3500 or 3588: "Which bar can't digit 1 light?"
- **Minutes.** 5-6.
- **Config.** `{ kind: 'riddle', scene: 'calliper_scene', w: 300, h: 420, format: '_ _ . _ _ mm' }`.

## 8. `yardcam`: "Six stills" (Chapter 4)

- **Story beat.** Margit: the yard camera only saves stills when something moves, and Thursday's power blip reset its clock. Every still from last night is stamped 00:00, so here are six of them, in no order.
- **Kind.** `order`, 6 tiles, shown shuffled as: walker, margit, redcoat, parcel, empty, fox.
- **Scene** six tiles `yard_1`..`yard_6`, each 280 x 158, one fixed view, overlay "YARD CAM · 00:00" on every still. The red bay door on the left. Wet cobbles in the middle with **a puddle** (blue-grey ellipse, ry = rx/4) at the centre bottom. The yard gate on the right, with the brass **bids box** (plaque "BIDS", 13 units) in its pillar. The roofline across at y 64, sky above, and **the moon** (r 8).

  | tile | puddle rx | moon x, height above roof | sky | what's in it |
  |---|---|---|---|---|
  | parcel | 55 | 40, 10 | night | a figure in a cap carries a flat brown-paper parcel into the bay |
  | margit | 47 | 105, 52 | night | a woman with an umbrella goes out through the gate |
  | fox | 40 | 150, 62 | night | a fox crosses the cobbles |
  | walker | 32 | 196, 48 | night | the cap, near the gate, **facing the building**, mid-step |
  | empty | 24 | 240, 22 | night | nothing |
  | redcoat | 16 | 278, 4 (half set) | dawn | a woman in a red coat posts an envelope in the bids box |

- **Player prompt.** "The yard camera's clock was reset by Thursday's power cut. Put its six stills in order, earliest first."
- **Answer format.** Order: **parcel, margit, fox, walker, empty, redcoat**.
- **Hints.** (1) "Something in every still only goes one way overnight." (2) "The rain stopped at dusk. What does a puddle do all night?" (3) "The moon doesn't just sink. It rises, crosses and sets. Watch where it is left to right, not how high." (4) "Biggest puddle first." (5) "The cap with the parcel comes first, the red coat at dawn last."
- **Solution.**
  1. The puddle only shrinks: order by size.
  2. The moon agrees, crossing left to right.
  3. *Twist.* By height the moon goes up and then down. A rusher who orders by "moon sinking all night" gets fox first, which the puddle contradicts.
  4. The night reads: the parcel comes in at dusk; Margit leaves; a fox; the cap crosses the yard facing the building (walking backwards, again); an empty yard; at dawn a red coat posts something in the bids box.
- **The twist.** The moon's height isn't one-way.
- **Proved.** Puddle order equals true order, the moon's x agrees, every puddle step is at least 180 units² (visible), and ordering by moon height either way contradicts the puddle. Only the last still has a dawn sky.
- **Clue** `parcel_in` · **In with a parcel, a bid at dawn** · "At dusk a cap carried a flat parcel in through the bay. Hours later the cap crossed the yard facing the building. At dawn a red coat posted an envelope in the bids box, which only takes forms for Saturday's sale. It's going out under the hammer tomorrow: a lot in Saturday's sale."
- **wrongFeedback.** fox first: "What does the puddle say?"
- **Minutes.** 4-5.
- **Config.** `{ kind: 'order', tiles: ['yard_walker','yard_margit','yard_redcoat','yard_parcel','yard_empty','yard_fox'] }`.

## 9. `bidform`: "R. Vey" (Chapter 4)

- **Story beat.** Margit empties the bids box: one form from dawn, a new phone bidder, "R. Vey", lots "by phone". The maximum bid is blacked out with a marker. She photographs it unfolded on her desk.
- **Kind.** `riddle`.
- **Scene** `bidform_scene`, 300 x 460. An A4 form, x 20-280, y 20-440, **one vertical crease down the middle at x 150**, with a soft shadow. Printed header across the top (13 units): "ASHGROVE'S · PHONE BID REGISTRATION · SATURDAY SALE".
  - **Left half** (x 20-150): printed fields with blue-black handwriting. "Name: R. Vey" (y 80). "Phone: will call 10:30" (y 120). "Lots: by phone" (y 160). "Maximum bid (in words):" (y 210) with **a solid black marker block over two lines** (y 226-274).
  - **Right half** (x 150-280): small grey printed terms (decorative bars; "CONDITIONS OF SALE" readable). Over them, faint blue-black **set-off**, each item at its mirror position across the crease and mirror-reversed: "R. Vey" (y 80), "will call 10:30" (y 120), "by phone" (y 160), and, level with the black block, **two mirrored lines**: at y 238 "SIX HUNDRED" with a mirrored strike-through line, and at y 262 "NINE HUNDRED". Capitals, 14 units.
  - Herrings: Margit's pen, a coffee cup ring, a paperclip.
- **Player prompt.** "R. Vey blacked out a maximum bid. How much?"
- **Answer format.** `_ _ _ _ / _ _ _ _ _ _ _` -> **NINE HUNDRED**.
- **Hints.** (1) "The form was folded in half while the ink was still wet." (2) "Wet ink prints onto the facing half, back to front." (3) "Look on the right half, level with the black block." (4) "Read it in a mirror, or right to left with each letter turned round." (5) "There are two lines. One is struck out."
- **Solution.**
  1. The crease plus faint mirrored writing means the form was folded wet, and the left half printed itself onto the right.
  2. The block was added after folding, but the set-off was already there, at the mirror position.
  3. Read it back to front: line 1 "SIX HUNDRED" is struck out. Line 2 is **NINE HUNDRED**.
- **The twist.** Two amounts. The first is the one she crossed out.
- **Rushed readings (proved).** The struck line SIX HUNDRED (3/7) doesn't fit 4/7. Read as it sits ("DERDNUH ENIN") it's gibberish.
- **Shortcuts.** NINE HUNDRED isn't in the story before (proved). No digits are on the form.
- **Clue** `max_bid` · **Up to nine hundred** · "R. Vey will bid by phone tomorrow, up to nine hundred. The lot that hides it has a top estimate of 900 or less, cheap enough to win without a fight."
- **wrongFeedback.** SIXHUNDRED: "That one's crossed out."
- **Minutes.** 4-5.
- **Config.** `{ kind: 'riddle', scene: 'bidform_scene', w: 300, h: 460, format: '_ _ _ _ / _ _ _ _ _ _ _' }`.

---

## F. `caseboard`: "Where is The Blue Hour?" (finale)

- **Story beat.** You have the method and the night. Margit sends her database list of every lot in the building big enough to hide a painting (frame over 50 cm): ten cards. The board puts the nine clues beside them. Not one person on staff knows which.
- **Kind.** `caseboard`, `final: true`. Tap a lot card to strike it, tap again to restore (a convenience, not checked). The answer is typed. Panel fix: the nine clues sit in a **sticky strip** of chips at the bottom of the screen. Tap a chip to read it while the lot cards stay in view, so there's no scrolling back and forth. The board never strikes anything for you.
- **Scene** `caseboard_scene`: the clue sheet as nine pinned cards (title + text) at the top, then ten lot cards in a 2-column grid (each card 140 x 200). Every lot card shows:
  - a **front thumbnail** drawn to scale (1 unit = 1 cm), so portrait and landscape read at a glance;
  - **title** (bold, 14 units) and **lot number**;
  - **size** "W x H cm" and **estimate**;
  - a **sale sticker**: green circle "SAT" or blue circle "MAR";
  - **"Checked:"** with initials;
  - **location**: "STORE · bin C3 · low" or "ANNEX · bin 2";
  - a **back thumbnail**: a paper backing with tape strips, or a hardboard with 8 screw heads;
  - a **side profile**: a bar for the frame depth with the canvas depth shaded, labelled "frame 55 · canvas 25" (mm).

  | lot | title | size cm | est. | sale | checked | location | back | frame / canvas mm |
  |---|---|---|---|---|---|---|---|---|
  | 21 | ORCHARD | 56 x 76 | 400-600 | SAT | F.M. | STORE C3 low | paper | 55 / 25 |
  | 17 | HARVEST | 58 x 44 | 300-500 | SAT | D.A. | STORE A3 low | paper | 60 / 25 |
  | 9 | REGATTA | 80 x 60 | 500-700 | SAT | F.M. | STORE C3 **high** | paper | 58 / 28 |
  | 33 | LANTERN | 70 x 55 | 600-900 | SAT | D.A. | **ANNEX** bin 2 | paper | 56 / 26 |
  | 26 | BALCONY | 75 x 60 | 200-400 | SAT | **I.D.** | STORE D3 low | paper | 65 / 25 |
  | 12 | HAMMOCK | 90 x 65 | 700-900 | SAT | F.M. | STORE **B1** low | paper | 62 / 30 |
  | 40 | CARAVAN | 64 x 50 | 400-600 | SAT | D.A. | STORE A1 low | **screwed** | 60 / 25 |
  | 5 | VILLAGE | 85 x 62 | 300-500 | SAT | F.M. | STORE D3 low | paper | **45 / 30** |
  | M-07 | MEADOWS | 70 x 90 | 500-800 | **MAR** | F.M. | STORE A3 low | paper | 60 / 25 |
  | 38 | SEASIDE | 66 x 50 | **2,000-3,000** | SAT | D.A. | STORE C3 low | paper | 57 / 25 |

  Card order on the board: shuffled as 26, 9, 38, 21, 5, 33, 12, M-07, 17, 40 (so the answer isn't first or last).
- **Player prompt.** "Every clue says something about where it's hidden. Which lot is The Blue Hour inside?"
- **Answer format.** `_ _ _ _ _ _ _` (the lot's title) -> **ORCHARD**.
- **How each clue applies** (each removes exactly one lot that nothing else removes):

  | clue | from | rule | removes |
  |---|---|---|---|
  | Painted from our photo | glare | room inside for 61 x 46, **either way up** | HARVEST (58 x 44) |
  | Kofi on the roof, studio lit | logbook | no ladder: low bins only | REGATTA (high) |
  | Store key gone by 01:59 | spoon | in the store | LANTERN (annex) |
  | Walked out backwards | bootprints | checked by a handler (F.M. or D.A.) | BALCONY (I.D., the restorer) |
  | Blind bins | storecam | A1, A3, C3, D3, or the annex | HAMMOCK (B1, seen) |
  | Ines's tape | tape | paper backing, not screwed | CARAVAN |
  | A 25 mm stretcher | calliper | frame minus canvas at least 25 | VILLAGE (45 - 30 = 15) |
  | In with a parcel, a bid at dawn | yardcam | in Saturday's sale | MEADOWS (March) |
  | Up to nine hundred | bidform | top estimate 900 or less | SEASIDE (3,000) |

- **Hints.** (1) "Take one clue at a time and strike every lot it rules out." (2) "Each clue rules out exactly one lot." (3) "Size: could a 61 x 46 canvas go in on its side?" (4) "Depth: it's the room behind the canvas that counts, not the frame." (5) "The camera clue counts the annex as blind." (6) "Only one portrait frame is left standing."
- **Solution.** Apply the nine rules. One lot survives: lot 21, **ORCHARD**, a portrait frame 56 x 76. The 61 x 46 canvas goes in on its side (46 across 56, 61 down 76), in the blind, low bin C3. Felix checked it, it has a paper backing and 30 mm of room, it's in Saturday's sale, and it's estimated at 400-600.
- **The twist.** The answer is a portrait frame. A rusher who thinks "a wide painting needs a wide frame" strikes ORCHARD and has **nothing** left. A rusher who reads frame depth instead of room keeps VILLAGE too and has **two** left. Both stop.
- **Why it's a true meta.** The answer is built only from the clues together. Without any one clue, exactly two lots remain (proved for all nine). With any five clues the board is down to five lots or fewer, so progress shows. The story never names ORCHARD or any lot number before the board (proved). All ten titles have seven letters, so the boxes give nothing away.
- **wrongFeedback.** Another lot's title: "Which clue does that one break?" Nothing left: "Could the canvas go in on its side?"
- **Reveal** (story `finale`): Ines opens *Orchard*'s back. *The Blue Hour* lies behind its canvas, sideways. The label says "Checked F.M., Thu 16:10". Then the voice notes.
- **Minutes.** 10-12.
- **Config.** `{ kind: 'caseboard', final: true, scene: 'caseboard_scene', clues: [all nine], cards: [the ten lots above], strike: true, format: '_ _ _ _ _ _ _' }`.

## Clue sheet (all nine, as the player sees them)

| id | title | text |
|---|---|---|
| from_photo | Painted from our photo | The "cloud" and "birds" are the glare and sensor dust in Yuki's catalogue shot. The copyist never saw the painting, only our file, cut to the stretcher: 61 x 46 cm. Whatever hides the original must be at least 61 x 46 inside. |
| light_on | Kofi on the roof, studio lit | Every night at 02:05 Kofi goes up to the roof to call his daughter, with the roof key and the ladder-chain key on his belt. On Thursday, at 02:25, the studio light was on. Whoever did it had twenty minutes, and no ladder: nothing in a high bin. |
| store_key | Store key gone by 01:59 | The basement store key was off its hook before Kofi went up, and back by morning. Whoever did this went down to the store first. That's where it went. |
| walked_out | Walked out backwards | Chevron-soled handler's boots walked from the plaster by the lift to the yard door, backwards, to fake a break-in. Someone inside left and wanted us looking outside. Only handlers wear those boots, and a handler packs the lots he checked himself: it's in a lot a handler checked. |
| blind_bins | Blind bins | The store camera can't see bins A1, A3, C3 and D3, and the annex across the yard has no camera at all. Someone spent hours in the store without a single frame of motion. It's hidden where no camera looks. |
| studio_tape | Ines's tape | The scrap came off Ines's studio roll last night, the piece just before her 07:40 strip. Someone sealed something up with it: a paper backing, by hand. There was no time to unscrew a backboard. |
| stretcher | A 25 mm stretcher | The copy's stretcher is 25.00 mm deep, cut to match ours. To hide the original behind another painting's canvas you need 25 mm of room: the frame's depth minus its own canvas. |
| parcel_in | In with a parcel, a bid at dawn | At dusk a cap carried a flat parcel in through the bay. Hours later the cap crossed the yard facing the building. At dawn a red coat posted an envelope in the bids box, which only takes forms for Saturday's sale. It's going out under the hammer tomorrow: a lot in Saturday's sale. |
| max_bid | Up to nine hundred | R. Vey will bid by phone tomorrow, up to nine hundred. The lot that hides it has a top estimate of 900 or less, cheap enough to win without a fight. |
