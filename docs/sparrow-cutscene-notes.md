# Sparrow: clarity notes for the cutscenes (for the director)

From the head writer, Dec 29, 2026. The owner, on the film mock: "I like the cinematic things... I would like it
for it to be a bit more clear... I didn't know what light watch is or night watch is." (docs/blocks-v6.md). The
story now introduces every term in-world in its first line or two (story.ink, chapter 1: "I run Lamplight, a night
line for lonely people"; "A caller. Nicknames only."; "Sergeant Okafor, the police officer"). The films are seen
first, so they should do the same. These are suggestions only: the writer has not touched any cutscene JSON.
Voiced words are unchanged unless marked; new captions and title cards need no voice.

## opening.json ("Thirteen Steps")

The film is the player's first minute. Today it says "Lamplight" before anyone knows what it is, and never says
who Ruth, Sparrow or Agnes are. One small caption per idea is enough:

1. Shot `street`, typed "Thursday, 23:41": add the place under it, e.g. "Thursday, 23:41 · 14 Wren Steps, Ruth's
   house" (or a `place` title card "14 Wren Steps").
2. Shot `hall`, Ruth's line "Hello. You're through to Lamplight. I'm Ruth.": add a small `place` title or lower
   third before or under it: "LAMPLIGHT · a night line for lonely people · 8 pm to midnight". This is the line the
   owner didn't follow; the caption fixes it without changing the voice.
3. Shot `phone`, typed "are you still there ruth": a header on the screen art or a caption "Lamplight · a caller
   called Sparrow". The player then knows the name before Agnes uses it.
4. The "Opened 23:48" stamp (`sp_cs_opened_stamp`) is the case's hook: hold it long enough to read (about 1.5 s
   on screen alone), and if a caption is possible, pair it with the watch: "Her watch stopped at 23:36." The story
   now makes the player notice the same pair within the first minute after the film (Agnes sends the last screen
   and the police note), so the film plants it and the chat lands it.
5. Shot `office`, Agnes "The police say she fell." / "I don't think she did.": a lower third "Agnes Mbeki · runs
   Lamplight" on her first line.
6. Typed "Saturday, 21:40" at the end: "Saturday, 21:40 · two days later" so the jump from Thursday is clear.

## training_tape.json ("The training film")

- First shot: a lower third "Ruth Achterberg · Lamplight volunteer · last spring". Agnes introduces the film in the
  chat, but a player replaying it from the Cutscenes app sees it cold.

## vigil.json ("The vigil")

- First shot: a lower third "Daniel Achterberg · Ruth's husband" and a place card "Lamplight office · Monday,
  18:00". The story now also shows Lamplight's post announcing the vigil (social post `p_lamplight_vigil`).
- Keep "Every March she baked for the whole line. Her day, she called it." exactly: the chapter 3 lock depends on
  it (`tools/puzzle-checks/sparrow.ts` reads it from the JSON).

## the_tape.json ("Thursday, 23:33")

- The typed line "Thursday, 23:33 · the hall" could say where the sound comes from: "Thursday, 23:33 · Ruth's
  recorder, in the blue tin by the front door". The player has just found the tin, but a replay comes cold.
- Keep Ruth's and Daniel's four lines exactly (the case file and the recorder evidence rely on them).

## ruths_tape.json ("For whoever listens")

- This is the case's last film and must end cleanly (the owner: "once the case is solved, it shouldn't end in a
  cliffhanger"). It does today: Ruth's "I'm not going anywhere." then the title. Please don't add a sting, a new
  voice or an unanswered image after the title. A warm fade (the night room's lamp, the line opening at eight) fits
  the story's last lines.
- Optional: a typed card "Thu 26 Nov · 22:50 · the first file" already exists; fine as is.

## Words to keep consistent across films and chat

| term | say it as | first said in the chat |
|---|---|---|
| Lamplight | "Lamplight, a night line for lonely people" | Agnes, intro, line 1 |
| the line / the night line | Lamplight's service; never "night watch", "light watch" | Agnes, intro |
| Sparrow | "a caller", a nickname | Agnes, intro ("A caller. Nicknames only.") |
| volunteer | the people who answer (Ruth, Pim) | Agnes, intro |
| work phone | Lamplight's phone Ruth used for the line | Agnes, intro |
| Okafor | "Sergeant Okafor, the police officer" | Agnes, intro |
| box room | the small room next to the bedroom where Ruth did her shifts | Daniel, after the lock |

## Director's pass (Dec 29, 2026): what the films now say

Every film is in the approved style (painted WebP layers, `tools/art/scenes/sparrow-opening.js` and
`tools/art/scenes/sparrow-films.js`) and names each new idea on screen once, in a short card, while the picture
keeps moving. Cards are 3 to 7 words, on screen 2.4 to 4.3 s, never two at once, never under a subtitle.

- **opening** (~65 s, 9 shots): street ("Thursday, 23:41" · "14 Wren Steps, Ruth's house") → door ("Chained from
  the inside") → **new shot `room`**, Ruth's empty box room, the lamp still on, the Lamplight card in the window,
  her greeting moved here ("Hello. You're through to Lamplight. I'm Ruth.") with the card "Lamplight · A night line
  for lonely people · Ruth answered it from this room" → hall, broken glass ("Ruth fell down these stairs") →
  phone on the floor ("A message from Sparrow · a caller · nicknames only", then "are you still there ruth" typed)
  → opened ("Opened 23:48" held alone 1.5 s, then "Ruth's watch stopped at 23:36 · so who opened it at 23:48?")
  → landing (the light goes off; someone crosses in front of the box room's slit of light and climbs; "Take your
  time. I'm not going anywhere."; "Someone was still in the house") → SPARROW → office ("Two days later",
  "Saturday, 21:40", "Agnes Mbeki · she runs Lamplight", her two lines).
- **training_tape**: lower third "Lamplight training film · Ruth Achterberg · volunteer · last spring"; the
  viewfinder's date moved to the top so it no longer sits under the subtitles; soft camcorder focus.
- **vigil**: "Lamplight office · Monday night · Ruth's vigil", then "Daniel Achterberg · Ruth's husband"; Pim's
  phone UI now inside the frame; the March line unchanged.
- **the_tape**: opens on the tin ("Ruth's recorder · in the blue tin by the front door"), the file ("THU 10 DEC ·
  hall.wav", 23:33), the four lines over the landing ("The landing · recorded from the hall below"), the fall,
  "23:34 · the time Ruth fell". The four lines unchanged.
- **ruths_tape**: "Thursday 26 Nov · 22:50", "Ruth's first recording · two weeks before she died", her hand
  setting the recorder in the tin; the stairs in first light; the office; the Lamplight app ("Someone's still
  up.", "Start shift"); the title. No sting, no new voice, a warm fade.

## Voice lines to render

No voiced line was changed or added: every `voice` clip id and every voiced text is as before (the opening's
`cs_ruth_01` moved from shot `hall` to shot `room`, same clip, same words). These existing clips are still
missing and need `npm run voices -- sparrow` (the case checker lists them): `cs_daniel_01..03` (vigil),
`tape_hall_ruth_01..03`, `tape_hall_daniel_01` (the_tape), `tape_last_ruth_01..07` (ruths_tape).
