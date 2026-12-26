# Setter's review, TWO LOOPS v8 (Dec 26, 2026)

Reviewer: a veteran visual-riddle setter, judging against the real Thinky Dailies visual riddles in `docs/research.md` (The Perfect Slippers, A Key Clue, You've Got Mail, An Information Gap). Read: `docs/riddles-v8.md`, `docs/riddles-v7.md` / `docs/puzzles-v5.md` (wardcall), `docs/puzzles-for-panel.md`, `docs/riddle-scores-v7.md`, `cases/two-loops/story.ink`, and `tools/puzzle-checks/two-loops-v8.ts`, which I ran (ALL CHECKS PASS) and then attacked with my own throwaway probes (kept outside the repo).

Scale: 7 = on par with Thinky Dailies, 8+ = above.

## Scores

| # | riddle | v7 setter | v8 setter | verdict |
|---|---|---|---|---|
| 1 | kolam | 4 | **5** | Good core (trace = "hers"), but a dot-count shortcut skips the tracing entirely |
| 2 | sweets | 4 | **6** | Clean Key Clue-style rule inference; the twist is pre-empted by KUM-KUM repeating |
| 3 | slippers | 6 | **4** | True/false quiz; true comments are exactly every other one |
| 4 | notes | 2 | **4** | Fair, but a stock multi-tap cipher with a twist that only catches people who ignore the picture |
| 5 | practice | 4 | **5** | Matching works; the twist fixes itself (GOHST to GHOST) and repeats slippers' camera idea |
| 6 | cake | 6 | **6** | The plug step now matters; the mirrored numerals give the true time away |
| 7 | wardcall | 8 | **8** | Still the best in the set |
| 8 | tracker | 5 | **6** | The dip = fork idea is excellent; too long, and one stop straddles the chart's row break |
| 9 | timelapse | 7 | **6** | Sound ordering; the answer can be guessed from the story plus the visible screen letters |
| 10 | whose_hand | 5 | **4** | Not a banger: a silent matching board, several defensible wrong homes, and a name the story already gives |
| | **set** | 5.1 | **5.4** | Better than v7, still below Thinky Dailies |

## What the check script really proves (and what it doesn't)

It's honest about what it covers: each extraction, the wardcall calibration, the tracker's single route, the timelapse's single order and the sikku line counts are all computed from the data, not typed in. But it proves less than the doc says:

- **Shortcut (d) only looks at the slate's rows and columns, never at the riddle's own ordering.** For kolam, sorting all nine kolams by dots (either way round on the ties) gives FRA(SI/IS)D(GT/TG)E. FRIDGE is the only six-letter word hidden in that order, so no tracing is needed. I checked this against the script's own dictionary.
- **Position patterns aren't checked.** Slippers' verdicts are TFTFTFTFT, so the odd-numbered comments spell EMPTY.
- **(b) "not in the story" is matched word for word, so it misses answers you can infer.** The story names "the only car in this lane is Jaya's" (lines 42, 141 and 351, all before the finale), so the finale's four boxes are JAYA before the board is touched. Divya says "I was doing letters for my portfolio" (line 319, before timelapse), and DESIGN is the obvious one of the fifteen anagrams of the screen letters that are on view.
- **The board's "exactly one home" restates the designer's intent.** Each piece's `fit` predicate is hand-written. A piece's own source detail is excluded by fiat (`source:`). Text hotspots are excluded by kind. "1.3 x 10^21 boards" counts every spot at every turn. The number that matters is the plausible boards (see 10), which is in the dozens.
- **Twist checks assert that the wrong reading is gibberish, which says nothing about whether anyone would make it.** Practice (GOHST), sweets (KUMLUM) and kolam (FRIDTE) are each one obvious letter-swap from the real word, so the twist teaches nothing. Notes' AQTIRT needs a player to ignore the keypad drawn in the scene.
- **Small items.** Timelapse checks the other drops against a hand list of 15 words, not the dictionary. My full-dictionary rerun agrees that only DESIGN comes out, but the check should use the dictionary. The moon "never orders the stills" check compares a constant with itself. Cake doesn't model a player reading the hands against the mirrored numerals. Tracker doesn't model the two-row chart.

## Rule-by-rule, per riddle

Legend: Y holds, N fails, ~ partly.

| rule | kolam | sweets | slippers | notes | practice | cake | wardcall | tracker | timelapse | whose_hand |
|---|---|---|---|---|---|---|---|---|---|---|
| visual riddle | Y | Y | ~ (mostly text comments) | ~ (text cipher) | Y | Y | Y | Y | Y | ~ (drag board) |
| exactly one answer | Y | Y | Y | Y | Y | Y | Y | Y | Y | N (board: several defensible homes) |
| no special knowledge | Y | ~ (KUMKUM as the "is it a word" check) | Y | ~ (multi-tap) | Y | Y | Y | Y | ~ (one-way battery and coffee) | Y |
| multi-step | Y | Y | ~ | ~ (two real steps) | Y | Y | Y | Y | Y | ~ |
| legible on a phone | ~ (cells overflow) | Y | Y | Y | ~ | Y | Y | ~ (11-unit pings, row break) | Y | ~ |
| no shortcuts | **N** (dot order) | Y | **N** (alternation) | Y | ~ (anagram + "ghost") | Y | Y | Y | **N** (story + anagram) | **N** (story names the car's owner) |
| no grid in your head | Y | Y | Y | Y | Y | Y | Y | Y (a tree walk, map on screen) | Y (6-item ordering) | Y |
| a different trick | Y | Y | ~ | Y | **N** (same camera twist as slippers) | ~ (third orientation flip) | Y | Y | Y | Y |

**Repeated twist across the set.** The headline tricks are all different, but three of the twists are the same idea: the view is flipped. Slippers turns on the window camera's left and right. Practice turns on the same window camera seeing the step upside down. Cake turns on a mirror. The meta then asks for two more quarter-turns. Slippers and practice also share a scene: Divya's grid of dated 6:00 step photos.

---

### 1. kolam: 5

- **What's good.** "Only mine" plus Selvam's rule (one line) is a real story-driven mapping, and the step's own two-loop kolam teaches the tracing. Tracing a sikku kolam is the right kind of visual work.
- **Shortcut (fails).** "Fewest dots first" invites sorting all nine by dots, and dots are far easier to count than lines are to trace. In that order FRIDGE is the only six-letter word hidden, whichever way the two ties (S/I at 9, G/T at 12) are broken. Hint 5 ("Somewhere in the kitchen") seals it. The tracing, the twins and the twist can all be skipped.
- **The twist catches no one.** Swap G for T and you get FRIDTE, one letter off a word. Any player fixes it without tracing either twin.
- **Phone.** The cells are 90 x 96. D (2 x 5 dots at 22 pitch) needs about 110 units of width once the line wraps the outer dots. E (4 x 4) needs about 88 units of height plus its 15-unit letter. Both overflow. Telling `|` from `=` at 22 pitch (about 25 px) is fiddly and needs an art proof.
- **Fix.** Make the order depend on the tracing, not on something you can count without it. For example, order hers by how many crossings her line passes, or by the length of the closed line in slabs or arcs. Or pick decoy dot counts so that the all-nine dot order hides three or more six-letter words. Then re-run (d) on the riddle's own ordering.

### 2. sweets: 6

- **What's good.** It's a faithful A Key Clue: two worked plates teach "a sweet is worth its holes", and counting sweets is ruled out. Unique (the script checks every per-kind value). It's drawn, and it's countable.
- **Weak twist.** Plates 1 to 3 total 11, 21, 13 (K U M) and plates 4 to 6 repeat them. Once KUM appears, plate 4 can only be K, and KUMLUM is one letter off. The snapped petal decides nothing.
- **Art.** A jalebi drawn as overlapping loops makes extra enclosed regions. The spec should require loops that touch but don't overlap, so "loops" and "holes" are the same count. The two worked plates never show a broken hole, so "an opened hole doesn't count" is inferred only from the word coming out right. That's acceptable, but it's a guess, not a deduction.
- **Fix.** Pick an answer without a repeat, so the snapped-petal plate is the only source of its letter. Better still, put a broken rosette on a worked plate, so the twist is a deduction ("this worked plate only adds up if the snapped hole doesn't count") rather than something gibberish rescues.

### 3. slippers: 4

- **Shortcut (fails).** The verdicts alternate TFTFTFTFT, so the first letters of comments 1, 3, 5, 7 and 9 spell EMPTY. It's also story-shaped: the empty corner is the whole point of the scene, and hint 5 is "What the corner was". The script's (d) notes that EARTH is hidden too, but doesn't look for position patterns.
- **Depth.** Seven of the nine comments are checked just by looking (#1, #3, #4, #5, #6 are glances; #8 and #9 restate #5). The only reasoning is the perspective step, and it decides two comments that contradict each other (#2 and #7), so exactly one of them is true either way. It's a true/false quiz in a comment list, not a scene that is the puzzle. In Thinky terms the clue is written, not drawn.
- **Perspective.** It's sound if the slippers are drawn as clearly left- and right-shaped. With toes towards the camera, the photo's right slipper is her left. Most players will need hint 3.
- **Fix.** Shuffle which comments are true so there's no pattern. Replace the glance comments with claims that need the photos read together: shadows, which way the line was drawn, what's hidden under the slippers. Then at least four of the five true comments need a deduction.

### 4. notes: 4

- **What's good.** The page shows only digits, ARTIST is no longer a name, and the keypad is drawn in a zoom inset. It's unique, and fair once multi-tap clicks.
- **Weak.** Multi-tap is the most common phone cipher in escape rooms, and the scene adds almost nothing to it. The only mapping is digits to the keypad. The "old keypad" twist (PRS, no Q) only catches a player who decodes from memory instead of using the keypad on screen, so it's a trap for experts, not for rushers. Steps: spot the presses, decode, take the third word. The six boxes then pick ARTIST as the only six-letter word on the page.
- **Fix.** Make the scene itself the key. For example, the landline's key letters are partly worn off, and you rebuild the missing groups from wardcall's keypad or the calendar on the fridge. Or the presses are written as shapes traced on the keypad (taps in a 3 x 4 grid). Either way, the picture adds a step that memory can't do.

### 5. practice: 5

- **What's good.** Matching dated posts to undated plans is a real two-part mapping, the story pay-off is excellent, and THU matching no plan is a nice late beat.
- **The twist fixes itself.** Three of the five posted plans look the same either way up, so turning matters only for O and H. Without turning, a player reads GOHST and swaps two letters to get GHOST without ever understanding the door. Hint 5 ("what he is to her page") and the seven letters TROGEHS (which make GHOST, HORSE, OTHER, ETHOS...) make it guessable too.
- **Repeat.** The insight (the upstairs camera sees the step from the door side) is slippers' twist again, in the same scene type.
- **Phone.** Twelve 3 x 4 sikku drawings at 86 to 88 units (22 pitch needs about 88) for a joint-by-joint comparison is heavy. Players will compare the positions of the bounces, which is fine, but it's slow.
- **Fix.** Swap the orientation twist for one that's different from slippers. For example, two posts are part-smudged by feet or a scooter wheel, and the surviving joints match two plans until you notice which joints survive. Make the false matching give a different, believable but wrong word, not a two-letter swap.

### 6. cake: 6

- **What's good.** The plug in one photo and out in the other now makes the photo choice necessary. The cord leading to a socket behind the camera, then to the TV as a mirror, is a lovely chain of looks. The answer is unique (9:33). The zoomed clock fixes v7's legibility.
- **Weak twist.** The inset draws the numerals mirrored (3 on the left). A player reading where the hands point against those numerals gets 9:21 and 9:33 straight away. The 2:39 trap only catches someone who ignores the numerals. The mirror is announced rather than discovered.
- **Answer entry.** A typed time can be brute-forced: the window between 9:13 and 9:37 is 25 tries. Allowable, but consider a gentle limit.
- **Fix.** Draw the reflected clock with ticks only, no numerals. Make the timeline the signal: 2:39 and 2:27 can't fit between the 9:12 sticker and the 9:38 message, so the player has to realise the TV is a mirror. That turns the flip into a deduction and gives the late twist teeth.

### 7. wardcall: 8

- **Above par, unchanged.** Calibrating each piece of glass from digits you already know (the code on the BP file, the time on the wall clock) is the best "mapping between two parts of the picture" in the set. The one-glass contradiction forces the crack step, and each cell has exactly one reading (checked from the lit bars alone).
- **Small points.** The player has to assume the caller ID's small digits are the time of the call. Hint 4 covers it, but a tiny "TIME" label on the LCD would make it fair without hints. The keypad must match notes' (no Q or Z), as the doc says.
- **Fix.** Add that "TIME" label (or a clock icon) beside the small digits.

### 8. tracker: 6

- **What's good.** It's a genuinely original visual: heights are milestones, and how far the line dips between two stops is where their roads part. The single route is computed by search, and distance alone gives 864 readings with only one word. The never-past-6-km point pays off in the story.
- **Legibility and ambiguity.** The MURALI stop (three pings at 1 km) straddles the row break: one ping ends row 1 (index 24) and two start row 2. A player counting the run in one row reads two pings (U, giving PILGUIMS) or one (M). The doc's own row split creates the trap. With 49 dots at 11-unit pitch (about 12 px), runs of 3 and 4 are miscountable.
- **The extraction is unmotivated.** Nothing in the scene suggests "take the nth letter by ping count". It's discovered only because first letters are nonsense and ping count is the only number left (hint 4). Thinky's Slippers motivates its indexing with a drawn clue. Reading intervals instead of pings (n-1) gives ARERUVAA.
- **Length.** Eight stops and seven elimination steps make about 7 minutes, the longest feeder by far.
- **Fix.** Split the chart so no stop crosses a row (or use one zoomable row), drop to five or six stops, and draw the indexing. For example, the app puts a small count badge on each stop marker ("●● stop ×3"), or each signboard's letters sit in numbered boxes.

### 9. timelapse: 6

- **What's good.** It's a good ordering riddle: each still shows two of four one-way things, the groups link up, and the screens spell the word. The moon dating the odd still is a fair, drawn twist. Full-dictionary rerun: only dropping still 4 gives a word, DESIGN.
- **Shortcut (fails).** Before the riddle, Divya says she was doing "letters for my portfolio" (story line 319). The seven screen letters are on view, and of their fifteen anagrams DESIGN is the one that fits a portfolio. Many players will type it before ordering anything. Removing "design school" from Ravi's line didn't close this.
- **Details.** Still 4 also shows the car under the neem, which is a louder tell than the moon and makes the moon decorative. Over 2.4 hours the real moon moves well across a window, so a moon fixed "in the same pane in all seven" will bother careful players. "Battery only drops" and "coffee only goes down" are assumptions; one could be charging or refilled. The coil is the only truly one-way thing.
- **Fix.** Cut "letters for my portfolio" (keep "I was at my desk"), and let the moon drift a little from still to still in step with the true order, while still 4's half moon sits off that path. Then the moon both confirms the order and dates the odd still, and the car can go.

### 10. whose_hand (finale): 4

- **Not a banger.** Placing nine pieces with "Not yet" as the only feedback is an evidence board, not a riddle. The riddles' answers (FRIDGE, KUMKUM, EMPTY, ARTIST, GHOST, 9:33, 156903, PILGRIMS, DESIGN) play no part. Only the story tiles do. The extraction is reading a name in a close-up that opens by itself once the board passes, which is no step at all.
- **More than one answer (fails).** Several pieces have a defensible home the predicates rule out:
  - GONE BEFORE DAWN on `doorstep.slipper_corner` (the empty corner is what it proves).
  - TWO LOOPS on `doorstep.step_kolam` (it is that kolam). The script excludes a piece's own source by fiat, and nothing tells the player that rule.
  - KEY GONE on `lane_chat.msg_tin` (the message about the tin).
  - PAY THE ARTIST / RAVI NO CAR on `lane_chat.avatar_divya` (the page whose art Paati was paying for) or on the car itself ("RAVI NO CAR").
  - LINE PULLED on `bus_stand.charging_board` (plugs).

  On top of that, two pieces need an exact turn. With silence on every failed Check, a player with the right ideas faces dozens of plausible boards and has to brute-force them. That's the opposite of what the silent Check was meant to prevent.
- **Shortcut (fails).** The story says "the only car in this lane is Jaya's" three times before the finale, and hint 2 says "Start in the only car in the lane". The board's whole conclusion is "it was the car", so the four-letter slot is guessed the moment the slipper goes in the footwell.
- **Fix.** Make the board produce the answer, and make the answer something the story doesn't give. Each correct placement reveals a fragment through a window in the tile (a letter, or one stroke of a figure), and the fragments assemble into the final word. Ask for the motive or the object, for example where the money went (Nila's SEAT or FEES), not the name the lane has already said. Use at least five riddle answers as inputs, not just story tiles. Replace the silent Check with per-picture feedback ("this picture is complete"). Give each piece art that matches exactly one detail. That means no slipper corner, no doorstep kolam and no tin message as rival homes, or the board says "each piece goes in a different picture from the one it came from".

## Overall

**5.4 out of 10: below Thinky Dailies.** v8 is cleaner than v7. The pencil grids are gone, the v7 shortcuts are closed, the hardest feeder (wardcall) is above par, and sweets and tracker have real ideas. But four riddles still have a shortcut the script doesn't look for:

- kolam: the dot order hides FRIDGE.
- slippers: the true comments alternate.
- timelapse: portfolio plus the visible letters gives DESIGN.
- whose_hand: the story names the car's owner.

The twists rarely catch anyone, because every wrong reading is one letter-swap from the real word. Three twists are the same flip-the-view idea. The finale is a silent drag board with several defensible homes, ending in a name the player already knows.

To reach par:
- Rework kolam's ordering.
- Break the slippers pattern.
- Cut the portfolio line.
- Rebuild the meta so the placements make the answer (above).
- Change practice's twist so it isn't a second camera flip.

With those, the set could average about 6.5 to 7. A Thinky-level set needs every riddle's twist to change the answer in a way word-sense can't repair.
