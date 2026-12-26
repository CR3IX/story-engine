# Research notes (Dec 24, 2026)

## Thinky Dailies (Thinky Games)
- Free browser game, one puzzle a day, phone or desktop. Every day is a *different kind* of puzzle (visual riddles, word puzzles, logic grids), made by many commissioned designers.
- Each puzzle reveals a piece of an ongoing illustrated story, told over a season (season 1 had 61 puzzles), with breaks between seasons.
- What players value: variety, "work most of it out yourself" visual puzzles, a story that pays off, a kind community trading hints.
- Meta puzzles (Pranav's point, matches puzzle-hunt practice): each feeder puzzle's answer is a piece; a final meta puzzle needs the pieces together.

## Metapuzzle design (puzzle hunts)
- Feeder answers become the meta's inputs. Kinds: *shell meta* (a real puzzle that can only be cracked with the feeders), *pure meta* (only the answers), *token meta* (uses a piece of information from a puzzle, not its answer), *revisitation meta* (reuses a feeder's content or solve path).
- Good metas are partly solvable with some pieces missing (keeps players moving) and the final "click" uses every piece.

## An Elmwood Trail (Techyonic)
- Text-based detective game: you look through your phone and a missing girl's phone (messages, photos, albums, social media, voicemails, calls), message people to advance, crack codes, use a suspect board, read diary notes. Three hints per objective.
- Released as episodes in app updates (episode 3 in 2025, episode 4 in development). Free with ads for hints, small purchases.
- Praise: atmosphere, voice acting, the feeling of really scrolling someone's phone, fair hint ads.
- Complaints (store reviews plus Pranav): frequent long ads for hints; repetitive missions, lots of tapping, memory chores (e.g. remembering a binary path), puzzles that don't make you think, and one never-ending story released whenever the developer pleased.

## Story tooling
- **ink / inkjs (inkle):** MIT, mature (used in 80 Days, Heaven's Vault), TypeScript types, runs in every browser; compiler can run at build time. Save/load is one JSON string (`story.state.toJson()`), tags on lines, external functions, variable observers. Strong for branching dialogue and conversation state; you build the UI yourself.
- **Yarn Spinner:** good dialogue language, but the official runtime is Unity/C#; the JS runtimes are small community ports that lag behind.
- **Twine:** easiest to write, but it is its own page format, hard to embed as an engine inside a bigger game UI.
- **Plain JSON/TS data:** best for puzzles, evidence and case structure (typed, validated), poor for writing long branching dialogue.

## Offline web
- A Vite app with a service worker (vite-plugin-pwa / Workbox) can precache everything and be installed to the home screen on iPhone and Android, then work with no connection. Needs real hosting (GitHub Pages, Netlify, Cloudflare Pages); a claude.ai artifact can't register a service worker.

Sources: thinkygames.com (Thinky Dailies announcement, season 1 wrap-up), puzzles.wiki (Meta), App Store listing and a TapTap review of An Elmwood Trail, npm inkjs page, IF platform tools comparison (pvliesdonk if-craft-corpus).

## Real Thinky Dailies visual riddles, played in the browser (Dec 26, 2026)
Opened on thinkygames.com/dailies (no sign-in needed). Visual Riddles are a small share of each season (6 of 61 in S1, 6 in S3, 5 in S4, all by one setter); most dailies are pencil logic genres (Star Battle, Nurikabe, Slitherlink, Masyu, Akari, Shikaku, Nonogram, path variants). Every visual riddle shares a format: an illustrated scene, an "ANSWER" slot that shows the answer's length or format, a typed answer (or on-screen arrows), 3 to 8 progressive hints, a difficulty of 2 to 4 out of 5, and the rule card "Not all details will be important" and "Finding the answer may require multiple steps".

- 1-3 The Perfect Slippers (4/5). Twelve pairs of slippers on shelves, each with a label like NEIGH TIME, TWELVE MONKEYS, LO-FI VENN, one letter in each label coloured orange. Two clocks (green, orange) and six "hand" shapes above the answer slots. Steps: (1) the six shapes are clock hands, matched to one clock by colour and tip (triangle or circle); (2) each hand points to a number on its clock; (3) each label hides a number word inside it (NEIGH TIME = NINE, LO-FI VENN = ELEVEN) the way the hint says Twelve Monkeys does; (4) the number picks a slipper; (5) its orange letter is one letter of the answer. About five linked steps; most details are decoration.
- 1-27 A Key Clue (2/5). A legend shows three notch shapes worth 1, 2 and 3, and a top key labelled L. Four keys below. Steps: (1) notch values add up to a letter number (L = 12); (2) infer the rule behind the values (count the cut edges) to value an unlabelled notch; (3) notice one key's bow has an extra cut-out that also counts; (4) sum each key and convert to letters. Twist step built in.
- 1-46 You've Got Mail (2/5). Three envelopes and a note "Postal directions: 9 2 1 7 3"; the answer is five arrows. Steps: find each digit hidden in the art (stamp corners, a house number, a pigeon's eye), then read the arrow-like shape beside it (a pigeon's eyebrow, a pennant stamp), in the note's order.
- 4-23 An Information Gap (2/5). A redacted employee file with ten lines of ten visible letters, and a pixelated 10x10 photo with arrows tracing a path through highlighted pixels. Steps: count everything; notice both are 10x10; map pixels to letters; follow the path to spell BLURREDOUT.

What makes them good: the art is the puzzle (every clue is drawn, not written), there is always a format hint to work back from, a mapping between two parts of the picture is the central aha, a late twist step catches people who rush, the answer is a real word (gibberish means a step was missed), and red-herring detail is expected. Checking is a single typed answer. Our case should include two or three riddles built this way, alongside logic-grid genres.
