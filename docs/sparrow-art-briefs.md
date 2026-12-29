# SPARROW: art briefs (chapters 1 to 4)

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

**Never show** (spoilers): Daniel holding a second phone in any picture, or Daniel at all in his own photos (no
reflection of him in the box-room window or the music-room window); a phone, or any light, inside the piano stool;
anything in the blue tin before chapter 4's films (`sp_cs_tape_tin`, `sp_cs_rt_tin`); the body (at most a sleeve
cuff and the edge of a hand, chapter 3's crew camera only); the work phone on the hall floor in any still image
before chapter 3 (`sp_ev_bodycam` is the first); the rest of Ruth's broken mug anywhere.

**Ruth's mug** (the same object in four pictures, so draw it identically): her **violet Lamplight mug**, a plain
straight-sided mug glazed Lamplight violet `#7a5cff` outside and white inside, with a small **white painted lamp**
(the app icon's table lamp, about a third of the mug's height) on the side away from the handle, and a **chip** out
of the rim above the handle. It is the evidence in chapter 1 (`mug`): a piece of it lies on the stairs.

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
| sp_ev_archive | evidence card thumbnail | 600 x 600 | 2 |
| sp_ev_item3 | Okafor's property photo: the pattern lock's picture (evidence `item3`) | 1200 x 1500 | 1 (evidence) |
| sp_last_photo | Daniel's last picture of Ruth (evidence `last_photo`; also shows the mug) | 1200 x 1500 | 1 (evidence) |
| sp_scene_stairs | Okafor's scene photo of the stairs (evidence `mug`) | 1200 x 1600 | 1 (evidence) |
| sp_scene_landing, sp_scene_door | Okafor's scene photos (story; the landing plants chapter 3's chip) | 1200 x 1500 | 2 |
| ~~sp_ev_account, sp_ev_page1~~ | retired with the chapter 1 redesign (files may stay; nothing uses them) | | |
| sp_web_lamplight, sp_web_ruth, sp_web_wrensteps | in-game web pages | 1200 x 800 | 2 |
| sp_cs_* (23 layers) | opening film "Thirteen Steps" | 900 x 1600 | 1 |
| sp_tape_* (6 layers) | training film | 900 x 1600 | 1 |
| sp_gull, sp_noor, sp_marek | avatars, call screens (chapter 2) | 512 x 512 | 1 |
| sp_doorcam | Lamplight's door camera, 17 Nov (chapter 2; compare tray of `gull`) | 1200 x 900 | 1 (evidence) |
| sp_ev_letters | the Courier letters page (evidence `gull`) | 1200 x 1700 | 1 (evidence) |
| sp_ev_doorbell | Noor's doorbell still (evidence `doorbell`) | 1200 x 900 | 1 (evidence) |
| sp_ev_lights_03, sp_ev_lights_10 | the hall bulb's history, two nights (evidence `lights`) | 1200 x 1600 | 1 (evidence) |
| sp_ev_bodycam | the ambulance crew's camera, 07:18 (evidence `as_found`) | 1200 x 1600 | 1 (evidence) |
| sp_ev_chip | Ruth's six-year coin, both sides (evidence `backup`) | 1200 x 900 | 1 (evidence) |
| sp_bk_marek, sp_bk_search | screenshots in her backup (`sp_bk_search` is evidence `knew`) | 900 x 1600 | 1 (evidence) |
| sp_bk_room | photo in her backup | 1200 x 900 | 3 |
| sp_ev_music | Daniel's music room (evidence `stool`) | 1200 x 1500 | 1 (evidence) |
| sp_ev_shelf | the hall shelf by the front door (evidence `tin`) | 1200 x 1500 | 1 (evidence) |
| sp_ev_wave | the recorder's Thursday file as a waveform (evidence `recorder`) | 1200 x 1700 | 1 (evidence) |
| sp_cs_vigil_* (4 layers) | film "The vigil" (chapter 3) | 900 x 1600 | 2 |
| sp_cs_tape_* (2 layers) | film "Thursday, 23:33" (chapter 4) | 900 x 1600 | 1 |
| sp_cs_rt_* (3 layers) | film "For whoever listens" (finale) | 900 x 1600 | 1 |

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
camera, headset round her neck, both hands round her violet Lamplight mug (painted lamp and rim chip visible). Shoulder-length dark-blonde hair, freckles, a
grey jumper, a slim smartwatch on her left wrist. A violet-cased phone on the desk. Warm, alive: the player should
like her at once.

### sp_ruth_id
Lamplight volunteer ID card on a lanyard, lying on a desk: the lamp logo, "Lamplight · Volunteer", photo of Ruth
(the same face), "**Ruth**", "Tuesdays & Thursdays · nights". No surname, no number.

### sp_workphone_bag
A clear evidence bag on a desk holding a phone in a violet case. Printed label: "Lamplight property · returned
Fri 11 Dec · Sgt F. Okafor". No sticky note, no handwriting, no numbers but the label (Dec 29: the
old "PIN (from Daniel): 0203" note is withdrawn: 0203 is now the answer to chapter 3's backup lock).

---

## Chapter 1 visual evidence

Four pictures carry chapter 1's evidence. They are puzzles: the details below are the puzzle, so draw them exactly
where and how they are given, then make the rest honest and ordinary so nothing else draws the eye. Coordinates are
in the picture's own units (its viewBox, top-left 0,0). The placeholder SVG under each key already has the
puzzle-critical geometry at these coordinates: trace over it. `tools/puzzle-checks/sparrow.ts` proves the puzzles
from these numbers; if you must move a detail, tell the writer so the regions in `case.json` and the proof move too.
Every picture reads on a 390 px wide phone with up to 5x zoom: small is fine, mushy is not.

### sp_ev_item3 (evidence `item3`: the pattern lock's picture)
1200 x 1500, portrait. Okafor's property photo, taken at the police station before he returned the work phone:
straight down from above at a slight angle, a desk lamp off frame top-left raking across the desk.
- **The desk**: a grey rubber desk mat, a pen at the right edge, nothing personal.
- **The phone**: Ruth's work phone in its violet case, face up, screen **off** (black glass), lying **upside down
  relative to the camera**: phone outline x 330-870, y 230-1330, rounded corners. The **earpiece slot** (a short
  dark slit, x 540-660, y 1262-1274) and the **front camera dot** (cx 694, cy 1268) are at the **bottom** of the
  photo. These two are how the player knows the phone is upside down: make them clear at 2x zoom, never hide them.
  No other "this way up" cues on the phone (no visible logo, no notch shadow pointing the other way, side buttons on
  both edges or none).
- **The grease** (the puzzle): the lamp's raking light shows, on the black glass, finger grease as a soft pale
  sheen (white at 25-30% opacity, 30-35 px wide, round ends and joints) along **four straight strokes** joining these
  points, in this order: (750,520) to (600,520) to (600,670) to (450,670) to (450,820). These are 5 of the 9
  invisible dot positions (columns 450 / 600 / 750, rows 520 / 670 / 820): the strokes start and end on them
  exactly. A slightly denser oval of grease at (750,520), where the finger rests before drawing.
- **Two decoy marks** (not strokes): a long **curved sleeve-wipe**, one smooth arc from (420,1000) through about
  (600,1080) to (800,990), wider (60 px) and fainter (13%); and a **thumb oval** around (705,1175), about 80 x 105.
  Neither may be straight or end on a dot position.
- **The property tag** beside the phone, upright to the camera (so the photo looks the right way up while the
  phone does not), x 900-1150, y 300-560, tilted 4 degrees, typed: "RIVER DIVISION" / "PROPERTY · Item 3" /
  "Lamplight work" / "phone (violet case)" / "Returned to:" / "A. Mbeki · 11 Dec" / "F.O.".
- Must **not**: show the screen lit, any dots of the lock grid, any notification, or any other smudge that runs
  straight between two dot positions.

### sp_last_photo (evidence `last_photo`: Daniel's last picture of Ruth)
1200 x 1500, portrait. A phone photo Daniel took from the box-room doorway on Thursday at about 23:20 (he will
say half ten). Slightly soft, warm tungsten, high ISO noise, a little tilted: a husband's quick snap.
- **Framing**: dark door jambs at the left (x 0-120) and right (x 1080-1200) edges. The box room: a small desk under
  a **black window** (x 260-940, y 140-660) streaked with rain; the window reflects only the desk lamp's glow and
  the soft dark shape of Ruth. **No reflection of Daniel or of any phone but hers.**
- **Ruth** from behind and a little to her left, seated, grey jumper, shoulder-length dark-blonde hair, headset
  round her neck, the smartwatch on her left wrist. She does not look round.
- **The desk lamp** at the right (shade about x 860-940, y 560-640), on, warm.
- **Her mug** on the desk at the left, x 300-400, y 830-940: the violet Lamplight mug (see "Ruth's mug" above), the
  white painted lamp facing the camera, the rim chip visible. This is the plant for evidence `mug`: clear, ordinary,
  not lit or framed as special.
- **Her work phone** (the puzzle) in her left hand, raised at chest height so we see its screen over her left
  shoulder: phone x 565-765, y 760-1110, tilted about -8 degrees. The Lamplight conversation with Sparrow, dark mode,
  the same UI as sp_last_message, top to bottom:
  1. Grey caller bubble, one line, readable at 2x: "**long day. are you there**", and under it, small grey:
     "**22:51**".
  2. Violet voice bubble (Ruth's reply): play glyph, a short waveform, "**0:04**". No time readable under it.
  3. Grey caller bubble, two lines: "do you ever think about" / "leaving". **Her thumb**, on the lower part of the
     screen, covers the words "**ever think about**" and the time under this bubble: only "**do you**" (start of
     line 1) and "**leaving**" (line 2) stay readable.
  Nothing under bubble 3 (her 23:21 reply has not been sent yet). No status bar time (her hair covers the top of
  the screen). No other readable time anywhere in the photo: no wall clock, no laptop.

### sp_scene_stairs (evidence `mug`: what she carried down)
1200 x 1600, portrait. Okafor's scene photo, Friday 07:43, from the hall floor looking up the stairs, hard on-camera
flash: near treads bright, the flight falling into dark, the landing (x 420-780, y 150-350) black.
- **The stairs**: 13 treads; the bottom five fill the lower half (tread 1 front edge at y about 1450, tread 2 at
  1270, tread 3 at 1100, tread 4 at 950, tread 5 at 820), worn runner held by brass stair rods. **Tread 4**: the
  runner worn pale at its **left** edge (x 200-410, y 915-975), where the household steps to keep it quiet.
- **Police marker 1** (yellow numbered tent, x 375-450, y 175-270 above tread 2's front, i.e. y 1175-1270) beside the
  **wine glass**: stem and foot intact on tread 2 (x 470-620, y 1165-1300), its bowl in clear pieces on treads 2-3;
  one large **curved clear shard** on tread 3 around (690,1075).
- **Police marker 2** (x 245-320, y 1000-1085) beside **dark red wine drops** on tread 3 (x 290-450, y 1095-1173).
- **A brass stair rod** catching the flash at the right of tread 3 (x 820-1080, y 1125-1145); **a dark knot** in a
  hall floorboard at the bottom (cx 300, cy 1540).
- **The detail** (the answer): one small **opaque violet china shard**, about 60 x 35, half tucked under the front
  lip (nosing) of tread 2 at about (762,1303), inside a circle of radius 48 around (760,1300). Violet glaze on its
  outer face, a thin edge of **white** where it broke, and part of a **white painted curve** (the edge of the mug's
  painted lamp shade). **No marker** by it: the police missed it. It must read as china, not glass: matte-glossy,
  opaque, coloured, thicker than the glass shards. It is the only violet thing and the only china in the picture.
- Must **not**: show the body or any part of her, the work phone, any other china, any other violet object, a
  button, a tablet, or the rest of the mug.

### sp_scene_landing (story; plants chapter 3)
1200 x 1500. Okafor's photo of the landing from the top step, Friday 07:45, flash. Left: the bedroom door ajar,
dark. Right: the box-room door shut. Between them a small landing table (x 440-740, top at y 900): a small lamp,
off; a pharmacy box and a blister strip of her sleeping tablets ("Somnil 7.5" readable); and her **six-year
sobriety chip**, a bronze coin with "VI" on its face (cx 660, cy 885), lying face up. (Chapter 3 needs the chip's
back, "2·III", in a later close-up; it is not readable here.) **No phone on the table.**

### sp_scene_door (story)
1200 x 1500. Okafor's photo of the front door from inside the hall, morning light through the frosted glass panel:
the door chain is **on**, hooked across, clearly visible (x 680-830, y 700-760). No people.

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

**Final (Dec 29, 2026, the owner approved the cinematic style):** every shot is painted WebP from
`tools/art/scenes/sparrow-opening.js` (`node tools/art/paint.mjs tools/art/scenes/sparrow-opening.js cases/sparrow/assets/art`):
`sp_cs_st_*` (street), `sp_cs_dr_*` (door), `sp_cs_bx_*` (Ruth's box room: room, lamp light, doorframe),
`sp_cs_hl_*` (hall), `sp_cs_ph_*` (phone), `sp_cs_opened_*` (screen, stamp, hand shadow), `sp_cs_landing*`
(dark pass, the pendant's light, the figure crossing the slit, newel), `sp_cs_office_*` (window, desk, call screen).
The older SVGs (`sp_cs_street_* / door* / hall_* / phone_*`) are retired and deleted. The shot notes below are the
original briefs; where they differ, the scene script and `cutscenes/opening.json` win. Shot order now: street, door,
room (new: the empty box room, who Ruth is, what Lamplight is), hall, phone, opened, landing, title, office.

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

**Dec 29, 2026:** `sp_tape_office`, `sp_tape_ruth`, `sp_tape_ruth_close` and `sp_tape_hands` are now WebP baked from
their SVG sources (kept in `tools/art/src/sparrow/`) with a 3 px camcorder softness and a little bloom: the live SVGs
were too heavy to redraw every frame on a phone. Replace a source, then bake it again at 1152 x 2048. The viewfinder's
date sits under REC at the top, clear of the subtitles.

Last spring, filmed on an old camcorder at the Lamplight office in early evening. Warm, slightly overexposed,
soft. This is the one place we see Ruth move: she must feel real and kind.

- **sp_tape_office** (0.3, opaque): the Lamplight night room (as sp_web_lamplight) in golden early-evening light,
  shot as a home video.
- **sp_tape_ruth** (0.7): Ruth, mid shot, seated, turned three-quarters to the camera, talking with her hands, a
  little self-conscious, smiling. Grey jumper, smartwatch on the left wrist. Transparent around her.
- **sp_tape_ruth_close** (0.7, opaque): Ruth close-up, serious and warm, looking just off the lens. Used again
  blurred as a freeze frame.
- **sp_tape_hands** (0.7, opaque): her hands around her violet Lamplight mug on the desk, the white painted lamp
  turned to the camera, the chip on the rim; the violet work phone beside it,
  screen dark; the smartwatch.
- **sp_tape_viewfinder** (0, overlay, screen blend): a camcorder viewfinder overlay in white: corner brackets,
  "REC ●" top left (red dot), "14 APR" bottom left (no year), a battery glyph top right. Transparent elsewhere.
- **sp_tape_stop** (0, overlay): "■ STOP" and a timecode "00:01:27" in white camcorder type, centred low.

## Audio notes (for the sound designer, not art)

Shared kit used now: `tension`, `noir_low`; rain, wind, clock_tick, city_night, riser, glass, phone_buzz,
key_click, impact, heartbeat, footsteps, door_creak, whoosh. Wanted later: a case theme `sparrow_theme` (solo
piano, one repeated rising figure of four notes for the four steps up to the singing step, sparse low strings)
in `cases/sparrow/assets/music/`, and a real stair-creak one-shot `stair_sing` in `assets/sfx/`.

---

# Chapters 2 to 4 (Dec 29, 2026)

Same rules as chapter 1's visual evidence: coordinates are in each picture's own units (its viewBox, top-left 0,0);
every key exists now as a labelled placeholder SVG with the puzzle-critical geometry at these coordinates (trace
over it, then delete the small helper captions the placeholders print, such as "brass gull badge"); the proof
`tools/puzzle-checks/sparrow.ts` reads those numbers, so if a detail must move, tell the writer. Photos look like real
phone or camera photos; screens are clean, minimal, our own iPhone-like UI (no Apple icons or assets). No country
markers anywhere.

**People, kept consistent with chapter 1.** Ruth: 44, shoulder-length dark-blonde hair, freckles, grey jumper or
cardigan, slim smartwatch on her left wrist. Daniel: 47, neat short beard going grey, navy cardigan over a collared
shirt; never shown with a second phone. Agnes: 63, close-cropped grey hair, deep brown skin, reading glasses on a
beaded cord. Okafor: 54, shaved head, greying stubble, dark suit. Ruth's work phone: always the violet `#7a5cff`
case. Ruth's mug: as in chapter 1. The house: 14 Wren Steps, 13 treads, the fourth worn pale at its left edge.

## Chapter 2 · The Regulars

### sp_gull (avatar)
Teodor Vass, 74, retired harbour pilot. Weathered pale skin, white stubble, the tweed flat cap with the small brass
gull badge he wears in every picture, a grey scarf with two cream stripes. Courtly, a little vain, very lonely.
Photographed in his doorway by daylight. 512 x 512.

### sp_noor (avatar)
Noor Haddad, 34, the neighbour at 16. Dark curly hair tied up, olive skin, an oversized hoodie, anxious half-smile.
Kitchen light. 512 x 512.

### sp_marek (avatar)
Marek Lind, 46, ferry engineer. Broad, ruddy, cropped fair hair, a work jacket with a reflective strip, a hard
face that has cried recently. Ferry deck at night. 512 x 512.

### sp_doorcam (evidence `gull`: what Lamplight's door camera saw)
1200 x 900. A cheap door camera above Lamplight's office door, looking almost straight down at a man waiting on
the step at night; wide-angle, slightly fish-eyed, grey and green. **No face**: only the top of him.
- **Cap** (ellipse around 600,380, about 260 x 190): a tweed flat cap from above, and on its front a small round
  **brass badge shaped like a gull in flight** (cx 600, cy 330, r 20). Clear at 2x.
- **Scarf** across the shoulders (x 400-800, y 440-520): grey wool with **exactly two cream stripes** (y 462-472
  and 490-500).
- **Walking stick** from his hand (830,560) down to (960,860), with a **brass gull-head handle** (head cx 830,
  cy 548, r 26, beak pointing right).
- Stamp top left: "LAMPLIGHT · DOOR CAM" / "TUE 17 NOV · 21:58:12".
- Must **not** show a face, any other badge, or a second stick.

### sp_ev_letters (evidence `gull`: the River Courier letters page)
1200 x 1700. A clean newspaper web page, white with a navy masthead "The River Courier" and "Letters" (y 0-120).
Four letters stacked, each a white card x 30-1170, 370 high, starting at y 140, 530, 920, 1310. Each card: the
writer's **portrait photo** in a circle (cx 170, cy card top + 170, r 120: head, shoulders, hands on a stick if they
use one), the headline (Georgia-like serif, bold, x 330, card top + 70), three lines of letter, the signature.
Exact words (the words are the trap; the portraits are the answer):
1. **"Bring back the night ferry"** / "My father piloted the night boat for thirty years." / "'Dead slow, and mind
   the wake,' he'd say." / "Give us back the eleven o'clock crossing." / "M. Kerr, Ferry Steps". Portrait: a man in a
   flat cap with a **brass anchor** badge, a **plain grey** scarf, **no stick**.
2. **"Lamplight saved my winter"** / "When my wife died, I couldn't sleep." / "The volunteers at Lamplight talked me
   through it." / "Thank you, whoever you are." / "J. Lund, Harbour Row". Portrait: a man in a flat cap with **no
   badge**, a **two-stripe** scarf, a **plain wooden crook** stick.
3. **"Mind the steps"** / "The steps on Wren hill are ice every night." / "Someone will fall. Grit them, please." /
   "An old pilot's advice: take them slowly." / "T. Vass, Ferry Steps". Portrait: Teodor as in sp_gull: flat cap with
   the **brass gull badge**, the **two-stripe** scarf, the **brass gull-head stick**.
4. **"Gulls on the bins"** / "The gulls on North Bank have learned to open bins." / "Could the council please fix
   the lids?" / "They are cleverer than us." / "R. Ruiz, North Bank". Portrait: a younger man, bare head, no scarf,
   no stick.
Only Vass has all three of the camera's things; each other writer has at most one. Badges, scarves and handles
must read at 3x zoom in the portraits. Must **not**: give any writer a second gull, or print "Gull" as a signature.

### sp_ev_doorbell (evidence `doorbell`: Marek leaving, and the church clock)
1200 x 900. Noor's doorbell camera at night, wide and a little fish-eyed: the stone steps of Wren Steps falling away
bottom left, a streetlamp (cx 120, cy 300), **Marek** from behind walking down the steps (dark jacket, around
420,500), and across the street, high on the right, the **church tower** (x 820-980, y 80-580) with a lit **clock
face** (cx 900, cy 220, r 70, twelve tick marks, no numerals needed) whose hands read **10:24**: hour hand at
312 degrees (just past the 10), minute hand at 144 degrees (24 minutes). Make the hands unmistakable at 3x zoom.
- Camera stamp, white monospace on a dark band top left: "FRONT DOOR · 16 WREN STEPS" / "**THU 10 DEC 21:24:37**".
- Must **not** show any other clock, a lit phone, a car number plate, or a face.

### sp_ev_lights_03 and sp_ev_lights_10 (evidence `lights`: two nights of the hall bulb)
1200 x 1600 each, the same screen of a clean smart-bulb app ("Hall bulb", subtitle "History · Thu 3 Dec, night" and
"History · Thu 10 Dec, night"), white, rounded card (x 60-1140, y 440-900). A **night timeline from 21:00 to 01:00**:
x = 100 + 250 per hour (21:00 at 100, 22:00 350, 23:00 600, 00:00 850, 01:00 1100), labels at y 710. Two rows of
amber "on" bars on grey tracks: **Hall** (y 600-660) and **Porch** (y 800-860). **Identical in every pixel except**:
- 3 Dec: hall on **21:00-22:35** (x 100-495.8) and **00:04-00:09** (x 866.7-887.5, her trip down after her shift).
- 10 Dec: hall on **21:00-22:35** and **23:31-23:50** (x 729.2-808.3); **no** bar at 00:04.
- Both: porch on 21:00-23:00 (x 100-600); "Warm white · 80%" at y 1010; a bulb picture around (600,1200).
- The status-bar time (21:40) and everything else the same on both. Only the subtitle's date differs (expected).

## Chapter 3 · Her Other Phone

### sp_ev_bodycam (evidence `as_found`: the crew's camera at 07:18)
1200 x 1600. A paramedic's body-camera frame from the **top of the stairs looking down**: wide, slightly
fish-eyed, cold flat morning light, compression grain. Stamp top left on a dark band: "CREW CAM 2 · FRI 11 DEC ·
07:18:44".
- The flight falls away from the camera: 13 treads, the near ones wide at the bottom of frame, the hall floor at the
  foot (x 300-900, y 250-480). Front door top right (x 800-1000, y 60-480), its chain off and hanging.
- At the foot: the cuff of a grey cardigan and the edge of a hand (x 480-600, y 380-430). **Nothing more of her.**
- Beside the cuff, **Ruth's work phone in its violet case** (x 625-687, y 390-428), face up, its screen faintly lit.
  It is the only violet thing in the frame.
- Pieces of the wine glass on the lowest treads (x 430-560, y 490-520).
- Near the camera, the **landing table** (x 80-460, y 1150-1450): the lamp, off (x 130-230, y 960-1140); the pharmacy
  box and blister of tablets (x 120-220, y 1170-1220); the bronze **six-year coin** (cx 415, cy 1192, r 22); and a
  phone **face down in a plain black case** (x 250-360, y 1235-1293): Daniel's own, put down while he made the call.
- Must **not** show a face, the body beyond cuff and fingers, any other violet object, or a lit screen on the black
  phone.

### sp_ev_chip (evidence `backup`: her coin, both sides)
1200 x 900. Okafor's evidence photo on a grey mat, flat light: the same bronze coin photographed twice, side by side.
- Front (cx 330, cy 450, r 220): a large **"VI"** in the centre, "**SIX YEARS**" above it.
- Back (cx 870, cy 450, r 220): "**HARBOUR GROUP**" and "**STILL HERE**" round the top, a large engraved "**2 · III**"
  in the centre (day 2, month III), and a small "**Nº 0412**" below (a serial number: the rusher's four digits).
- A white evidence label below, centred (x 420-780, y 760-850): "Item 7 · landing table".
- Must **not** show a year, the word March, or any other number.

### sp_bk_search (evidence `knew`: Ruth's screenshot, also on her backup page)
900 x 1600. A screenshot of a clean messages app's **search**, dark mode. Status bar top left "**22:41**", battery
right. Search field (x 40-860, y 220-290) holding "**definately**". "Messages · 3 results". Three result cards, each
"Daniel", the message and its date on the right:
1. "Choir's late again. I'll definately be home by ten." · **1 Sep**
2. "definately not the blue one x" · **21 Jul**
3. "You'll definately love it." · **14 Feb**
A backup viewer's strip along the bottom (y 1480-1600): "**Screenshot · Thursday at 22.41**". No other date or time.

### sp_bk_marek (story: her deleted texts with Marek)
900 x 1600. A screenshot of a messages thread "Marek", dark mode, status bar "21:12". Small grey "Mon 7 Dec · 21:10".
Bubbles, Ruth blue on the right, Marek grey on the left: Ruth "Can you keep a bag for me? From Saturday." / Marek
"of course. whatever you need" / Ruth "Don't come to the house." / Marek "ill come thursday. bring your letters
back" / Ruth "Not past ten. Please." Below, in violet: "Deleted 7 Dec · restored from backup".

### sp_bk_room (story)
1200 x 900. A phone photo of a small, clean spare room in someone else's flat: a made single bed, a window with
winter light, a packed holdall on the floor. Taken Sun 6 Dec. No people.

### sp_ev_music (evidence `stool`: Daniel's music room)
1200 x 1500. Daniel's own phone photo, Monday night, one warm lamp, sentimental framing: his music room.
- **Upright digital piano** (x 250-950, y 520-1040, keys at y 740-780) with sheet music (x 300-460, y 580-720) and a
  **tablet in a black case** on the music stand (x 480-720, y 560-725), its music app lit; the tablet's short black
  cable runs to the piano's own side port (600,725 to 930,760), **not** to the wall.
- On the piano top: a framed wedding photo of Ruth (x 320-440, y 400-510) and a wooden clockwork metronome (x 810-880,
  y 420-520).
- **Floor lamp** at the left (x 40-220, y 300-1250), on.
- **Piano stool** (x 450-800, y 1050-1250), the kind with a hinged lid for music: **lid shut**.
- Ruth's armchair at the right (x 960-1180, y 850-1300) with her grey cardigan over its arm. Window, night (x 940-1180,
  y 80-580): **no reflection of Daniel or of any phone**.
- At the skirting, bottom left, a **double socket with a three-way adapter** (x 100-260, y 1270-1340): **three
  plugs**. Plug 1: the lamp's cable up to its base (150,1290 to 130,1240). Plug 2: the piano's thick black power
  cable (185,1290 to 260,1030). Plug 3, **white**: a thin cable that runs down to the skirting and along it (220,1322 /
  220,1362 / 760,1362) and **up into the gap under the stool's lid at the back hinge (760,1250)**. That cable is the
  whole puzzle: clear, ordinary, unlit.
- Must **not** show a phone, a glow or a gap with anything visible inside the stool.

## Chapter 4 · Ruth's Pointers

### sp_ev_shelf (evidence `tin`: the shelf by the front door)
1200 x 1500. Okafor's photo, Tuesday, flat daylight, facing the hall wall: the **front door** at the left edge (x
0-160, chain on its hook), a plain wooden **shelf** (y 880-910, x 170-1130), and the **newel post** of the stairs at
the right edge (x 1140-1200). On the shelf, left to right, nearest the door first:
1. **old_tin** (x 180-320, top y 740): an **old, dented, blue** tin, its lid **rusted** shut. Nearest the door.
2. **key_bowl** (x 340-470, top 800): a ceramic bowl of house keys.
3. **coin_jar** (x 490-590, top 720): a glass jar of coins.
4. **basket** (x 610-760, top 760): a wicker basket of gloves.
5. **shoebox** (x 780-900, top 770): a cardboard shoebox.
6. **plant** (x 910-990, top 700): a small plant in a pot.
7. **new_tin** (x 1000-1120, top 740): a **bright new blue biscuit tin**, shiny, lid sitting loose. By the stairs.
Only these two are blue; only the first is old, shut and by the door. Must **not** show the recorder or a red light.

### sp_ev_wave (evidence `recorder`: Thursday's file)
1200 x 1700. A clean audio app on Okafor's laptop: "REC_1210.wav" / "Thu 10 Dec · 23:28 to 23:52 · hall". The file
in **six rows of four minutes** (row r starts 23:28 + 4r; label at x 20), waveform from x 140 to 1140 (1000 px per
240 s, 4.17 px a second), row centre y = 330 + 220r, a soft blue noise floor of rain on every row. Events (exact
times; amplitude is a share of the row's 90 px half-height):
- **23:31:00** a single short click (row 0, x 890): the hall switch. 45%.
- **23:32:02-23:33:50** speech (row 1, x 148-598): blobs of **two alternating voices** (two colours or two textures:
  one higher and quicker, one lower), 30-50%.
- **23:34:00-23:34:08** the **fall** (row 1, x 640-673): a tumble of about nine **uneven** loud knocks, 55-85%.
- 23:36: **nothing** but rain (row 2 starts here: x 140).
- 23:37:30-23:39:00 faint small sounds (row 2, x 515-890), 15%: a drawer, a bottle.
- **23:41:10** one **sharp spike alone**, the tallest on the file, 100% (row 3, x 432): the glass.
- 23:47:30-23:47:38 two short blocks of buzzing (row 4, x 1015-1048), 30%: a phone vibrating on the floor.
- **23:50:08** a click (row 5, x 673): the switch, off.
- **23:50:20-23:50:40** the **climb** (row 5, x 723-807): **thirteen even, soft** steps, 25%, the **fourth louder**
  (50%): the step that sings.
The fall and the climb must both read as runs of knocks at 5x zoom; only the climb is even and countable.

### sp_ev_page1 (case file thumbnail)
Reused from chapter 1 (an open case-file notebook page, two lines with blank underlines, a pencil).

## Films (painted, Dec 29, 2026)

All painted from `tools/art/scenes/sparrow-films.js` (`node tools/art/paint.mjs tools/art/scenes/sparrow-films.js
cases/sparrow/assets/art`): vigil `sp_cs_vigil_room / daniel / candles / ui`; "Thursday, 23:33" `sp_cs_tape_tin`,
`sp_cs_tape_light` (the recorder's red light), `sp_cs_tape_wave`, reusing the opening's landing and hall; finale
`sp_cs_rt_tin` (night), `sp_cs_rt_hand` (her hand, its own layer so it withdraws), `sp_cs_rt_line`, `sp_cs_rt_glow`,
reusing the hall (graded to first light) and the office. `sp_cs_rt_hall` is retired. The briefs below are the originals.

Layers 900 x 1600, transparent unless marked opaque.

### "The vigil" (cutscenes/vigil.json, chapter 3; ~22 s, 4 shots)
A mourner's phone video at Lamplight's office, Monday night. Daniel's eulogy: "Ruth heard everyone. Strangers, at
midnight, for three years." / "Every March she baked for the whole line. Her day, she called it." / "She heard
everyone. She even heard me." The film's job: Daniel moving and likeable; the March line is the fair clue for the
backup lock; the last line chills on rewatch.
- **sp_cs_vigil_room** (opaque, 0.3): the night room of `sp_web_lamplight`, full: candles on every desk, mourners'
  dark heads and shoulders filling the lower third, a photo of Ruth (the `sp_web_ruth` face) on an easel, out of focus.
- **sp_cs_vigil_daniel** (0.6): Daniel standing at the front by the easel, back-lit by candles, face half in shadow,
  hands empty and clasped.
- **sp_cs_vigil_candles** (1.3, screen blend): out-of-focus candle flames close to the lens along the bottom.
- **sp_cs_vigil_ui** (0, on top): a phone camera's recording UI, clean and our own: a red dot and "00:41" top left,
  thin frame corners.

### "Thursday, 23:33" (cutscenes/the_tape.json, chapter 4; ~20 s, 4 shots)
The recording from the tin, over the hall. Ruth: "I know it's you, Daniel." / "It's all on the server. Every word."
Daniel: "Give me the phone." Ruth: "No. Let go of my arm." Then the fall (sound only), black, a clock, "23:34".
- **sp_cs_tape_wave** (opaque): a single glowing blue waveform line across black, a little louder in the middle,
  "23:33" in small type under it.
- The hall shot reuses chapter 1's painted `sp_cs_hl_stairs` and `sp_cs_hl_light` (no new art; no figures in it).
- **sp_cs_tape_tin** (opaque): inside the open old blue tin by daylight: buttons, a key, and a small black voice
  recorder with a tiny red light.

### "For whoever listens" (cutscenes/ruths_tape.json, finale; ~40 s, 5 shots)
The first file on the recorder, 26 Nov 22:50, Ruth whispering in the dark hall to whoever finds it. Warm, not sad.
- **sp_cs_rt_tin** (opaque): the tin open on the hall shelf at night, the recorder being set inside by a woman's
  hand in a grey cuff (Ruth's: freckles, the watch strap at the wrist edge). The only time we see her hand.
- **sp_cs_rt_hall** (opaque): the stairs of 14 Wren Steps at dawn, empty, grey-blue light from the fanlight, the
  fourth tread pale. Peaceful.
- The office shot reuses chapter 1's `sp_cs_office_window`, `sp_cs_office_desk`, `sp_cs_office_screen`.
- **sp_cs_rt_line** (opaque): a phone in a violet case on a Lamplight desk, its screen the Lamplight app's home:
  the lamp glyph and "Someone's still up."
