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
