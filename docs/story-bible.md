# TWO LOOPS: story bible (Case 1, round-3 revision)

Lead story director, Dec 26, 2026. Built on Pitch A, revised for every must-fix in `docs/focus-group-rounds2-3.md` (items 1 to 12). This file is the source of truth for `cases/two-loops/` (story.ink, case.ts, art). Grid coordinates in data are 0-based `[row, col]` from the top left. Hints say "top row", "second column" and so on. v9 (Dec 26): the meta, the timelapse moon and the "only car" lines follow `docs/finale-v9.md`. v10 (Dec 26): all ten riddles and the finale follow one consolidated spec, `docs/riddles-v10.md` (proof `tools/puzzle-checks/two-loops-v10.ts`); this bible is updated to match.

---

## 1. Logline

At 9:58 pm your grandmother sent you a voice note: "I'm coming. Wait for me." By morning the lane says she drew her dawn kolam and ran off with the chit money. But Paati's one rule on that step is a single unbroken line, and this morning's kolam has two loops.

## 2. Setting, clock, player

- **Place.** Kulakkarai Street, a temple-tank lane in Kumbakonam, Tamil Nadu. Fictional street, fictional people. Twelve houses, one neem tree, a stone mandapam on the tank steps at the far end, Selvam's tin shed at the main-road corner.
- **Day.** An ordinary Thursday. It is Rukmini Paati's 75th birthday. No festival.
- **Clock.** 6:40 to 10:00 am. At 10 the chit families meet on Paati's step for the month-9 draw, and the police come to record her as an absconder.
- **Player.** Paati's grandchild, any name and gender, who works in Bengaluru and took the overnight bus home for the birthday. Their parents work in Muscat (never on screen).
- **What they call the player.** Only family-close people use **Kannu** (a Tamil endearment): Paati, Jaya Akka and Ravi Mama. Everyone else uses the ink variable `{name}`. The engine must set `name` from the player's chosen name.
- **Three things explained in one line each, early.** Paati = grandmother ("Your grandmother, who has never once called anyone twice"). Kolam = the rice-flour drawing at the door every morning. The chit = everyone's monthly savings in one tin; each month one family takes the pot.
- **Language.** Short texting-length English. Tamil speakers code-switch where a real speaker would and the context carries the meaning, never as garnish, never subtitled: *edu* (pick up), *vaa* (come), *seri* (okay), *illa* (no), *aamaa* (yes), *theriyum* (I know), *podhum* (enough), *kadavule* (God), *paavam* (poor thing), *enna aachu* (what happened). No meme slang, no "aiyo" refrain.

## 3. Cast

| Who | Age | Public face | Secret (not a crime unless marked) | Voice |
|---|---|---|---|---|
| **Rukmini Paati** | 75 today | Retired maths teacher, keeps the lane chit tin. Her own rule for her kolam: one unbroken line, every morning. Leaves Kannu a puzzle on every visit. | Her knee went last March. She hasn't drawn her own kolam since; Selvam does, and she pays him. | Offstage till noon. Dry, exact, proud. |
| **Jaya Akka** | 44 | Tuition teacher two doors down, Paati's old student, drives a grey hatchback that parks under the neem. Composed, kind. Her daughter Nila is in first-year medicine in Madurai; Paati told the whole temple Nila got in on marks. | **Small secret, confessed in chapter 2:** early cataract, both eyes; she hasn't driven after dark since August and hides it from the tuition parents; surgery put off "till next year". **CULPRIT:** Nila's seat is management quota, not merit; the second instalment is due Monday. | Teacher's precision, few words. |
| **Ravi Mama** | 48 | Paati's son, across the river, loud, two phones. | Jobless since October, still leaving home at nine with a tiffin. Car repossessed Tuesday. Recovery agents ring Paati's landline (a 2019 loan form) and got his new number too, so it rejects every call after 9 pm. Pulled the landline plug at 9:33 pm. Didn't go home last night: two men sat at his gate, so he slept in the tank mandapam at the end of Paati's lane. **Live suspect into the meta.** | Loud, wounded, big-hearted. |
| **Divya** | 24 | Ravi's daughter, lives upstairs at Paati's for her third CA attempt. Deadpan. | Runs @onelinekolam (200k followers): an old phone taped to her window grille shoots the step at 6:00 and auto-posts at 6:02; she hasn't looked at a post since Diwali. Wants to quit CA for design school. Phone on study mode (do-not-disturb, 9 pm to 6 am); lied that she slept at eleven-thirty: she worked on her portfolio till 1:30. **Herring, chapters 4-5.** | Deadpan, short. |
| **Murugan** | 34 | Auto driver and chit collector. Drives Paati to her BP doctor in Thanjavur monthly. Paati taught him fractions free in Class 9. | Three months behind on his own chit; runs night lodge trips (station to the Swamimalai lodges for the morning pooja), sleeps in the auto there, comes home lights-off. **Herring, chapters 3-4.** | Practical, grudging. |
| **Selvam** | 17 | Milk boy on a cycle, Class 12, wants architecture. | Has drawn Paati's kolam every morning at 4:45 since her knee; carries kolam flour on his cycle. **Herring, chapters 2-3.** | Shy, exact about times ("4:46. Not 4:45."). |
| Gomathi Akka (No. 9) | 50s | Chit member. Her daughter's wedding is this month; her share of the tin is the wedding gold. Not a joke: real stakes. | | Sharp, frightened, fair. |
| Sundaram (No. 14) | | Chit member, lane group only. | | |
| Nurse, Matron | | Female Ward 7, Cauvery District Hospital, Thanjavur (fictional). | | Brisk, a little Tamil. |

### Cast card (who's-who panel)

Shown in a panel the player can open any time; each card appears once the character has been introduced. Portraits 120x120, screenprint style, round head, dot eyes, character from eyebrows, hair and one prop.

| Card | One-line role | Art notes |
|---|---|---|
| Rukmini Paati | Your grandmother. 75 today. Missing since last night. | Grey hair in a low bun, maroon saree, reading glasses on a chain, raised eyebrows. Skin #c98f5f. Prop: a steel tumbler. |
| Jaya Akka | Two doors down. Paati's old student, tuition teacher. | Neat plait, small gold studs, cotton saree in turmeric, eyebrows slightly drawn together. Skin #e2b07f. Prop: phone in hand. |
| Ravi Mama | Paati's son, your uncle. Two phones, one at each ear. | Thinning hair #3b2418, moustache, half-sleeve shirt, sweat patch drawn as a flat darker shape. Skin #a86f47. Prop: two phones. |
| Divya | Your cousin, upstairs at Paati's. CA attempt three. | Short hair tied low, oversized hoodie, round glasses, flat expression. Skin #c98f5f. Prop: a sketchbook under one arm. |
| Murugan | Auto driver, chit collector, drives Paati to her BP doctor. | Close-cropped hair, khaki uniform shirt, towel on one shoulder. Skin #8a5437. Prop: auto key on a red thread. |
| Selvam | Milk boy, Class 12. Knows the kolam better than anyone. | Side-parted hair, school uniform under a sweater, ink-stained fingers. Skin #673d28. Prop: a cloth pouch of kolam flour. |
| Gomathi Akka | No. 9. Her daughter's wedding money is in the tin. | Jasmine in her hair, grey streak, arms folded. Skin #e2b07f. Prop: a wedding-invitation card. |

## 4. The truth

### What happened (Wednesday night to Thursday noon)

| Time | Event |
|---|---|
| 5:00 pm | Paati chalks a welcome puzzle for Kannu on her gate slate: one 3x4 sikku kolam with letters round its edge and a star at one corner, "Kannu - from my star, round my line, home again." She hides two lines in it; hers, from the star, passes F R I D G E, where her sweets card waits. Her magnifier hangs from the slate's string. |
| 8:30 pm | Kannu's overnight bus leaves Bengaluru (no charging port). |
| 9:00 | Divya's phone goes into study mode (do-not-disturb till 6 am). Headphones on, portfolio open. |
| 9:04 | Selvam strings the "HAPPY 75th PAATI" banner across the lane, gate to neem. |
| 9:15 | Jaya, home from tuition, photographs the banner from her step for the old-students' group. Her car is in the frame, under the neem, and so is Ravi, at Paati's gate with the cake box, just arriving. |
| 1:40 am | Divya posts a 'night session' reel of her hands lettering: the first thing she has posted herself since Diwali. It goes into her page's grid between Wednesday's and Thursday's kolam posts. |
| 9:15 | Elsewhere, an afternoon Bengaluru-Kumbakonam bus of another operator overturns near Thanjavur. |
| 9:21-9:38 | Ravi drops the cake and photographs it at 9:21 (the plug still in, reflected in the dark TV); unplugs the landline while Paati is in the kitchen; photographs the boxed cake at 9:33 (the plug on the floor); leaves, and sends both photos to the family at 9:38. |
| ~9:35 | Kannu's phone dies past Hosur. |
| 9:40 | TV ticker: "Bengaluru-Kumbakonam bus overturns near Thanjavur; injured taken to Cauvery District Hospital." |
| 9:42-9:57 | Paati rings Kannu 11 times (switched off), Ravi's new number at 9:44, 9:47, 9:50 (auto-rejected), Divya at 9:52 and 9:54 (silenced by study mode). Calls up the stairs: headphones. She can't climb them. |
| 9:50 | Ravi's wife texts him: two men are sitting at their gate. He turns back from the bridge. |
| 9:58 | Paati's voice note to Kannu. She skips her 10 pm BP tablet. |
| 10:00 | Paati at Jaya's door. They argue on the step (Gomathi, No. 9, hears raised voices, then shuts her window): Jaya says she doesn't drive after dark; Paati says then she'll walk. |
| 10:05 | Jaya gives in and drives her to Thanjavur, slippers on Paati's feet, handbag on her lap, at forty km/h behind lorry tail lamps. In the car Jaya rings Kannu from Paati's phone: off. |
| ~11:00 | Ravi beds down in the stone mandapam on the tank steps at the far end of Paati's lane, rather than go home past the men. |
| 11:10 | Casualty. Jaya half-lifts Paati out of the car; Paati's left slipper (blue, safety-pinned strap) stays in the passenger footwell. The crash list has no Kannu. Paati laughs with relief and makes Jaya promise: nothing in the lane group, "I'll be home for breakfast and nobody needs to know I came running like a fool." |
| 11:35 | Her BP spikes; she faints. |
| 12:00 am | In the corridor, numb, Jaya keeps a promise to the old students and posts the 9:15 photo as her midnight WhatsApp status: "Happy 75th, Rukmini Teacher. My first maths teacher." Innocent when posted. |
| 12:20 | Casualty doctor: possibly a small stroke (a TIA); scan in the morning; sedated, asleep till noon; "she may not remember tonight clearly." |
| 12:50 | Admitted to Female Ward 7 (where she stayed after her knee operation). One slipper, right foot, kept under the bed. |
| 12:55 | Matron: only family may stay at night. Jaya writes relation "granddaughter", leaves the phone blank, and, as the ward has attenders do, writes her name in capitals across the perforation; the register's half shows only the bottom of the letters, a scrawl. The register keeps the stub; she keeps the counterfoil, a pale-green attender pass. The stub and the pass share one printed lotus, torn along a machine zigzag. |
| 1:00 | Matron's tea rings the register page. |
| 1:10-1:40 | The ward rings the number in Paati's knee-operation file, the landline: dead. Jaya rings it four times herself: dead. Ravi's old number "does not exist" (he gave the SIM up in October). Kannu: off. She has no number for Divya. Paati's phone is locked. |
| 1:40 | Jaya types the whole night into the lane group. She doesn't send it. |
| 1:40-3:00 | She holds Paati's hand. The handbag (phone, house key) is in her lap. Monday's instalment. The doctor's words. She decides. |
| 3:00 | Leaves. Switches Paati's phone off. At the gate the guard checks her pass; she tucks it behind the kolam sticker on her dashboard and forgets it. |
| 4:05 | Parks under the neem; her trip meter, zeroed at her last fuel stop on Wednesday afternoon, reads 81.6 km (Thanjavur and back). A car door. Ravi, half asleep in the mandapam, hears it. |
| 4:10 | Lets herself into Paati's house with Paati's key. Tin key off its hook in the kumkum box (kumkum on her fingers; it ends up on her gear knob); cash into Nila's old school bag; carries the tin out. |
| 4:15 | Draws the dawn kolam by phone torch, copying the sticker on her dashboard as it sits, sideways. Two linked loops. Picks the tin up again with floury hands. |
| 4:22 | Drives the empty tin to Selvam's unlocked shed at the main-road corner and leaves it under the milk crates, key in its padlock; her floury hands leave rice flour on the steering wheel, her kumkum fingers a smudge on the gear knob. The bag goes in her boot. Home by 4:30. |
| 4:46 | Selvam arrives to draw Paati's kolam and finds one already there, wrong. Copies it into his book with question marks; doesn't knock. |
| 4:50 | Murugan's auto comes in lights-off from Swamimalai. Selvam sees it. |
| 6:00 | Study mode ends. Divya sees Paati's two missed calls. The grille phone (upstairs, above the door, so the door is at the bottom of every photo) shoots the step; the page auto-posts at 6:02. By 6:05 the comments say "that's two loops??" and "300+ days of one line and today two". |
| 6:10 | Divya comes down: Paati gone, kumkum box open, tin gone. Calls Ravi. He is at the gate in two minutes ("from across the river"). |
| 6:15 | Gomathi posts in the lane group: "Rukmini teacher left at dawn with the chit tin." Ravi sends Murugan to meet Kannu's bus. |
| 6:40 | Kannu's phone revives on a tea stall's charging board: 11 missed-call alerts, one voice note. **Game starts.** |
| 10:00 | Chit meeting; police. |
| Noon | Paati wakes. Scan clear: her BP and the missed tablet, not a stroke. She remembers. |

### Jaya's plan, as she believed it

Jaya is intelligent and desperate, so her lie stays close to the truth.

1. **Tell the lane most of it.** Paati did come to her door at ten, and the voice note says she meant to travel. So Jaya admits the visit, says she sat her down and walked her home at 10:15, and that Paati said she'd go to Bengaluru herself if Kannu hadn't called by morning.
2. **Let one true shame stand in front of the lie.** When Gomathi says she heard shouting, Jaya confesses the argument and her eyes. Both are true. Murugan confirms the eyes. "Jaya can't drive at night" becomes something the whole lane believes, and her lie (she didn't drive) hides behind it.
3. **Make the morning look normal.** A dawn kolam means Paati was home at dawn and left after it. The empty kumkum box and missing tin read as an old woman who panicked and took the money. Jaya didn't know Selvam draws the kolams.
4. **Her alibi.** Her midnight status shows her car under the neem. Her car is under the neem at dawn. And everyone now knows she can't drive after dark.
5. **If Paati is found.** The hospital can only ring a dead landline. The doctor said Paati may not remember the night. The register says a "granddaughter" brought her, which points at Divya; Murugan's auto was out all night; Ravi was nowhere he says he was. Jaya sees each of these happen and lets them stand.

It fails because of a milk boy who knew the line should be one, a slipper nobody looked for, a teenager's timelapse with a tree in it, a cake box in her own photo, and two pieces of paper on her own dashboard.

### Why nobody reached anybody (round-3 holes closed)

- **Paati to Divya, upstairs.** Two calls at 9:52 and 9:54, silenced by study mode; Divya in headphones; Paati can't climb the stairs. Verified on Divya's screen in chapter 2 (card `divya_calls`); it is why Divya came down at 6:10.
- **Paati to Ravi.** Three calls to his new number, auto-rejected after 9 pm because the agents got that number too. Verified on his phone in chapter 3.
- **Paati to Kannu.** Eleven calls and the voice note; phone dead past Hosur.
- **Jaya to anyone, at the hospital.** Paati asked her at 11:10 to keep it out of the lane group. After the faint, she rang the only family number she had, the landline, four times (dead; the ward rang it too). Ravi's old number no longer exists. Kannu was off. She had no number for Divya. At 1:40 she typed it all into the lane group and didn't send it: that is the moment she chose. Her midnight status went to the old-students' group, not the lane, which is why the lane saw a birthday wish and nothing else.
- **The hospital to the family.** Only the landline was in Paati's file, and Jaya had her phone. When Ravi plugs the line back in, it rings at once: the ward.
- **Divya's page posting two loops.** The grille phone shoots and posts automatically; Divya reads only the follower count. The comments are how Selvam (and the player) learn whose page it is.

## 5. Round-3 must-fix map

1. **Elimination.** Jaya is "cleared" in chapter 2 by a true confession (the argument, her eyes) that Murugan confirms. Ravi stays a live, motivated suspect into the meta: pulled plug, rejected calls, broke, a key, lied about going home, slept fifty steps from her door, was at the gate two minutes after Divya called. His one piece of testimony ("a car door at four") is laughed off with Jaya's own alibi.
2. **Motive seeded.** A stethoscope on Jaya's passenger seat in minute one; Paati's notebook reads NILAS FEES and Jaya says Paati offered help and she refused; Divya mentions Paati boasting that Nila got in on marks; Jaya takes a call at the gate in chapter 4 ("Monday. Yes. I said Monday.").
3. **Meta is a board that spells its answer** (section 8, v10): all ten pieces each belong on one detail of four morning pictures; seven land in one car, and read from the left, one letter further into each caption, they spell CHEATER (two of those letters come straight out of riddle answers, AHEAD and GHOST). The lane's 6:15 word TEACHER has the same letters. The story never says the lane has only one car.
4. **Communication holes.** Section 4, "Why nobody reached anybody". Paati's calls are identical in bible and script: Kannu 11, Ravi 3 (9:44, 9:47, 9:50), Divya 2 (9:52, 9:54).
5. **Divya's two-loop post.** Auto-post from the grille phone; the comments are a clue.
6. **Names.** Before the first puzzle the player meets five: Paati (voice note), Murugan, Jaya Akka, Ravi Mama, Selvam. The lane group shows house numbers. Divya arrives after puzzle 1, Gomathi is named in chapter 2. Paati, kolam and chit each get one explaining line. Cast card list above; chapter recaps in section 7 and as `#recap:` tags on each chapter title.
7. **Kannu** only from Paati, Jaya, Ravi.
8. **Authenticity.** No night darshan: Murugan runs lodge trips from the midnight train to the Swamimalai lodges for the morning pooja. "One line" is Paati's own rule ("Most people's sikku kolam has two, three, ten loops. Hers is one."). The matron doubts "granddaughter".
9. **Paati's notes.** v10: her back page is PAY THE over a 12x4 square of capitals; the chit register on the facing page, same shape, is her grille: the unpaid boxes (empty or only pencilled) are windows (riddle `notes`). Last quarter's page, with her answers written under its square, says RAVI NO CAR, DIVYA NOT CA, NILAS FEES.
10. **Register-stub puzzle cut.** The nurse sends the stub photo; `wardcall` gives it. v10: Selvam sized every morning's kolam big or small since September so that Divya's three-wide grid spelled GHOST as of Wednesday ("LAST ONE. TOP LEFT."); two posts went on top since (today's two loops and Divya's 1:40 reel).
11. **Cringe list cut**: the last-bus look, the phone festival, "Rude. Accurate.", "Enna, then who?", Divya's pencil hair, Gomathi's money joke, "the bus slept on you", "servicing the moon". Jaya's confession is broken by two player choices; one line says what happens to Jaya and Nila.
12. **Tamil** per section 2.

## 6. Pieces

| id | label | value (caption on the tile; v10, final) | detail | from | board art (piece tile, 120x120) |
|---|---|---|---|---|---|
| `two_loops` | The doorstep kolam | NOT ONE LINE | Two closed rings, linked corner to corner. Paati's line is always one. | kolam | The restored 4x4 kolam, white flour lines on slab grey, rings running top-left to bottom-right. |
| `kumkum` | The kumkum box | FRESH KUMKUM | The tin key's brass hook in the kumkum box is bare, with kumkum dust round it. Whoever took the key got kumkum on their fingers. | sweets | The open kumkum box from above: red powder, a bare brass hook, a red fingertip smear on the lid's edge. |
| `gone_before_dawn` | Divya's photos | AHEAD OF THE KOLAM | Her slippers left before the kolam went down. The pin is on her left one; the nurse has the right. | slippers | Paati's left slipper alone, top-down: blue rubber, a safety pin through the strap. |
| `paatis_notes` | Paati's notebook | CHIT BOOK: NILAS FEES | Her chit book: PAY THE ARTIST, and last quarter's page: RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Nila is in first-year medicine. | notes | A crop of last quarter's page: only the line NILAS FEES in Paati's ink. |
| `not_selvam` | Selvam's book | GHOST: NOT HIS HAND | Selvam drew her step for eleven months, every kolam one line. The two loops came from another hand, which left rice flour on the tin lid. | practice | Selvam's book open at WED: "LAST ONE. TOP LEFT." beside a small one-line plan. |
| `line_pulled` | Ravi's cake photo | LINE PULLED 9:33 | Ravi's photo from Paati's hall: the boxed cake, string tied in a cross, round bakery sticker; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38. | cake | Crop of photo B: the shut white cake box, string tied in a cross, round sticker "BAKED 9:12 PM", the plug on the floor in the TV behind. |
| `ward7` | The caller ID | FEMALE WARD 7, 40 KM | Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon. | wardcall | The cracked LCD strip with half-lit digits. |
| `attender_stub` | The register stub | COUNTERPART MISSING | Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus. Its counterpart, the attender pass, went with her. | wardcall | The stub on cream paper with a tea ring: "WARD 7 · 12:55 · Relation: granddaughter", a scrawl; top edge a machine zigzag through the lower half of a lotus. |
| `swamimalai` | Murugan's tracker | PILGRIMS, 34 KM | His auto never entered the lane or the Thanjavur road. 34 km all night. | tracker | The tracker app's dot trail, once round the tank, ending in the blob at the Swamimalai stand, "34 km" in its corner. |
| `divya_home` | Divya's timelapse | DESIGN: AN EMPTY ROAD | At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road. | timelapse | Crop of the timelapse window: the moonlit neem with an empty patch of road under it, overlay "23:30 > 01:30". |

## 7. Chapters and puzzles

Requirements form one chain: kolam -> sweets -> slippers -> notes -> practice -> cake -> wardcall -> tracker -> timelapse -> whose_hand (all ten pieces). 9 feeder puzzles, every one a visual riddle, plus the meta, a board whose placements spell the answer; all specified in `docs/riddles-v10.md` (v10; wardcall's drawing as in `docs/puzzles-v5.md` section 7, timelapse's as in section 9 with the v10 changes). There are no hidden logic grids: every logic step is small enough to do by eye. No two riddles use the same trick (table in `docs/riddles-v10.md` section 0.1). The riddles follow the real Thinky Dailies visual riddles (`docs/research.md`): an illustrated scene, an ANSWER slot showing the format, a mapping between two parts of the picture, one late twist, a typed answer. The story introduces each puzzle only in the knot after its requirement.

**Chapter recaps** (shown on resume and carried as `#recap:` tags on chapter titles):
1. Paati sent you a frightened voice note last night, and this morning the lane says she ran off with everyone's chit money.
2. Paati's step has a two-loop kolam she would never draw, and whoever opened the chit tin knew where its key hung.
3. Paati left before dawn, the empty tin turned up in Selvam's shed with rice flour on the lid, and Selvam says his book will clear him.
4. Selvam draws Paati's kolam in secret, Ravi Mama cut her phone line to hide his debts, and when he plugged it back in a half-lit number rang once.
5. Paati is safe in Ward 7, Murugan's auto never came near her, and the attender who signed as "granddaughter" has the lane looking at Divya.

### Chapter 1. Two Loops (6:40-7:15, ~18 min)

**Minute one** (knot `intro`). Bus stand card: phone revives, 11 missed calls, the explaining line for Paati, the voice note ("Kannu, phone edu..."). Lane group card: house numbers only ("No. 9", "No. 14"); one line explains the chit. Murugan: "Vaa, vaa. {name}, get in. Ravi sir sent me." The ride: Paati's knee, the fractions. Temple-tank lane card, with the line explaining kolam. Doorstep card, with Paati's chalk slate on the gate. Chit notice card, on No. 9's line about her daughter's wedding gold. Jaya's car card, on her call to the Trichy depot (door open, a hand raised to Kannu). Ravi pacing with two phones. Selvam, introduced as the milk boy: "{name}. Paati's kolam is wrong."

**P1 `kolam`, type riddle: "The doorstep"** (v10: follow and read; full spec `docs/riddles-v10.md` section 1)
- Scene `kolam_scene` (300x520): Paati's chalk slate on the gate: one 3x4-dot sikku kolam, twelve chalk letters round its caps, her star on the top-left dot's left wrap with an arrow pointing down, header "Kannu - from my star, round my line, home again."; her magnifier hangs from the slate's string, its lens resting over the star's corner; below, the step from above, today's two-loop kolam (tiles unchanged).
- Rule (Selvam): "Paati's rule: one line, and back where it started. Where strands cross, you go straight on." Format `_ _ _ _ _ _`.
- Chain: start at the star, go the way the arrow points, straight on through crossings; twist: the joint just below the star looks like two curves touching, and read that way the "line" circles the corner dot and comes home after one letter (E); the magnifier shows the strands cross, very flat; straight on, her line passes F R I D G E and comes home. The other six letters are on a second line: she hid two lines in one kolam, like the step.
- Answer `FRIDGE`. Gives `two_loops`.
- Hints: (1) "Start at her star. Go the way the arrow points." (2) "Straight on at every crossing; round at every bounce. Note each letter as you pass it." (3) "One letter and you're home? Look at the joint just below the star." (4) "Her magnifier: those strands cross. Go straight on." (5) "F, R, I... Somewhere in the kitchen."
- After: FRIDGE, where she left Kannu something; the magnifier showed a crossing; she hid two lines in one kolam. The step's line comes home after eight slabs with a second loop beside it. Selvam: today's is two loops; most people's sikku kolam has two, three, ten loops; Paati's rule is one line (card `sikku_demo`). Divya appears ("your cousin, upstairs at Paati's, third CA attempt"): "The fridge? She was very pleased with herself all evening."

**P2 `sweets`, type riddle: "Paati's fridge card"** (v10: count what you can't see; `docs/riddles-v10.md` section 2)
- Prompt: "Taped to the fridge in Paati's hand: 'Kannu. Solve before you eat. Then you'll know where the good sweets are.'"
- Scene `sweets_scene` (300x460): the fridge door; Paati's card with two worked stacks, each front-on with a little top view: "1 over 2" (a 2x2 square under 1) "= E", and "2 over 3" (a 2x3 ridge under a row of 2) "= H"; six numbered plates of laddu stacks drawn front-on; on plates 2, 3, 5 and 6 one stack has brown crumbs where its top laddu was; herrings: milk card, calendar ("THU - KANNU 7 AM"), temple magnet, the BP file, a takeaway menu.
- Format `_ _ _ _ _ _`. Chain: E and H are 5 and 8, so laddus hide behind the front ones; a "2 over 3" is the example's ridge (8), but twist: one with crumbs on top had a single top laddu, and only a square pyramid has one, so it is a 3-high pyramid minus its top (13); a crumbed "2" is 4. Plates total 11, 21, 13, 11, 21, 13: KUMKUM. (Crumbs ignored: KPHKPK.)
- Answer `KUMKUM`. Gives `kumkum`.
- Hints: (1) "You see three laddus in her E. Why is it 5?" (2) "Look at her little views from above. Count the ones behind." (3) "A clean 2 over 3 is her H: a long ridge." (4) "Crumbs on top: what sat there? Which stack has one laddu on top?" (5) "Plate 1 is 11: K."
- After: every laddu counted, even the ones behind, and the eaten tops. Card `kumkum_box`: adhirasam marked KANNU. NOT DIVYA., and the tin key's brass hook, bare. Divya: she opens the tin at every chit meeting from this box. Ravi: so the family, the committee, half the lane.
- **Cliffhanger:** someone who knew this box drew a stranger's kolam on her step.

### Chapter 2. Who Was Awake (7:15-7:50, ~20 min)

Jaya's account (she came at ten; I sat her down; walked her home at 10:15; she said she'd go to Bengaluru herself at dawn). Ravi: "And you didn't call me?" Jaya: "I called. Your number doesn't exist any more." Ravi: new number. Her midnight status (card `midnight_status`). Murugan: asleep. Divya: "Asleep by half past eleven," then checks her phone: two missed calls from Paati, 9:52 and 9:54, silenced by study mode (card `divya_calls`); she saw them at six, that's why she came down. Ravi: dropped the cake and went home across the river; ask my wife. Selvam has seen the page: two loops at 6:02, the comments. Divya admits @onelinekolam; the grille phone posts by itself. She shows this week's posts; her followers play a morning game under them.

**P3 `slippers`, type riddle: "This week, 6:00"** (v10: negative space; `docs/riddles-v10.md` section 3)
- Prompt: "Divya's page. Same phone, same minute, from her window above the door." Selvam: "Her line goes round whatever's sitting on the step. Always."
- Scene `slippers_scene` (300x560): five 6:00 posts, SUN to THU (door at the bottom of each), each with a zoom loupe of the step and its top comment (BEAUTIFUL, CHARMING, SUPERB, CLASSY, ODD??); a pinned fan comment: "Game of the day: count what her line went round. That's your letter of the top comment." The flour line bends round Paati's jasmine pot, her slippers (SUN to WED) and the lane's cat or dog, which are gone by six (empty bends); milk packets and the newspaper lie on top of the flour. Today: jasmine, the cat's empty bend, and the line straight through the bare slipper corner.
- Format `_ _ _ _ _`. Chain: count the bends, empty ones included, not what lies on top: 3, 2, 4, 3, 2; take that letter of each top comment: AHEAD. Twist: the photo is not what the line saw (counting the photo gives UAPSD; skipping empty bends EHULO).
- Answer `AHEAD`. Why it proves the beat: today's line went round nothing in the slipper corner, so her slippers went ahead of the kolam. Divya: the pin is on her left one, since Pongal.
- Gives `gone_before_dawn`.
- Hints: (1) "The pinned comment is the rule. What did each line go round?" (2) "Some bends have nothing in them." (3) "Monday's loupe: the milk lies across the line. Was it there when the line was drawn?" (4) "Sunday's line went round three things." (5) "Today's went round two, and neither was a slipper."
- After: AHEAD: Sunday to Wednesday her line went round her slippers; today it runs through their corner, so they went first; Divya: the left one's pinned. Paati left at night. "How? With that knee?" Ravi: "Jaya. You've got a car." Gomathi (named now, No. 9) heard them shouting at ten. **Jaya's small secret:** they argued; Paati wanted to go to Thanjavur at once; Jaya doesn't drive after dark, not since August: cataract, both eyes, surgery put off; the tuition parents and Nila don't know. Murugan confirms: he drove her own car home from a Swamimalai wedding hall in November because she couldn't see the road. The lane softens; Jaya looks cleared. Divya: Paati would never touch chit money, unless she owed someone; she keeps what she owes on the back page of the chit book, which she opens on the cane stool.

**P4 `notes`, type riddle: "Who did Paati owe?"** (v10: overlay; `docs/riddles-v10.md` section 4)
- Prompt: "Who did Paati owe?" (Divya: "She writes it so I can't read it. Only you'd bother.")
- Scene `notes_scene` (300x420): the chit book open on the cane stool. Left page: the register "CHIT · MONTHS 5-8", twelve houses (No. 2 to No. 14) by four months: ink ticks, one circled ink tick per month (the pot-taker), pencil ticks, one pencil tick inked over (No. 9, month 6), empty boxes; a zoom loupe on rows No. 4 to No. 9. Right page: "PAY THE" over a 12x4 square of capitals, row for row level with the register.
- Format `_ _ _ _ _ _`. Chain: same shape, so the register is a grille on the square; paid boxes hide their letter, unpaid boxes show it; twist: pencil is a promise, not money (No. 9's pencil tick was inked over when the money came), so pencilled boxes are unpaid too; read row by row: No. 4 A, No. 5 R T I, No. 12 S, No. 14 T: ARTIST. (Empty boxes alone give R, I, T: three letters.)
- Answer `ARTIST`. Gives `paatis_notes`.
- Hints: (1) "Her square has as many rows and columns as the register." (2) "Which boxes are unpaid? Lay them over her square." (3) "Three letters can't fill six boxes. Look at the pencil." (4) "Pencil is a promise, ink is money. No. 9's month 6 has both." (5) "PAY THE A _ _ _ _ _."
- After: the register is her grille; PAY THE ARTIST. No. 5 (Murugan's house) has two empty boxes and a pencil promise. On the page before, last quarter's square with her answers written under it: RAVI NO CAR ("service centre." "Since Tuesday?"), DIVYA NOT CA (she never told anyone), NILAS FEES (Jaya: Paati offered to help; Jaya said no. Divya: Paati told the whole temple Nila got in on marks). PAY THE ARTIST: "What artist? Paati doesn't buy art." Selvam goes red.
- **Cliffhanger:** Murugan, moving his auto from beside Selvam's shed, drags out the chit tin (card `tin_found`): empty, key in the padlock, white rice-flour prints on the lid. "Who carries rice flour on his cycle every morning?" Selvam: "...Me."

### Chapter 3. The Tin (7:50-8:30, ~20 min)

Murugan: he's been practising her kolams in that shed. Jaya: "Murugan, he's seventeen. Let him talk." Selvam: "Not my pages. Her page. All of it." He holds up his book, open at Wednesday: "LAST ONE. TOP LEFT." Divya screenshots her whole grid back to September.

**P5 `practice`, type riddle: "Her whole page"** (v10: mosaic with a reflow; `docs/riddles-v10.md` section 5)
- Prompt: Selvam: "Not my pages. Her page. All of it."
- Scene `practice_scene` (300x600): Divya's long screenshot of @onelinekolam's grid, three wide, newest first, 92 thumbnails, each bright (a big kolam filling the square) or dim (a small one); a zoom of the first two rows with captions (THU 6:02 two loops; a reel thumbnail with a play mark, "1:40 AM"; WED 6:02; TUE; MON; SUN); Selvam's book open at WED: a small plan and "LAST ONE. TOP LEFT."; the shed floor. Engine: tap a thumbnail to hide it from the grid; the grid reflows; tap again to bring it back.
- Format `_ _ _ _ _`. Chain: bright and dim are pixels; as shown the grid is a mess; his note says Wednesday belongs at the top left; twist: two posts went on top since Wednesday, today's two loops and Divya's 1:40 reel; hide only today's and it is still a mess; hide both and the grid reads GHOST.
- Answer `GHOST`. Gives `not_selvam`.
- Hints: (1) "Forget the drawings. Bright squares and dim squares." (2) "Three to a row. Step back: they almost make shapes." (3) "Selvam's note: Wednesday's post belongs top left. What's in front of it now?" (4) "Hiding today's isn't enough. What else went up after Wednesday?" (5) "Hide today's post and the 1:40 reel."
- After: big kolam, small kolam, ninety mornings: her page spelled GHOST as of Wednesday; then today's two loops and the reel went on top. Divya: "My reel. The first thing I've posted myself since Diwali." Selvam: "She calls me her ghost." Thursday's was going to be her birthday kolam, one line. Card `selvam_book`. Selvam's secret (draws at 4:45 since her knee, fifty a week, sworn to secrecy; 4:46 it was already there; didn't knock). Divya: so the page has been posting a milk boy. The shed's never locked. 4:50: an auto came in lights-off, kolam sticker on the back, broken tail lamp. Murugan deflects: why is the landline dead? Divya has Ravi's two cake photos from last night.

**P6 `cake`, type riddle: "Surprise tomorrow"** (v8: reflection, two photos)
- Prompt: "Ravi Mama's two photos to the family last night: 'Cake in fridge. Surprise tomorrow. Don't tell Amma.' He says the line died by itself while he was sending them. By what time was it already dead?"
- Scene `cake_scene` (300x470): the chat bubble, sent 9:38 pm; photo A (the cake; the landline's cord out of the bottom of the photo; the TV's black screen reflecting the wall behind Ravi: a clock and a switchboard with the plug **in**) and photo B (the box shut, "BAKED 9:12 PM" sticker; the reflection: the socket empty, the plug on the floor); each with a zoom inset of the reflected clock (60 minute ticks and a double tick at 12, no numerals, v10) and switchboard. As drawn the clocks read 2:39 and 2:27. Format `_ : _ _`, keys 0-9.
- Chain: the cord leads behind the camera; the TV mirrors that wall; plug in, then on the floor: pulled between the photos; twist: the clocks are mirrored, 2:39 is 9:21 and 2:27 is 9:33; not 9:38 (sent), not 9:12 (sticker), not 9:21 (plug still in).
- Answer `933`. Full spec: `docs/riddles-v10.md` section 6.
- Gives `line_pulled`.
- Hints: (1) "Follow the phone's cord. Where is its socket?" (2) "A switched-off TV is a black mirror." (3) "Compare the switchboard in the two photos." (4) "That clock is in a mirror. Read it the other way round." (5) "The photo with the plug on the floor."
- After: 9:21 the plug was in; by 9:33 it was on the floor. Ravi confesses (the agents have this number; no job since October; car taken Tuesday; they got the new number too, so it rejects everything after nine). Three rejected calls from Amma at 9:44, 9:47, 9:50. He sits on the step. He plugs the line back in.
- **Cliffhanger:** it rings at once. Once. Then nothing. The caller ID, cracked since Diwali, shows half-lit digits (card `caller_id`).

### Chapter 4. The Ward (8:30-9:10, ~20 min)

Divya brings Paati's BP file from the fridge; Murugan drives her to the Thanjavur doctor monthly. The file gives the hospital's name, Thanjavur's STD code and two lines, Enquiry and Casualty (card `bp_file`). Neither is the number that rang, and Enquiry won't know who did.

**P7 `wardcall`, type riddle: "Who rang?"** (riddle pass: a Thinky-style visual riddle, replaces seven-segment elimination; also gives the stub)
- Prompt: "It rang once. Call it back." Rule card: "Not all details will be important." / "Finding the answer may require multiple steps."
- Config: `scene: 'wardcall_scene'` (300x360), `format: '04362 + 6 digits'` (04362 shown pre-dialled; Kumbakonam to Thanjavur is an STD call), `keys: '0123456789'`. Answer `156903`.
- Scene: Paati's hall at 8:31. Top left, the BP file in a plastic sleeve on the fridge ("CAUVERY DISTRICT / HOSPITAL · THANJAVUR / STD 04362 / Enquiry 152414 / Casualty 152467", no handwriting). Top right, the wall clock at 8:31. Centre, the beige landline on the cane stool, its LCD strip cracked into two pieces by one jagged line: top row the code (left piece) and the call's time 08:31 (right piece); bottom row six big digits, two left of the crack and four right. Each digit draws all seven bar slots, lit bars solid, unlit bars faint and identical whether off or broken. Lit bars exactly: code abcde, bcg, abcdg, acdeg, abdeg; time abcef, abcefg, abcg, bc; number bc, acdg | acefg, abcfg, abcef, abcg. Keypad with letter groups and a cake box as decoration. Full drawing spec: `docs/puzzles-v5.md` section 7.
- The chain: (1) the strip's first five digits are the code printed on the file, 0 4 3 6 2; (2) against them, only the top-left bars ever fail, so on that glass top-left bars are dead and other dark bars are really off; (3) twist: read the number that way and four cells fit no digit, three of them with a lit top-left bar; the crack splits the glass and the right piece has its own fault; (4) the right piece's time is 08:31 (the wall clock): there the bottom bars are dead; (5) read each digit with its own piece's fault: 1 5 | 6 9 0 3.
- Why only this: each piece's fault is fixed exactly by the known digits; one-glass calibration is contradictory; each cell then reads as one digit. The left fault everywhere leaves 4 impossible cells, the right fault everywhere 1, no fault 5; lit bars alone leave 840 numbers. The answer is not printed anywhere. Proof: `two-loops-v5.ts`.
- Gives `ward7`, `attender_stub`. (The keypad drawn in this scene is decoration only; v10 `notes` no longer uses a keypad.)
- Hints: (1) "The first five digits aren't a mystery. They're printed somewhere else in the picture." (2) "Put the file's 0 4 3 6 2 beside how the strip shows them. One kind of bar never lights." (3) "A broken bar can never light. If you see one lit, you're on a different piece of glass." (4) "The crack splits the strip in two. The right piece also shows something you can check: the time of the call." (5) "Left piece: top-left bars are dead. Right piece: bottom bars are dead. Every other dark bar is really off." (6) "Left of the crack: 1 and 5. Now the four on the right."
- After: the nurse: Rukmini S., admitted 12:50, BP very high, fainted in casualty; safe, sedated, asleep till noon; maybe a small stroke, scan later; came in with one slipper, the right; "the other must be in whatever brought her"; they rang the number in her file all night. Someone signed as attender: she sends a photo of the register stub (card `register_stub`). Matron will ring after rounds. Jaya: "Thank God." Jaya's phone rings; she steps to the gate: "Monday. Yes. I said Monday." Divya: how did she get to Thanjavur? The one slipper; every eye goes to Murugan's auto. Selvam: 4:50, lights off. Murugan opens his financier's app: "The free app only puts a dot on the map every two minutes. No times, nothing."

**P8 `tracker`, type riddle: "The financier's box"** (v10: keep left; `docs/riddles-v10.md` section 8)
- Prompt: Murugan: "It knows where I've been better than my wife does."
- Scene `tracker_scene` (300x520): the app: "LAST NIGHT · A DOT EVERY 2 MIN · MOVING: SNAPPED TO LANE · STOPPED: ±10 m", a two-lane town map with the dot trail: station stand, west, then east into a crossroads, once round the temple tank, back through the same crossroads northward, west, and on to the Swamimalai stand (a blob of dots: parked). Eight piles of dots, each straddling the road between two lodge signboards facing each other. The auto icon shows the bar across its right side (passengers get out on the left). Kulakkarai St and the Thanjavur road: no dots.
- Format `_ _ _ _ _ _ _ _`. Chain: piles are stops; each pile sits between two lodges; moving dots keep to the left lane, so they show which way he went; passengers get out on his left, so take the lodge on his left; twist: the trail goes round the tank and back out the same way, so only the lane dots say it went clockwise. PADMA, INDRA, LATHA, GANGA, RANI, ISHA, MEENA, SABARI: PILGRIMS. Anticlockwise, the left-hand lodges read PATIENTS, which the lanes (and the empty Thanjavur road) rule out.
- Answer `PILGRIMS`. Gives `swamimalai`.
- Hints: (1) "A dot every two minutes. Where do they pile up?" (2) "Each pile sits between two lodges. The GPS can't tell which while he's stopped." (3) "Moving dots stay in one lane. Which side of the road?" (4) "We keep left. His passengers get out on his left." (5) "Round the tank: which way? Look at the lanes on all four sides." (6) "First pile, heading east: PADMA."
- After: PILGRIMS, not patients. Lodge runs (midnight train, pilgrims to the Swamimalai lodges for the morning pooja, three hundred a head), 34 km all night, never the lane or the Thanjavur road; three months behind on his own chit; sleeps in the auto there; lights off so his wife sleeps.
- **Cliffhanger:** 9:08, the matron: attender signed 12:55, relation "granddaughter", a scrawl, no number; mask, dupatta over her head; left at three; "Granddaughter, she wrote. Granddaughters ask the doctor a hundred questions. This one asked nothing. I didn't believe her, but it was one in the morning." Ravi lays it out against Divya: granddaughter, a key, knows the box, needs money to get out of CA, lied about sleeping, her page posted a "night session" reel at 1:40 am. Murugan: a call taxi to Thanjavur is two thousand. Divya: "I lied about sleeping. Not about this."

### Chapter 5. Before Ten (9:10-9:55, ~18 min)

Divya: the reel is a crop of her hands; the raw two-hour file is wide and shows the window. She was at her desk the whole time (v9: she no longer says what she was lettering). The laptop is dead, but it saves a still every 24 minutes, and Kannu's phone pulls the whole folder: seven stills, in a jumble.

**P9 `timelapse`, type riddle: "Night session"** (v8: one-way changes; v9: the odd still dated by the moon, physically right, `docs/finale-v9.md` section 4)
- Prompt: "Divya's folder of stills, in a jumble. She was drawing letters." Rule card: "Not all details will be important." / "Finding the answer may require multiple steps."
- Config: `scene: 'timelapse_scene'`, seven 300x220 stills as `panels` in two columns, tap to enlarge; `format: '_ _ _ _ _ _'`; `keys` A-Z. Answer `DESIGN`.
- Each still: Divya's desk from behind her chair; the barred window (facing west over the lane) with the streetlight and the neem (the banner hangs below the frame); last night's full moon rides overhead, out of the window, so the six show only a moonlit neem and road, flat, with no shadows; the odd still shows a half moon low in the west, and in it Divya is stretching, her raised arms across the window's lower half, so the road under the neem is hidden (v10: the sky alone dates it); the laptop screen showing one big one-line letter; and four steady changes, of which each still shows exactly two (the others plainly blocked: her head over the sketchbook, her elbow over the tumbler, a CA textbook stood in front of the coil, a sticky note over the battery icon). No clocks, timestamps or file names.

| grid position | screen | moon | under the neem | shows |
|---|---|---|---|---|
| 1 | S | none (moonlit sky) | empty | sketch 11 strokes; battery 3 bars |
| 2 | G | none (moonlit sky) | empty | coil two turns; coffee low |
| 3 | D | none (moonlit sky) | empty | coffee full; sketch 2 strokes |
| 4 | R | half, low in the west | hidden by Divya's raised arms | coil one turn; coffee dregs (last Wednesday) |
| 5 | N | none (moonlit sky) | empty | coil half a turn; battery 1 bar |
| 6 | E | none (moonlit sky) | empty | coffee half; sketch 6 strokes |
| 7 | I | none (moonlit sky) | empty | coil three turns; battery 2 bars |

- The chain: (1) seven stills, six letters: one doesn't belong; (2) twist (v9, v10): six stills have no moon in the window, still 4 has a half moon low over the neem: another night, set it aside; (3) sketch 2, 6, 11 orders 3, 6, 1; (4) battery 3, 2, 1 bars orders 1, 7, 5; (5) coil three turns, two, half orders 7, 2, 5; chained 3, 6, 1, 7, 2, 5 (11:30 to 1:30), the coffee agreeing; (6) the screens in that order: D E S I G N.
- Why only this: last night's six have one consistent order of 720; last Wednesday's still also fits the chain (so the sky is required); dropping any one still, the only word any consistent order gives is DESIGN; the 14 anagram traps of the seven letters (SIGNED, RESIGN, SINGER, RIDGES...) never come from a consistent order. Full drawing spec: `docs/puzzles-v5.md` section 9, with the changes in `docs/riddles-v10.md` section 9; proof `two-loops-v10.ts`.
- Gives `divya_home`.
- Hints: (1) "Seven stills, six letters. One of these isn't from last night." (2) "Look at the sky." (3) "Each still shows two of four things: the sketchbook, the battery, the coil, the coffee. Order the stills that share one, then link the groups." (4) "Sketchbook: 2, 6, 11 strokes. Battery: 3, 2, 1 bars. The fullest sketch shares a still with the fullest battery." (5) "Coil: three turns, two, half. Now read the letter on each screen, in order." (6) "The first screen shows D, the last shows N."
- After: in order, one sitting, 11:30 to 1:30, spelling DESIGN. Ravi: "That's another night." Kannu: six stills have no moon in the window (last night's was full, overhead), the seventh has a half moon low over the neem; Divya: the seventh is last Wednesday's, the laptop keeps the last still of every session, and she hadn't opened the file since. Divya cleared; DESIGN is her portfolio cover; she's quitting CA. Her mother rings: Ravi never came home; two men sat at the gate till midnight. Gomathi: Ravi was at the gate two minutes after Divya called at 6:10, "from across the river". Ravi admits he slept in the tank mandapam at the end of this lane, fifty steps from her door, and heard a car door around four. Gomathi: at four half of Kumbakonam parks at the tank for the five o'clock pooja, and Jaya doesn't drive at night. Murugan's theory: a kind woman found Rukmini teacher at the bus stand and took her on the night bus ("granddaughter" because wards keep only family), and someone in the lane used the night. Gomathi: the son who pulled her line and rejected her calls, broke, with a key, fifty steps away. Ravi: "I can't even draw a kolam." Gomathi: "Neither could whoever drew that." 9:50, a police jeep. Ravi: "Kannu. You know me." The board opens.

## 8. The meta: "Whose hand?" (v10: a board whose placements spell the answer)

Full spec: `docs/riddles-v10.md` section 10. Proof: `tools/puzzle-checks/two-loops-v10.ts`.

- id `whose_hand`, type `riddle` with a `board` first step and `final: { format: '_ _ _ _ _ _ _', answer: 'CHEATER', reveal: 'car_reveal' }`. Requires all ten pieces. The answer slot opens only after the board passes.
- **View (phone first).** The `doorstep` card as the question ("Whose hand?"), not a drop target. Four pictures at 300x220, shown one at a time with tabs (Bus stand, Tank lane, Car, Midnight photo): `bus_stand`, `tank_lane`, `car_interior`, `midnight_status`. The tray of ten tiles along the bottom, each showing its caption. Tap a tile, then tap the detail it explains; the tile pins there as a small numbered chip. Tap a pinned chip to lift it. Rule card: "Pin each piece on the one thing in these pictures that it explains. One piece per thing." / "Not all details will be important."
- **Check.** Needs all ten pinned. A failed Check says "N of 10 are where they belong." After two failed Checks, a picture whose pins are all right gets a tick, and the hints unlock. A pass locks the board and opens `car_reveal`.
- **Homes** (one each; every other detail is wrong; 20 temptations refuted in the proof):

| piece | home (x, y, w, h) | why |
|---|---|---|
| `two_loops` | `car_interior.sticker` 206,16,40,40 | the same kolam, stuck on a quarter turn: copied as it sits |
| `kumkum` | `car_interior.gear_knob` 108,140,40,40 | kumkum from the key's box, on the knob |
| `gone_before_dawn` | `car_interior.footwell` 50,170,44,44 | her pinned left slipper; "the other must be in whatever brought her" |
| `paatis_notes` | `car_interior.passenger_seat` 4,70,44,56 | NILAS FEES: the stethoscope |
| `not_selvam` | `car_interior.steering_wheel` 172,80,52,64 | rice flour from a hand that was not Selvam's |
| `attender_stub` | `car_interior.slip` 258,16,40,40 | the zigzag and the two half-lotuses close |
| `ward7` | `car_interior.trip_meter` 132,20,40,40 | Thanjavur, forty km: 81.6 is there and back |
| `swamimalai` | `bus_stand.auto_meter` 140,60,44,40 | 34 km all night: TRIP 34.0 |
| `line_pulled` | `midnight_status.status_gate` 24,74,64,80 | the same cake box (white, string in a cross, round sticker), at quarter past nine: the "midnight" photo is from 9:15 |
| `divya_home` | `midnight_status.status_car` 190,100,84,56 | the road was empty 11:30-1:30; a car there at "12:00 am" is a lie |

- **The extraction** (`car_reveal`): seven pieces sit in one car. From the left (seat, footwell, gear knob, trip meter, wheel, sticker, slip), step one letter further into each caption: CHIT BOOK (1st, C), AHEAD OF THE KOLAM (2nd, H), FRESH KUMKUM (3rd, E), FEMALE WARD 7 (4th, A), GHOST: NOT HIS HAND (5th, T), NOT ONE LINE (6th, E), COUNTERPART MISSING (7th, R): **CHEATER**. First letters (the rusher's reading) give CAFFGNC, no word and no anagram. The lane's 6:15 word TEACHER has the same letters: the irony lands after the solve. The joined stub and slip still show JAYA across the tear, as the narrative confirmation.
- **Why the answer was not known before.** The story never says the lane has one car; CHEATER is nowhere in the text or the captions; the slot opens only after the board; the letters come only from the seven placements.
- **Answer data.** Board hash: `${caseId}:whose_hand:` + `attender_stub@car_interior.slip|divya_home@midnight_status.status_car|gone_before_dawn@car_interior.footwell|kumkum@car_interior.gear_knob|line_pulled@midnight_status.status_gate|not_selvam@car_interior.steering_wheel|paatis_notes@car_interior.passenger_seat|swamimalai@bus_stand.auto_meter|two_loops@car_interior.sticker|ward7@car_interior.trip_meter`. Final answer `CHEATER`. Wrong line for `CAFFGNC`: "Their first letters make nothing. Where they sit matters."
- **Hints.** (1) "Each piece explains one thing in these four pictures. Pin it there." (2) "The nurse said the other slipper is in whatever brought her. Find it." (3) "Two vehicles have trip meters. Which pieces know how far each one went?" (4) "The midnight photo: what does Divya's window say about the neem at midnight? And who is at the gate with a box?" (5) "Once the board takes it: seven pieces in one car. Their first letters make nothing. Count from the left." (6) "First piece, first letter; second piece, second letter... C, H, E..."
- **Why it lands.** Seven of the ten answers sat in the first car you looked into at 6:50, while its owner rang the Trichy depot; two more break her midnight photo; the tenth is Murugan's meter; and the lane had the right letters all morning, on the wrong word.

## 9. Ending (knot `finale`)

The board summarised (the slipper, the sticker, the kumkum, the flour on the wheel, the stethoscope and the trip meter, the slip, the midnight photo's empty road and cake box); "Seven pieces in one car. From the left, one letter further into each: C. H. E. A. T. E. R." and "At 6:15 the lane wrote 'Rukmini teacher'. Same letters. Wrong word."; the name across the tear; card `car_reveal`. Kannu also names Ravi at the gate at quarter past nine, and Jaya says the word herself: "So say it, Kannu. Cheater. I've said it to myself every day since we paid." Kannu walks to the neem. Jaya in the driver's seat, door open. Kannu names the pass; choice: the midnight photo vs Divya's window. Jaya: posted from the casualty corridor; "I told you I don't drive at night. I don't. Last night I did," behind lorry tail lamps because Paati was shaking; the crash list, the laugh, the fall. **Choice:** "You could have told someone" / "You rang every depot this morning" (both lead to: Paati's promise about the lane group; the landline rung four times; Ravi's old number gone; at 1:40 she typed it all and didn't send it). The handbag and key in her lap till three; Nila's seat was never merit; Paati offered to help and Jaya couldn't take it without saying the seat was bought; she can't draw Paati's kolam, nobody can, so she copied the sticker. **Choice:** "Ravi Mama heard a car door at four" / "Where's the money?" (both reach: "That was me" and the boot, Nila's old school bag, untouched). She hands over Paati's handbag.

10:00: the families count it on the step; all there; Gomathi counts twice and sits down. Ravi tells the police his mother is in Ward 7; the jeep turns round. Murugan: "Thanjavur? Pilgrim rate."

Noon, Ward 7 (card `ward_noon`): scan clear; the BP and the skipped tablet. "Don't tell the doctor about the tablet." "Your phone, Kannu." "Eleven times I called." "Did they find the tin?" "All of it." "Jaya held my hand till three." "And then?" **"Then she went home and drew my kolam. Badly."** (Paati's last line.)

Afterwards, one line: Paati wouldn't let anyone file a complaint; Jaya sold the grey hatchback to pay Nila's instalment, told Nila the truth about the seat, and stopped taking tuition in the lane; Nila stayed in college. Epilogue: next morning, 4:45, Selvam draws one line on the step; Divya's grille phone posts it at 6:02, and this time she captions it with his name.

## 10. Scene cards and art keys

Screenprint style per `art-direction.md`: flat cut-paper shapes, outline 3, detail 1.5, max 4 colours plus ink, one location accent at most ~15%, text at least 13 units. Minute-one cards and `midnight_status` are drawn at **300x220** (they appear in the story and on the board); the other story cards stay 300x300. No captions inside minute-one cards beyond text that exists in the world. Hotspot rectangles in section 8 fix where each detail sits.

**Minute one (shown in this order in `intro`)**
- `bus_stand` (railway teal): dawn. Left: tea stall with a steel kettle and a charging board of plugs, one phone face-up with a lit #12121a screen (`charging_board`). Centre: the back of an overnight bus. Right: Murugan's yellow-and-black auto, rear view: a one-line eight-petal kolam sticker on the rear panel (`auto_sticker`), one tail lamp cracked and dark, a fare-book page with a hand-torn edge in the windscreen corner (`fare_book`), a pair of men's rubber chappals on the auto floor (`auto_floor`), and the black fare meter on its stalk by the driver's seat, its display "TRIP 34.0" at 13 units (`auto_meter`). Foreground bottom-left: Kannu's hand holding a bus ticket with a zigzag tear and half a bus-wheel logo (`ticket`).
- `lane_chat` (turmeric): a phone screen filling the card: group "Kulakkarai Street". Bubbles from "No. 9" ("Rukmini teacher left at dawn with the chit tin.", `msg_tin`) and "No. 14" ("Police at 10.", `msg_police`), and a "??" (`msg_q`) beside Divya's avatar, a four-loop kolam (`avatar_divya`). Round avatars: a jasmine, a scooter. No real app chrome.
- `tank_lane` (turmeric): from the tank steps: a stone mandapam on the steps bottom-left with a rolled towel in it (`mandapam`); the temple wall top-left with a painted kolam of two rings side by side, chain-link style (`wall_kolam`); a heap of chappals at the temple gate (`gate_chappals`); the "HAPPY 75th PAATI" banner (`banner`); low houses; v9: Selvam's cycle by the gate, milk crates on the carrier, a cloth flour pouch on the handlebar (`flour_pouch` 108, 96, 56, 56); the neem with Jaya's grey hatchback under it (`neem_car`); a small crowd at a green gate.
- `doorstep` (turmeric): top-down on Paati's stone step: the two-loop kolam in white (`step_kolam`), footprints scuffing five slabs, the brass threshold (`threshold`), the bottom-right corner plain and empty (`slipper_corner`).
- `chit_notice` (turmeric): a sheet on a green gate: "KULAKKARAI STREET CHIT / Month 9 draw / Thursday 10 am / at Rukmini Teacher's" (`notice_sheet`); a row of tear-off strips with straight perforations, two torn away (`tear_strips`).
- `car_interior` (was `jaya_car`; turmeric; v10 layout): a hatchback interior seen from the back seat, Jaya in the driver's seat on the right (right-hand drive), phone to her ear, other hand raised in a small wave; the instrument cluster is centre-mounted on the dash. Left to right: passenger seat with a coiled stethoscope and a cloth bag (`passenger_seat` 4, 70, 44, 56); passenger footwell with one blue rubber slipper, safety pin through the strap (`footwell` 50, 170, 44, 44); a red kumkum smudge on the gear knob (`gear_knob` 108, 140, 40, 40); the centre cluster's trip meter "TRIP A 81.6 km" at 13 units (`trip_meter` 132, 20, 40, 40); white rice-flour smudges on the steering wheel's rim (`steering_wheel` 172, 80, 52, 64); on the dash in front of the driver, the small square kolam sticker stuck sideways, the doorstep kolam turned a quarter (`sticker` 206, 16, 40, 40); tucked behind it and poking out to its right, a pale-green slip with a zigzag bottom edge, the top half of a printed lotus and the tops of four blue capitals too small to read here (`slip` 258, 16, 40, 40). Decoys: the rear-view mirror with a small Ganesha hanging from it (`mirror` 60, 4, 44, 40); a steel water bottle in the cup holder (`cup_holder` 168, 170, 40, 40). Every detail at the same contrast; nothing highlighted.

**Story cards**
- `midnight_status` (was `jaya_status`; 300x220): a phone screen showing a status photo: Paati's green gate (`status_gate` 24, 74, 64, 80), where a man in a half-sleeve shirt, back half-turned, carries a white cake box with string tied in a cross and a round sticker on it (Ravi arriving at 9:15; the box is the cake photo's box); the banner (`status_banner`); the neem with the grey hatchback beneath it (`status_car`); night sky #2a2440 with a gold streetlight halo. The status chrome (name, "12:00 am", caption "Happy 75th, Rukmini Teacher. My first maths teacher.") is drawn as app text along the bottom and is not a detail you can pin to (v10).
- `sikku_demo`: four dots in a 2x2 grid; one white line weaving round all four and closing on itself; three small arrows show the direction.
- `kumkum_box`: carved wooden kumkum box, lid open: kumkum and turmeric compartments, a paper packet "KANNU. NOT DIVYA.", a small brass hook with nothing on it and red kumkum dust round it, the chit book in the lid pocket.
- `divya_calls`: Divya's phone, lock screen: a moon icon and "Study mode until 6:00", two notifications "Paati · missed call · 9:52 pm" and "9:54 pm", marked "silenced".
- `tin_found`: a dented steel chit tin on blue milk crates in a tin-roof shed, lid open and empty, a padlock with its key in it, white rice-flour fingerprints on the lid; a cycle wheel at the edge.
- `caller_id`: an old beige landline with a cracked LCD strip, the crack a jagged line splitting the glass in two: top row "04362" (left piece) and "08:31" (right piece), bottom row six big seven-segment digits, two left of the crack, four right; faint slots for unlit bars. Lit bars as in P7 (code abcde, bcg, abcdg, acdeg, abdeg; time abcef, abcefg, abcg, bc; number bc, acdg | acefg, abcfg, abcef, abcg). The same strip is the centre of `wardcall_scene`.
- `bp_file`: a plastic file on the fridge under a turmeric magnet; typed card "CAUVERY DISTRICT / HOSPITAL · THANJAVUR / STD 04362 / Enquiry 152414 / Casualty 152467". No ward lines and no handwriting (either would give the answer away).
- `register_stub`: a phone photo of a register stub on cream paper: "FEMALE WARD 7 · 12:55 AM · Relation: granddaughter", along the zigzag top edge the bottom halves of four handwritten capitals (the scrawl; glyphs in `two-loops-v8.ts`), phone line blank, a tea ring; top edge a machine zigzag through the lower half of a printed lotus.
- `car_reveal` (v10): close on the car interior, emphasis stroke 4, with the seven pinned pieces shown as numbered chips 1 to 7 from the left; under the picture, a caption strip in that order, each caption with its stepped letter underlined: CHIT BOOK: NILAS FEES, AHEAD OF THE KOLAM, FRESH KUMKUM, FEMALE WARD 7, 40 KM, GHOST: NOT HIS HAND, NOT ONE LINE, COUNTERPART MISSING (the underline appears only after the answer is typed); the stub joined to the slip so the lotus is whole and "ATTENDER PASS / FEMALE WARD 7" reads across them; a zoom inset (200x90) of the name across the perforation, JAYA. Prompt: "Seven pieces in one car. Read them as they sit." ANSWER `_ _ _ _ _ _ _`.
- `ward_noon` (hostel blue): a ward bed by a window, Paati sitting up in a maroon saree, grey bun, eyebrows raised, a steel tumbler; Kannu on a stool; a drip stand; one blue slipper under the bed.
- `epilogue_step`: dawn, Selvam crouched on the step drawing a single closed line from a flour pouch; an old phone taped to an upstairs window grille.

**Puzzle art** (described in each riddle in `docs/riddles-v10.md`, and in `docs/puzzles-v5.md` for wardcall and timelapse): `kolam_scene` (the gate slate with one big kolam, its magnifier, and the step); `sweets_scene` (the fridge door and Paati's card of laddu stacks); `slippers_scene` (Divya's page, five posts with loupes, five top comments and the pinned game rule); `notes_scene` (the chit register and Paati's square on facing pages); `practice_scene` (Divya's whole grid, its zoom, Selvam's WED page); `cake_scene` (Ravi's two photos, the TV reflections, two zoomed tick-only clocks and switchboards); `tracker_scene` (the dot trail on a two-lane map, once round the tank); `wardcall_scene` (the BP file, the wall clock at 8:31, the cracked caller ID); `timelapse_scene` (seven stills: six with no moon in the window, a moonlit neem and the empty road under it; last Wednesday's with a half moon low in the west and Divya's raised arms across the lower window); board cards (section 8) and piece tiles (section 6).
- `selvam_book` (story card): Selvam's book fanned open on the shed floor: page after page of one-line sikku kolams on 3x4 dots, each marked BIG or SMALL in pencil with a date, the WED page "LAST ONE. TOP LEFT.", a THU page with a one-line birthday plan, and the last page "TODAY ??" with the two linked rings copied in pencil.

## 11. Verification

`npx tsx tools/puzzle-checks/two-loops-v10.ts` (v10, Dec 26, ALL CHECKS PASS) holds every scene's clue values as data, applies each riddle's deduction, asserts the answer and its uniqueness, asserts that every rushed reading stops the player (impossible, a wrong count, gibberish that cannot be repaired from its pattern, or a real word that something visible rules out), and runs the shortcut checks on every riddle (letter pool, story and earlier pieces, visible orders, regular patterns). It also checks the ink and that the piece captions match across the docs.

| id | answer | trick | what the check proves |
|---|---|---|---|
| kolam | FRIDGE | follow and read | two lines; hers from the star reads FRIDGE; the flat crossing read as a bounce closes after one letter; no two answer letters are neighbours on the slate |
| sweets | KUMKUM | count what you can't see | E and H need hidden laddus; each silhouette has one reading; crumbs ignored reads KPHKPK; plates fit |
| slippers | AHEAD | negative space | counts 3 2 4 3 2; the photo reads UAPSD, no empty bends EHULO; empty bends on four posts |
| notes | ARTIST | overlay grille | windows alternate pencil and empty; empty boxes alone read RIT; no ART or IST in the square |
| practice | GHOST | mosaic with a reflow | as shown nothing; hiding today's alone nothing; hiding today's and the reel GHOST; any readable pair reads GHOST |
| cake | 933 | reflection | tick-only clocks 2:39/2:27 are impossible at night; flipped 9:21/9:33; one photo has the plug out |
| wardcall | 156903 | calibration | as v5 |
| tracker | PILGRIMS | keep left | lanes say clockwise; left-hand lodges read PILGRIMS; anticlockwise reads PATIENTS (ruled out); screen-side and right-hand readings gibberish |
| timelapse | DESIGN | one-way changes | one order; the half-moon still fits the chain and hides the road; DESIGN only by dropping it; moon physics |
| whose_hand | CHEATER | a board whose placements spell the answer | ten homes, one each under one rule set, 20 temptations refuted, the setter's second homes removed; count feedback; seven car pieces read CHEATER from the left, one letter further into each caption (H from AHEAD, T from GHOST); first letters CAFFGNC; CHEATER not in the story |
