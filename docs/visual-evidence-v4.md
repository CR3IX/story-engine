# Visual evidence v4 (Dec 28, 2026)

Owner (his words): "i would still like the puzzles to be visual kind", "but how it is brought up can change", "It can actually come up as an exact visual puzzle lined up on a board as well", "it shouldnt feel wierd or clueless when its on the phone", "how do i know where to look". He agreed: "every solve opens the next" door.

## Rules
1. Every puzzle is visual at its heart: you look at a picture (a photo, a screenshot, a page, a drawing, a lock screen) and notice something. Not text search, not typed riddles.
2. Two presentations, same puzzle data (plug-and-play):
   - In-phone: the puzzle lives where it naturally would (a photo in Photos or a chat attachment, a lock screen over an app, a page in the Browser, a voice note's waveform). It is clearly marked as something to examine.
   - Board: the exact same visual puzzle laid out on its own evidence board, Thinky-style (picture, format hint for the answer, rule cards, hints).
   A case picks per puzzle; a player can always open any in-phone puzzle on the board view too.
3. Never clueless: an in-phone puzzle shows a gentle examine marker, the detective's own note ("This photo bothers me. Look at the fridge."), and the input shows what it wants (4 digits, a pattern, a time, pick 2 photos, tap the object). Leads tell you where to look.
4. Every solve opens the next door within seconds: a voice note, a call, an unlocked album/app/page, a new lead. No explanatory clue cards; the clue sheet records the fact in one line after the door has opened.
5. One burning question per chapter, visible in the case file.
6. Exactly one valid answer, solvable by anyone, brute force resisted (limited tries/lockouts or batch checks), multi-step noticing.

## Visual kinds (generic engine blocks)
- `inspect`: tap the detail in a picture (photo, screenshot, page) that answers the question shown ("What doesn't belong in her kitchen?"); zoom/pan; regions; limited wrong taps cost a gentle line.
- `visual-unlock`: a lock (PIN, pattern, slider, picture password, combination dial) whose answer is read from a picture elsewhere (fridge magnets in an order, a pattern drawn in condensation, a date on a photo); the lock shows what it wants; lockout after tries.
- `compare`: two or more pictures side by side or overlaid (slider, onion-skin, flicker); spot what changed or what matches; answer by tapping the difference(s).
- `sequence`: order pictures (photos, CCTV stills, screenshots) by visual cues; checked as a whole; optional reveal of an impossible one.
- `match`: connect items to items by what you see (voice to face by background sound picture, object to photo, handwriting to note).
- `riddle-board`: the classic Thinky-style visual riddle on a board (existing riddle kind), reachable from the phone.
Existing kinds stay available (search, contradiction, casefile, trace, timeline, unlock) but a case built with the skill uses them only as supporting steps around a visual core, or as the finale case file.

## Leads (guidance block)
- A lead is a short pointer delivered in-world ("Check her photos from that night." from a character, or the detective's own note), which badges the app it points to and appears in Notes > Open leads with the app's icon; tapping it opens the exact place.
- Inside the app the target is gently marked (a small examine badge on the photo/lock/page) until solved.
- Tiered hints per puzzle: nudge, focus, near-answer; never the answer outright.
