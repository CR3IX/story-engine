# SPARROW: art briefs (chapter 1)

For illustrators. One section per art key; the key is the file name in `cases/sparrow/assets/art/` (svg, png,
jpg or webp). Every key below exists now as a labelled **placeholder** SVG (dashed violet frame, the word
PLACEHOLDER): replace it with the final file under the same key; delete the placeholder if the extension changes.
Story and facts: `docs/sparrow-bible.md`.

**Style for the whole case.** Quiet, cold, intimate. Night blues and charcoal, warm tungsten for the house,
one accent colour: Lamplight violet `#7a5cff` (the app, the work phone's case, its glow). Photos look like
real phone photos (slight noise, honest light), not illustrations. Screens are clean, iPhone-like UI (SF-style
sans, generous spacing, rounded bubbles). Cutscenes: cinematic, low-key light, painterly-realistic, deep shadow,
no faces in the opening film. No country markers anywhere: no flags, no licence plates, no currency, no
national police insignia (police documents say "River Division"), English signage only, neutral architecture
(steep terraced houses that could be in many port cities).

**Never show** (spoilers): Daniel holding a second phone; anything in the blue tin; the body; the work phone on
the hall floor in any still image (the opening film may show it; stills may not until chapter 3).

## Index

| key | used by | size | priority |
|---|---|---|---|
| sp_cover | library card | 900 x 1950 | 1 |
| sp_wallpaper, sp_lock | phone home and lock screens | 900 x 1950 | 1 |
| sp_agnes, sp_daniel, sp_okafor | avatars, call screens | 512 x 512 | 1 |
| sp_last_message | Agnes's screenshot, contradiction proof | 900 x 1950 | 1 (evidence) |
| sp_police_note | police note document | 1200 x 1600 | 1 (evidence) |
| sp_ruth_desk | Agnes's photo of Ruth | 1200 x 1500 | 2 |
| sp_ruth_id, sp_workphone_bag | album "From Agnes" | 1200 x 1500 | 2 |
| sp_lamplight_icon | Lamplight app icon | 512 x 512 | 1 |
| sp_ev_archive, sp_ev_account, sp_ev_page1 | evidence card thumbnails | 600 x 600 | 2 |
| sp_web_lamplight, sp_web_ruth, sp_web_wrensteps | in-game web pages | 1200 x 800 | 2 |
| sp_cs_* (23 layers) | opening film "Thirteen Steps" | 900 x 1600 | 1 |
| sp_tape_* (6 layers) | training film | 900 x 1600 | 1 |

Cutscene layers: 900 x 1600 (9:16), PNG with transparency (or SVG) unless marked **opaque**. The camera moves
up to about 12% and zooms to 1.22, so paint 10% bleed past every edge on opaque layers and keep key detail inside
the middle 80%. Depth numbers say how fast a layer moves (0 still, 1 with the camera, above 1 foreground).

---

## Phone and library

### sp_cover
Library card. A dark staircase seen from the bottom; on the third tread a phone in a violet case lies face up,
screen glowing violet, lighting the underside of the banister. Title space top third: "SPARROW" set in the game's
title type by the UI (do not letter it). Mood: one light source, the phone.

### sp_wallpaper / sp_lock
The detective's own phone. Abstract night river: the dark water of a wide river under bridges, long reflections
of street lights, slight rain blur. Lock screen: the same, darker, more blur, so white clock text reads. Nothing
personal (no people, no pets): "it should not be personal".

### sp_lamplight_icon
App icon: a small table-lamp glyph in warm white on a violet `#7a5cff` rounded square with a soft inner glow.
Must read at 60 px.

### sp_agnes
Agnes Mbeki, 63. Close-cropped grey hair, deep brown skin, reading glasses on a beaded cord, a heavy knit
cardigan. Tired, kind, direct gaze. Photographed at the Lamplight office at night, warm lamp light from the left.

### sp_daniel
Daniel Achterberg, 47. Neat short beard going grey, soft eyes, a navy cardigan over a collared shirt. He must
look gentle and trustworthy: a man you'd want to help. Indoors, soft window light. No phone in shot.

### sp_okafor
Sgt Femi Okafor, 54. Shaved head, greying stubble, dark suit, tie loosened, a plain lanyard with no insignia.
Car-park light at night through a windscreen. Tired, decent.

---

## Story pictures and documents (exact contents matter)

### sp_last_message (evidence: the proof in "Daniel's account")
A phone screenshot of the Lamplight volunteer app, taken by the police on Friday morning. Clean iPhone-like UI,
dark mode, violet accents.
- Status bar: 09:12, battery 18%.
- Header: back chevron, avatar circle with the letter S, title **Sparrow**, subtitle "Caller · since 29 Oct".
- Thread, bottom of the screen, oldest at top:
  - Sparrow bubble (left, grey): "do you ever think about leaving" · 23:19 · under it, small grey: "Opened 23:19".
  - Ruth's voice reply (right, violet): play button, waveform, "0:14" · 23:21.
  - Sparrow bubble (left): "**are you still there ruth**" · 23:47 · under it, small grey: "**Opened 23:48**".
- Composer bar at the bottom: "Reply by voice" with a microphone button.
- "Opened 23:48" must be legible at phone size but quiet (the player should *notice* it, not be shown it): about
  60% the size of the bubble text, grey `#8e8e93`.

### sp_police_note (document)
A one-page "Sudden death: initial note" on plain police letterhead "River Division · Sudden death report" (no
crest, no country). Typed, with two handwritten ticks. Exact text, in this order:
- Deceased: Ruth ACHTERBERG (44), 14 Wren Steps.
- Found: Fri 11 Dec, 07:10, by husband (Daniel ACHTERBERG, 47) at foot of staircase (13 treads). Call 07:12.
- Front door: **chained from inside**; crew waited while husband removed chain.
- **Back door locked. No sign of forced entry. Windows latched.**
- Broken wine glass on treads 2-3. Red wine on cardigan.
- Prescription sleeping tablets (hers) on landing table.
- Smartwatch: **heart-rate record ends 23:36**.
- Lamplight work phone recovered at scene; returned to coordinator (A. Mbeki).
- Husband states asleep from approx. 22:45, woke 07:00 (alarm).
- Assessment: fall, likely after alcohol with medication. Not suspicious.
- Toxicology requested (routine, 6-8 weeks).
- Officer: Sgt F. Okafor.
Must **not** say where the work phone was found.

### sp_ruth_desk
Photo (phone photo, last spring): Ruth Achterberg, 44, at a Lamplight desk at night, laughing at something off
camera, headset round her neck, both hands round a chipped mug. Shoulder-length dark-blonde hair, freckles, a
grey jumper, a slim smartwatch on her left wrist. A violet-cased phone on the desk. Warm, alive: the player should
like her at once.

### sp_ruth_id
Lamplight volunteer ID card on a lanyard, lying on a desk: the lamp logo, "Lamplight · Volunteer", photo of Ruth
(the same face), "**Ruth**", "Tuesdays & Thursdays · nights". No surname, no number.

### sp_workphone_bag
A clear evidence bag on a desk holding a phone in a violet case. Printed label: "Lamplight property · returned
Fri 11 Dec · Sgt F. Okafor". Stuck to the bag, a yellow sticky note in Agnes's handwriting: "**PIN (from Daniel):
0203**". (Fair clue for chapter 3: Daniel knew her codes; 0203 is 2 March.)

---

## Evidence thumbnails (600 x 600, simple, iconic)

- **sp_ev_archive**: the Lamplight app's log list on a violet-cased phone, rows blurred, a search field on top.
- **sp_ev_account**: a call-transcript card: phone handset glyph, "Daniel · 6 min", three lines of grey text bars.
- **sp_ev_page1**: an open case-file notebook page, two lines with blank underlines, a pencil.

## Web pages (1200 x 800)

- **sp_web_lamplight**: "The night room": a small office at night, three desks with green-shaded lamps, a kettle
  and mismatched mugs, a corkboard of thank-you cards (no readable names). Warm and a bit shabby.
- **sp_web_ruth**: Ruth's volunteer profile photo, head and shoulders, smiling, plain wall behind.
- **sp_web_wrensteps**: Wren Steps by day, overcast: a very steep street of narrow terraced houses with stone
  steps instead of a pavement, iron railings, one door in faded blue (number 14, the number not readable).

---

## Opening film "Thirteen Steps" (cutscenes/opening.json)

Night, rain, Thursday 23:41-23:50. No faces, no body. The film must mean more on a second viewing.

### Shot street (7.4 s, slow creep up the street)
- **sp_cs_street_sky** (depth 0.08, opaque): heavy low night cloud lit orange-grey by the city; no moon.
- **sp_cs_street_houses** (0.35, transparent above roofline): Wren Steps at night from the bottom: stone steps
  rising between narrow terraces, wet and reflecting street lamps. Number 14, halfway up on the right, has a lit
  fanlight over the door and one upstairs window (the box room) glowing warm.
- **sp_cs_street_window** (0.35, light layer, screen blend): only the glow of number 14's box-room window and
  fanlight, on black, so it can pulse.
- **sp_cs_street_lamp** (1.3, foreground): a dark iron lamp post and railing, close, left edge, out of focus.

### Shot door (5.2 s, dolly in)
- **sp_cs_door** (0.55, opaque): number 14's front door, faded blue, a frosted glass panel. Through the glass, the
  hall light, and the dark line of a **door chain** across the inside. Rain on the step.
- **sp_cs_door_glow** (0.55, light layer): the warm light through the frosted glass only.
- **sp_cs_door_railing** (1.3, foreground): wet railings, out of focus, bottom right.

### Shot hall (~6 s, creep up from the floor)
- **sp_cs_hall_stairs** (0.35, opaque): inside, a low angle from the hall floor looking up a steep, narrow staircase
  of 13 treads into darkness. Worn runner. The fourth tread visibly paler and worn at the edge. At the foot, on the
  right, a small hall shelf with a few objects in shadow (do **not** make any tin noticeable).
- **sp_cs_hall_lightpool** (0.35, light layer): the warm pool of the hall pendant on the lower treads.
- **sp_cs_hall_glass** (0.75): a broken wine glass on treads 2-3: the stem, a curved shard catching light, dark
  drops of wine. Transparent around it.
- **sp_cs_hall_banister** (1.3, foreground): turned banister spindles, close, dark, left.

### Shot phone (7.6 s, push in)
- **sp_cs_phone_floor** (0.4, opaque): old floorboards at the foot of the stairs, close, the bottom tread's edge
  at the top of frame; a cardigan sleeve's edge just out of focus at one corner (no hand, no body).
- **sp_cs_phone_device** (0.8): a phone in a violet case lying face up on the boards, screen dark. Also used as
  the film's thumbnail.
- **sp_cs_phone_screen** (0.8, light layer): the same phone's screen lit: lock-screen notification "Lamplight ·
  Sparrow · 1 new message" (no message text: the caption types it), violet light spilling on the boards.

### Shot opened (5.2 s, hard cut, push, small shake on the sting)
- **sp_cs_opened_screen** (0.7, opaque): macro of the open Lamplight conversation: the bubble "are you still there
  ruth", 23:47, and the empty space under it. Slight screen moiré.
- **sp_cs_opened_stamp** (0.7): only the small grey text "**Opened 23:48**", placed exactly under the bubble in
  sp_cs_opened_screen (same scale), on transparent.
- **sp_cs_opened_shadow** (1.1, multiply): the soft shadow of a hand and fingers falling across the screen from the
  top right, as someone picks the phone up. Shadow only, no skin, no sleeve.

### Shot landing (7.4 s, creep up)
- **sp_cs_landing** (0.4, opaque): from the foot of the stairs, looking up to the landing: a small table with a
  blister pack of tablets; two doors: one ajar and dark (the bedroom), one closed with warm lamp light under it (the
  box room). Darkness at the top.
- **sp_cs_landing_light** (0.4, light layer): the hall pendant's light on the stairs; it switches off mid-shot.
- **sp_cs_landing_banister** (1.3, foreground): banister rail and newel post, close, right.

### Shot title (5.6 s): black fill only, title "SPARROW" set by the engine.

### Shot office (~7 s, cinematic push)
- **sp_cs_office_window** (0.2, opaque): the detective's office window at night: the river city, bridges, lights,
  rain streaks on the glass.
- **sp_cs_office_desk** (0.85): a plain desk in the dark: a closed laptop, a notebook, a cold coffee, a phone face
  up. Nothing personal (no photos, no keepsakes).
- **sp_cs_office_screen** (0.85, light layer): the phone's screen lit with an incoming call "Agnes Mbeki", its glow
  on the desk.

## Training film (cutscenes/training_tape.json)

Last spring, filmed on an old camcorder at the Lamplight office in early evening. Warm, slightly overexposed,
soft. This is the one place we see Ruth move: she must feel real and kind.

- **sp_tape_office** (0.3, opaque): the Lamplight night room (as sp_web_lamplight) in golden early-evening light,
  shot as a home video.
- **sp_tape_ruth** (0.7): Ruth, mid shot, seated, turned three-quarters to the camera, talking with her hands, a
  little self-conscious, smiling. Grey jumper, smartwatch on the left wrist. Transparent around her.
- **sp_tape_ruth_close** (0.7, opaque): Ruth close-up, serious and warm, looking just off the lens. Used again
  blurred as a freeze frame.
- **sp_tape_hands** (0.7, opaque): her hands around a chipped mug on the desk; the violet work phone beside it,
  screen dark; the smartwatch.
- **sp_tape_viewfinder** (0, overlay, screen blend): a camcorder viewfinder overlay in white: corner brackets,
  "REC ●" top left (red dot), "14 APR" bottom left (no year), a battery glyph top right. Transparent elsewhere.
- **sp_tape_stop** (0, overlay): "■ STOP" and a timecode "00:01:27" in white camcorder type, centred low.

## Audio notes (for the sound designer, not art)

Shared kit used now: `tension`, `noir_low`; rain, wind, clock_tick, city_night, riser, glass, phone_buzz,
key_click, impact, heartbeat, footsteps, door_creak, whoosh. Wanted later: a case theme `sparrow_theme` (solo
piano, one repeated rising figure of four notes for the four steps up to the singing step, sparse low strings)
in `cases/sparrow/assets/music/`, and a real stair-creak one-shot `stair_sing` in `assets/sfx/`.
