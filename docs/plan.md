# Case engine plan

## Goals
- One engine, many self-contained cases. Players pick cases from a library; every case ends.
- Each case: story beats interleaved with puzzles that make you think. Every puzzle's solution yields a **piece**; the case ends in a **meta puzzle** that needs the pieces together. Target 1 to 2 hours per case.
- Web, cross-platform, works offline once loaded (installable PWA). Saves stay on the device, behind a storage layer so sync can plug in later.
- Fair hints, no grinding, no memory chores, no repetitive tapping.

## Stack and why
- **TypeScript + Vite + React.** Typed case data catches authoring mistakes early; Vite builds fast and has a mature PWA plugin; React is the most common UI stack, so it's easy to find help and contributors.
- **ink (inkjs) for story only.** Best tool for branching dialogue and conversation state, MIT, one-JSON-string saves. Compiled at build time, so players never load the compiler.
- **Puzzles, pieces and case structure in typed data, not in ink.** ink is weak at puzzle logic and validation; TS data plus a validator is strong at it.
- **vite-plugin-pwa (Workbox)** precaches the app shell and each case, so it runs with no connection and installs to the home screen.
- **IndexedDB** for saves (localStorage fallback), behind a `SaveStore` interface.
- **Vitest** for engine tests, plus a `validate-cases` script that checks every case before build.

## How it fits together
```
src/
  engine/        case runtime: state machine, unlock graph, pieces, hints, answer checking
  story/         ink adapter: runs knots, reads tags, external functions give()/unlock()/solved()
  puzzles/       puzzle type registry; one folder per type (UI + checker)
  storage/       SaveStore interface, IndexedDB store, (later) RemoteStore for sync
  ui/            library (case picker), case screen, story feed, evidence board, hint sheet
cases/
  <case-id>/     case.ts (manifest + puzzles), story.ink, art/
tools/           ink compile step, case validator
```

### Case = manifest + story + puzzles
- `case.ts`: id, title, blurb, length, difficulty, cover art, list of puzzles, meta puzzle, unlock rules, epilogue knot.
- `story.ink`: knots the engine runs at key moments (`intro`, `after_<puzzleId>`, `finale`). Lines carry tags like `#speaker:Anna` or `#evidence:photo_3` that the UI renders. ink calls back into the engine with `give("piece")`, `unlock("puzzle")` and reads `solved("puzzle")`.
- Puzzles are instances of reusable **puzzle types**. First types: `code` (letters/digits on wheels or keypad, covers ciphers), `pattern` (draw a path on a grid), `order` (arrange items), `pick` (choose the right one(s) from a picture set), `assemble` (place pieces into slots: the meta). More types later (logic grid, spot the difference, map route) without engine changes.
- Answers are stored as salted hashes, so reading the files doesn't spoil the solution.

### Pieces and the meta puzzle
- Solving a puzzle gives one or more pieces (a word, number, symbol or picture) that go onto the case's evidence board.
- The meta puzzle lists its inputs (piece ids). It opens when enough pieces are in, shows them beside it, and needs all of them to crack. It is itself an instance of a puzzle type, usually `assemble`.
- Unlock rules form a small graph (puzzle B needs A, the meta needs 3 of 4 pieces), so cases can branch a little instead of being one straight line. The validator checks the graph has no dead ends.

### Saves
- One save per case: ink state JSON, solved puzzles, pieces, hint tiers used, mistakes, timestamps, case version. Versioned with migrations, so changing a case doesn't break old saves.
- `SaveStore` has `get`, `put`, `list`, `remove`. Today: IndexedDB. Later: a sync store that merges per case by last update.

### Library
- A registry lists every case's manifest; the case itself loads only when opened (code split), so the app stays small as cases grow. Shows progress, length and difficulty; room later for a daily puzzle and new case drops.

## Placeholder case (for testing only)
A tiny 3-puzzle case with a few lines of story and a small meta, just to prove the engine end to end. No real story yet.

## Build order
1. Project skeleton, PWA, storage layer.
2. ink adapter and story feed.
3. Puzzle registry and the five first types.
4. Pieces, evidence board, meta flow, hints.
5. Library screen, placeholder case, validator and tests.
6. Phone-size testing and polish.
