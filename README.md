# Nightdesk: detective case engine

A web engine for self-contained detective puzzle cases. Each case is one complete story told through
puzzles that make you think. Every puzzle hands over a **piece** of evidence, and the case ends with a
**meta puzzle** that needs all the pieces together. Players pick cases from a library.

Works on phones and desktops, installs to the home screen, and runs offline once loaded.
Saves stay on the device (IndexedDB), behind a small storage interface so cross-device sync can be added later.

"Nightdesk" is a working title.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173, plus a network address for your phone on the same Wi-Fi
npm test           # engine tests + every case checked against its solutions
npm run build      # checks every case, then builds the offline-ready app into dist/
npm run preview    # serves dist/ the way a host would
```

Offline install needs HTTPS hosting (GitHub Pages, Netlify, Cloudflare Pages). For a sub-path host such as
GitHub Pages, build with `BASE=/repo-name/ npm run build`.

## How a case is made

```
cases/<case-id>/
  meta.ts        title, blurb, play time, difficulty, cover art (loads with the library)
  case.ts        pieces, puzzles, the meta puzzle (loads only when the case is opened)
  story.ink      the story, in inkle's ink language
  solutions.ts   plain answers, never bundled; used by tests and to make answer hashes
  art.ts         optional SVG art
```

1. Copy `cases/sample-study` to `cases/<new-id>` and edit `meta.ts`.
2. Write the puzzles and pieces in `case.ts`. Leave `answerHash: ''` for now.
3. Write the answers in `solutions.ts`, then run `npm run hashes -- <new-id>` and paste the hashes into `case.ts`.
4. Write `story.ink`. The engine runs these knots: `intro` at the start, `after_<puzzleId>` after each solve,
   and `finale` after the meta puzzle. Line tags: `#speaker:Name`, `#me`, `#note`, `#title`, `#img:<art key>`.
   Choices (`* [text]`) show as reply buttons. ink can call `give("piece")`, `flag("name")`,
   `solved("puzzle")` and `has("piece")` if it declares them with `EXTERNAL`.
5. Add the case to `cases/index.ts` and `tools/cases.ts`.
6. `npm run validate` checks ids, hints, hashes, the story's knots, and that every puzzle can actually open.

### Pieces and the meta puzzle

A puzzle's `gives` lists the pieces it hands over. The meta puzzle lists its `inputs` and usually
`requires: { pieces: { of: [...], atLeast: n } }`. Lower `atLeast` lets players start the meta before they have
everything. Puzzles can also require other puzzles or story flags, so a case can branch.

### Puzzle types

| type | what the player does | answer |
| --- | --- | --- |
| `code` | spins letter or digit wheels, or types on a keypad | the characters |
| `pattern` | draws a path through a dot grid (smudges optional) | dot indexes, row by row |
| `order` | taps pictures in the right sequence | item ids in order |
| `pick` | picks the right picture(s); wrong picks can answer back | chosen item ids |
| `assemble` | places collected pieces into labelled slots (the usual meta) | piece ids by slot |

To add a type: its answer format and config checks go in `src/puzzles/logic.ts`, its screen in
`src/puzzles/views.tsx`. Nothing else in the engine changes.

Answers are stored as salted SHA-256 hashes, so reading the game's files doesn't give solutions away.

## Project layout

```
src/engine/    case data model, runtime rules, answer checking, the CaseSession that ties it together
src/story/     ink adapter (story is compiled at build time; the compiler never ships to players)
src/puzzles/   puzzle types: logic.ts (answers, checks) and views.tsx (screens)
src/storage/   SaveStore interface: IndexedDB, localStorage and memory stores
src/ui/        library, case screen (story, puzzles, evidence board), puzzle sheet, sounds
cases/         the case library
tools/         ink compile plugin, case checker, hash tool
tests/         Vitest tests
docs/          research notes and the architecture plan
```

## Adding sync later

Everything goes through `SaveStore` (`get`, `put`, `list`, `remove`) in `src/storage/saveStore.ts`. A sync store
can wrap the IndexedDB store and push or pull saves by `caseId`, keeping the newer `updatedAt`.
`migrate()` upgrades old saves when the save format changes.
