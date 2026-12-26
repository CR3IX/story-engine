# Two Loops: art contract for the build (Dec 26, 2026)

Sources of truth: docs/riddles-v10.md (every scene, element, position and text), docs/story-bible.md, cases/two-loops/story.ink (story beats and #img keys), docs/art-direction.md (style, palette, strokes, review checklist).

## Files and exports (each artist owns only their file)
- `cases/two-loops/art/a.ts`, `b.ts`, `c.ts`, `d.ts`. Each exports `export const art: Record<string, string> = { ... }` (SVG strings keyed by the names below) and may export helper functions. Plain TypeScript, no imports from other art files, no runtime deps. Generating SVG with loops/helpers is encouraged (kolams, grids, clocks).
- Practice only (file b.ts) also exports `export const practiceHide = { grid: { x, y, cols, cell, gap }, tiles: string[] }`: `art.practice` is the scene WITHOUT the profile-grid thumbnails (an empty area where the grid sits); `tiles[i]` is the inner SVG markup of thumbnail i (newest first, as the profile grid shows them), drawn in a 0..cell box (no <svg> wrapper). The engine lays tiles left to right, top to bottom, at x + col*(cell+gap), y + row*(cell+gap); hiding a tile reflows the rest. Make sure the riddle's logic (riddles-v10 section 5) works under exactly that layout, cell >= 24.

## Every SVG
- `<svg viewBox="0 0 300 H" xmlns="http://www.w3.org/2000/svg">`, no width/height attributes. Riddle scenes: H between 300 and 460 (taller is fine on a phone; the engine lets players zoom and pan). Board cards: exactly 300x220. Piece tiles: 120x120. Story images: 300x200 (or 300x240).
- Background filled (no transparency). No gradients, filters, <image>, external fonts or CSS. Font: font-family="ui-monospace, Menlo, monospace" for printed/receipt text, "system-ui, sans-serif" otherwise; font-weight as needed. Text >= 13 units; anything smaller that matters appears again in a zoom inset.
- If you use ids (clipPath, patterns, markers), prefix them with the art key, e.g. `kolam-clip1`, so two SVGs on one page never collide.
- Strokes 1.5 / 3 / 4 only; ink #241820; palette per art-direction.md.
- Riddle scenes contain everything the player needs, including the rule line if riddles-v10 gives one, but NOT the ANSWER slot, the two rule cards or hints (the engine draws those).
- Riddle answers must be readable as the design intends and nothing else: follow riddles-v10 positions, counts and letters exactly; the proof scripts in tools/puzzle-checks/two-loops-v10.ts hold the data (read them to get every count/letter right).

## Keys
- a.ts: riddles `kolam`, `sweets`, `slippers`; story `sikku_demo`, `kumkum_box`, `lane_chat`.
- b.ts: riddles `notes`, `practice` (+ practiceHide), `cake`; story `chit_notice`, `selvam_book`, `divya_calls`.
- c.ts: riddles `wardcall`, `tracker`, `timelapse`; story `caller_id`, `register_stub`, `bp_file`, `ward_noon`.
- d.ts: board cards `bus_stand`, `tank_lane`, `car_interior`, `midnight_status` (details at the exact rects of riddles-v10 section 10.2; every detail clearly visible and tappable), the board question `doorstep` (today's two-loop kolam on the step, 300x200, also used as a story image), `car_reveal` (section 10.4, 300x300; it must NOT show the answer word CHEATER, only the pinned chips 1-7 numbered and the caption strip in that order, the stub joined to the slip with ATTENDER PASS / FEMALE WARD 7 and the name JAYA across the perforation), piece tiles `tile_<pieceId>` for all ten pieces (120x120, picture only; caption drawn by the engine), story `tin_found`, `epilogue_step`, and `cover` (library card art, 300x200, mood of the case, no spoilers).

## Review (each artist)
Render with `npx tsx tools/art/render.ts cases/two-loops/art/<x>.ts 340 /tmp/art-<x>` and look at every PNG with the Read tool. Check at 340px: all text legible, counts countable, the riddle's clue readable and its twist fair, no clipping or overlap, checklist in art-direction.md. Fix and re-render until right. Then also render at 600 width and check again.
