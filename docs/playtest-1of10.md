# Playtest: why a player might rate the live build 1/10

Played 2026-12-26 as a first-time player on an iPhone-sized screen (390x844, touch, mobile, autoplay only after a tap) in headless Chromium (puppeteer-core + @sparticuz/chromium). Both builds were built with `BASE=/story-engine/` and served statically under `/story-engine/`, the way GitHub Pages serves them.

Builds:
- **83a07f7**: The Blue Hour is first in the library, then The Velvet Room and The Quiet Vault.
- **2b68f24**: only The Velvet Room and The Quiet Vault, both marked "Sample".

Screenshots are in `/tmp/pt/` (scratch space, not in the repo):
- `bh/`, `v1/` and `v1b/`: real-time first 2 to 2.5 minutes with no skipping.
- `stuck-*`: tests of how a call ends.
- `d-bh/` and `d-vr/`: hand-played sessions.
- `bhfull/`: a full scripted run of The Blue Hour.

Setup note: `vite preview` (vite 8) gave a 404 for the main JS whenever the browser sent `Sec-Fetch-Dest: script`, so the page loaded blank. That is a quirk of local preview only, not GitHub Pages, so I served `dist/` with a plain static server instead.

What worked:
- Every audio file loaded with a 200, and all decoded.
- Music starts on the first tap. It is a Web Audio loop of about 64 s.
- Voice notes autoplay, the ringtone plays, and call lines play in order.
- No console errors and no failed requests.
- The art is clean and consistent.
- Tap targets on the "pick" puzzles are generous.

---

## Build 83a07f7 (The Blue Hour first)

### 1. Listening to a call all the way through locks the game for good (game-breaking, at 0:30)

**What happens:** 4 seconds into the case, Margit calls. The player answers and listens to all five lines. The screen then says **CALL ENDED** with a greyed-out, disabled End button, and it never goes away.
- In the real-time run it was still stuck 2 minutes later: `/tmp/pt/bh/009-t.png` through `026-end.png`.
- Logs: `stuck-bh-listen` shows "callscreen ended" from 31 s to 67 s, `end disabled: true`, and "still on call screen" after tapping End.
- Reloading does not help. The case resumes straight into the same call ringing again (`/tmp/pt/stuck-bh-listen/07-reload-library.png`), and listening to it again locks it again.

**Who escapes:** only players who hang up mid-call or decline it (`stuck-bh-hangup`, `stuck-bh-decline`).

**How far it reaches:** the bug hits all four Blue Hour calls. I reproduced it again on Kofi's call (`d-bh/017-kofi-call-stuck.png`) and on Inspector Kale's call in The Velvet Room.

A first-time player sits through the opening call, then has a dead phone screen with no way out. On its own that explains 1/10.

**Root cause** (`src/blocks/story/call.tsx`, the "Play each line in order" effect, deps `[phase, at]`):
- When `at >= lines.length`, the effect calls `setPhase('ended')` and schedules `close('answered')` 900 ms later.
- The phase change re-runs the effect. Its cleanup clears that timeout, and the new run returns early because `phase !== 'talking'`. So `close()` never fires.
- The End button is `disabled={phase === 'ended'}`, and `takeovers[i]` is never saved, so resume rings the call again.

**Why tests missed it:** `bhplay.mjs` and `v2play.mjs` press "End call" 4 seconds into every call, so no test ever listened to a call to the end.

**Fix:**
- Put the "ended, close after 900 ms" timer in its own effect keyed only on `phase === 'ended'`.
- Keep End enabled while the phase is `ended`.
- Add a playthrough test that answers each call and waits, without touching anything, until the story moves on.

### 2. Declining a call breaks the story logic (`d-bh/003-dup-choice.png`, `stuck-bh-decline/02-after-2.png`)

If you decline, the feed shows "Missed call · Margit Ashgrove" with the subtitle "Incoming call: Margit Ashgrove", then "Call ended.". Then you pick "Who else knows?" and Margit answers as if you had heard her whole call. The detective never learned what was stolen.

Since declining is one of only two ways past bug 1, many players will see this.

**Fix:**
- After a decline, do not carry on with the story until the call has been returned. Make "Call back" the "Your move" action.
- Drop the narration line "Call ended." when the call was missed.
- Drop the redundant "Incoming call: X" subtitle.

### 3. Every reply the player picks appears twice (`d-bh/003-dup-choice.png`)

Two identical orange bubbles: "Who else knows?" / "Who else knows?", and again "How good?" / "How good?". The engine echoes the choice, and the ink then prints the same line again tagged `#me`. It looks like a bug on the very first choice.

**Fix:** either hide the choice text with ink's `[...]` (write `* [Who else knows?]`, as the Kofi call already does), or have the engine skip a `#me` line when it matches the chosen text.

### 4. The puzzles' payoff feels unearned, and the clue cards do the thinking

Puzzles I solved from the picture alone, before reading the solutions:

- **The copy (glare):** fun and fair. You compare the copy with Yuki's photo and Theo's photo, and pick the "cloud" (the reflection) and three dots (dust specks). I solved it first try, and the hit boxes are generous (`d-bh/007-copy-picked.png`).
  - The clue card then says the copyist painted the dust as **"birds"**, but the copy shows black dots and the real birds are on all three versions.
  - The card also hands over a fact the player never worked for: "61 x 46 cm" (`d-bh/008-copy-result.png`).
- **Kofi's Thursday (logbook):** the answer, "02:25 STUDIO LIGHT ON", is the boldest, brightest line on the page (`d-bh/010-kofi-open.png`). There is nothing to deduce, only reading.
  - The layers overlap into a muddy page: white text over grey, with the faint Wednesday layer tangled through.
  - The "torch toggle" from `docs/blue-hour-evidence.md` (the panel fix) is not in the build. The only control is Zoom.
  - The 6/5/2 answer boxes run off the right edge of the screen: the last group sits at x 386-436 on a 390 px screen (`d-bh/011-kofi-scroll1.png`). The player can't see how many letters the last word needs.
  - Straight after solving, Kofi's 45-second call re-explains the same thing ("I go to the roof at 02:05… the studio window was bright").
- **Noodles at 01:59 (spoon):** the best of the three, and a real two-step deduction. The concave spoon flips the cabinet upside down; read the hooks, then remove the roof key and ladder key that Kofi carries, and STORE is left. Hint 1 nudges well.
  - Risk: a player who only mirrors the image left to right gets VAULT or ANNEX, both 5 letters, so the box count does not catch the mistake.
  - The keys in the spoon's inset are tiny without Zoom.

On top of that, every solve is announced four times: "Evidence · examined / Clue found ✓", "Examined: X", "New clue on your sheet: …", and a narration line (`d-bh/028-continue.png`). Each clue card is a 40 to 60 word paragraph full of new story facts (`d-bh/029-clues-tab.png`).

**Fix:**
- Rebuild the logbook so the grooves are actually faint and the torch toggle exists.
- Let answer slots wrap, or shrink them when they would overflow.
- Cut the call that re-explains the logbook answer.
- Keep each clue card to the one fact the player deduced, and move new facts into the story beats.
- Announce a solve once.
- Fix "birds".

### 5. A slow, text-heavy opening

The first puzzle arrives at about 2:00: a 30-second call, then 419 words of chat, narration and three voice notes (`d-bh/002-next.png`; word count from the feed text). The narration repeats itself: the chapter card says "Friday, 07:52…" and the next line says "Friday. 07:52.".

"Tap to skip ahead" appears only as small grey text once something is loading. There is no interaction between the call and the first evidence except two cosmetic choices.

**Fix:** cut the opening to one call and one or two messages before "The copy". Make the first choice change something, or remove it.

### 6. Possible silent voices on a real iPhone (not verified; check on a device)

Every voice clip, ringtone and message sound is a `new Audio(url).play()` started from a timer, not from a tap (`src/audio/audio.ts`, `playVoice` / `playUrl`). Chromium allows that after any first tap. WebKit on iOS can refuse a play() on a fresh media element that is not inside a gesture.

If it does:
- voice notes fall back to the "simulate" path in `voice.tsx` and show a moving waveform with no sound;
- call lines advance every 350 ms, so a call flashes past, and then bug 1 locks it.

Only Web Audio music would play.

**Fix:** open the build on a real iPhone. If it is silent, play voices through the Web Audio context unlocked on the first tap, or through a single `<audio>` element unlocked once and reused.

### 7. Smaller things

- The library's hero art fills the whole first screen, so the case card starts below the fold (`bh/001-library.png`).
- A plain "What should people call you?" form comes before any hook (`bh/002-opened.png`).
- The music is one 64-second numpy-synthesized loop per chapter. I could not listen to it, but a single short loop may feel repetitive over a 60 to 90 minute case.
- Selection numbers sit on top of the dots you picked, so they hide your picks (`d-bh/007`).
- "Choose" is below three big images, so you have to scroll to submit.

---

## Build 2b68f24 (two sample cases only)

### 1. The same call lock hits the first case at about 1:30

The Velvet Room is the first card. Solve the setlist, and Inspector Kale calls. Listen to the end and you get the same permanent "Call ended" screen, still stuck 10 s after the last line (`d-vr/008-vr-call-after.png`, and the log above).

The Quiet Vault has no call, so it is the only case in this build that can be finished without hanging up early.

The root cause and fix are the same as 83a07f7 #1: `call.tsx` is identical in both commits.

### 2. The library is two "Sample" 5 to 10 minute toys, and the real case is gone (`v1/library-full.png`)

The cards are labelled "Sample", "5 to 10 min" and "difficulty 1 of 5" / "2 of 5". The previous real case, Two Loops, is missing because engine v2 only finds cases that have a `case.json`, and Two Loops still uses `case.ts` / `meta.ts`.

Anyone expecting a full case would open the site and find two short demos.

**Fix:** never ship a library made only of samples. Port Two Loops to the v2 format, or keep it listed until the replacement is ready.

### 3. The puzzles are generic

- **Rosa's setlist:** the first letters of the four replacement songs spell DOCK. I solved it in seconds (`d-vr/004-setlist-open.png`). It is a textbook acrostic with no "aha".
- **Three camera stills:** the answer is a wall clock about 35 px wide in each still. You need Zoom to read the hands, and the art is a flat green corridor repeated three times (`d-vr/010-qv-open.png`).

Neither feels like a visual puzzle tied to a story.

**Fix:** treat these as engine demos only, or give each one a twist step like the spoon puzzle in The Blue Hour.

### 4. Repeated replies, and a play button that pauses

- Chosen replies are echoed, as in 83a07f7 #3: "Why would anyone think it was you?" appears twice.
- Voice notes start by themselves. A player who then taps ▶ actually pauses the note, because the button is a toggle. In `v1/log.txt`, the clip started at 14.5 s and my tap at 16.0 s stopped it. `v1/006-choices.png` shows the pause icon at 0:00.

**Fix:** as in 83a07f7 #3. Also make the autoplay obvious: animate the waveform and show the elapsed time from the start.

---

## Top 3 overall

1. **Calls lock the game when you listen to the end.** This happens in both builds: 30 seconds into The Blue Hour, and about 1:30 into The Velvet Room. Reloading just rings the same call again. Fix the effect in `call.tsx`, keep End enabled, and add a test that waits out each call instead of hanging up after 4 s.
2. **The story looks broken in the first minute.** Every chosen reply is printed twice. A declined call reads "Missed call… Call ended." and the conversation carries on as if you heard it. Hide the choice text in ink, make a missed call block the story until "Call back", and drop the stray narration.
3. **The payoff feels hollow.** The second Blue Hour puzzle shows its answer in the largest text on the page, its answer boxes run off the screen, a call then re-explains it, and clue cards hand out facts the player never deduced. The 2b68f24 library is only two 5-minute "Sample" cases with trivial puzzles. Rebuild the logbook as designed (faint grooves, torch toggle), let answer slots wrap, keep each clue to the one deduced fact, announce a solve once, and never ship a library of samples only.

Check on a real iPhone: whether voice clips and the ringtone actually sound (83a07f7 #6). If they don't, the voice notes are silent and calls race straight into the lock.
