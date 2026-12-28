# SPARROW: case bible

Status: bible complete for all four chapters; **chapter 1 built** in `cases/sparrow/`, rebuilt on Dec 28 with
visual evidence (docs/visual-evidence-v4.md: every puzzle visual, in the phone and on a board, never clueless, leads,
every solve opens the next door, one burning question per chapter). Proof: `npx tsx tools/puzzle-checks/sparrow.ts`. Written with
`skills/case-writer/`. Source of truth for `story.ink`, `case.json`, cutscenes and `docs/sparrow-art-briefs.md`.
Pitch origin: `docs/rethink-2026-12-28.md` section 3A (the owner picked it).

---

## 1. Premise

**Logline.** A volunteer on a night listening line is found dead at the foot of her stairs, and her work phone
holds six weeks of messages from an anonymous man who promised to hurt "the woman who never hears me". The
police call it a fall. You have the phone.

**Hook (minute one).** Sparrow's last message, "are you still there ruth", arrived at 23:47. The line's log says
it was **Opened 23:48**. Ruth's watch stopped at 23:36. Someone in that chained house read it after she died.

**Official story.** Sudden death, not suspicious: a fall on a steep staircase, "likely after alcohol with her
sleeping medication". A broken wine glass on the stairs. Toxicology requested, routine (six to eight weeks).

**Who hires the detective.** Agnes Mbeki, who founded and runs Lamplight. She reported Sparrow to the police in
week three; they said he was talking about his own wife. She broke protocol letting Ruth take the line's phone
home, and she can't forgive herself. Lamplight's trustees pay the fee. The detective has no tie to anyone:
not personal.

**Setting.** An unnamed river city in winter. Wren Steps: a steep street of narrow terraced houses on the north
bank. No country, no currency, no national institutions named. Names from many origins.

**Tone.** Quiet dread, grief, a marriage that looked gentle from outside. Lamplight is a loneliness line, **not
a crisis line**: no self-harm content anywhere. Coercive control is shown by its traces (a read phone, a
managed life), never with relish. The death is a fall in a struggle; we never show the body.

## 2. The phone(s) the player investigates

- **The player's phone** (the shell): the detective's own phone. Apps: Messages, Phone, Browser, Notes (case
  file, clues, word list), Evidence, Photos, Cutscenes, Settings. Dock: Messages, Phone, Browser, Notes.
  Threads: one per person (Agnes, Daniel, Okafor, later Gull, Marek, Noor) and "Unknown number" from the end of
  chapter 1. Lock screen and clock start Saturday 21:40.
- **Ruth's Lamplight work phone** (the home screen's **Lamplight** app: the engine's `archive` app renamed with
  `phone.names`). The app locks itself after 24 hours unused, with the volunteer's own pattern (on Thursday night it
  was open: Ruth was using it); chapter 1's first evidence is that lock. Behind it, the volunteer log Lamplight's server kept: every caller
  message (with the time Ruth opened it) and every voice reply Ruth sent, six weeks, 29 Oct to 10 Dec. It is a
  `search` archive in chapter 1 and is searched again with new keys in chapter 4.
- **Ruth's personal phone cloud backup** (chapter 3, `visual-unlock` over a Backup app): her texts with Daniel (some deleted), with Marek,
  her notes, her photos (an anniversary Live Photo).
- **Police photos** (Okafor's, forwarded by Agnes in chapter 1: the property photo of the work phone, the front
  door, the landing, the stairs; the paramedics' body-camera still in chapter 3; the hall shelf in chapter 4), **the
  house's smart-bulb app screenshots** (chapter 2), **Noor's doorbell clips** (chapter 2), **the in-game web** (Lamplight's site, the local
  paper, later the school, the ferry company, the weather service).

Lamplight, as the world knows it (`lamplight.example`): a voice-first night line for lonely people. Callers
are anonymous handles who type or talk; volunteers answer by voice note; callers may ask for a volunteer by first
name. Conversations are kept 90 days for safeguarding and callers can't delete them. **Callers never see when a
message has been opened ("no one should feel kept waiting"); the volunteer log records it.** Work phones are
line-owned, in violet cases; the app's light is violet.

## 3. Cast

| key | name | age | role | wants | secret | texting voice | Kokoro voice |
|---|---|---|---|---|---|---|---|
| Ruth | Ruth Achterberg | 44 | victim; hospital ward clerk; Lamplight volunteer, Tue/Thu nights, 3 years | to leave safely, with proof | knew Sparrow was Daniel from 5 Nov; planned to leave Sat 12 Dec; hid a recorder in the blue tin | speaks, never types on the line: warm, unhurried, "I'm not going anywhere" | `af_heart` |
| Daniel | Daniel Achterberg | 47 | husband; music teacher and school choir director | to keep Ruth, then to keep it a fall | **is Sparrow**; pushed her | full sentences, careful punctuation, gentle; always writes "definately" | `bm_fable` x0.96 |
| Sparrow | (Daniel) | - | anonymous caller | to hear what she gives strangers; to frighten her | - | all lower case, no full stops, short; "definately" slips twice | never voiced |
| Agnes | Agnes Mbeki | 63 | Lamplight founder and coordinator; the client | the truth, forgiveness | let Ruth take the phone home against her own rules | brisk, warm, full stops, no emoji | `older_woman` (bf_emma x0.9) |
| Okafor | Sgt Femi Okafor | 54 | police; handled the sudden death | not to waste a grieving husband's week | privately unsure about the wine glass | one line, no greeting | `man_deep` (am_onyx) |
| Gull | Teodor Vass | 74 | regular Lamplight caller; retired harbour pilot, widower | Ruth's attention | waited outside the office once; knows her street | courtly, nautical, signs "Gull", "dead slow" | `older_man` (bm_george) (ch2) |
| Marek | Marek Lind | 46 | Ruth's ex-partner; lived at 14 Wren Steps with her 12-10 years ago; ferry engineer, night shifts | amends | was at Ruth's door on Thursday; Ruth asked him to keep a bag for Saturday | blunt, no capitals, "x" never | `man_rough` (am_fenrir) (ch2) |
| Noor | Noor Haddad | 34 | neighbour at 16 Wren Steps; doorbell camera | to be left out of it | her camera clock is an hour slow (never changed) | anxious, many questions | `woman_soft` (af_nicole) (ch2) |
| Unknown | "Unknown number" | - | Sparrow writing to the detective (Daniel, on Sparrow's old phone) | to steer | - | Sparrow's style | never voiced |

## 4. The true timeline

Backstory
- 12 years ago: Ruth and Marek buy 14 Wren Steps. 10 years ago they split; Ruth keeps the house; Marek drinks,
  later gets sober-ish. Ruth gets sober six years ago (2 March, she marks it). Meets Daniel nine years ago,
  marries him seven years ago. He moves in. The back door lock is never changed.
- Daniel reads Ruth's personal phone, manages the money, "worries". Ruth starts Lamplight three years ago:
  Tuesday and Thursday nights, 20:00-24:00, from the box room next to their bedroom.

The six weeks (all in the Lamplight log)
- Thu 29 Oct: Daniel, who learned from her phone that callers can ask for a volunteer by name, signs up on an
  old phone of his as "Sparrow" and asks for Ruth. Types only ("i dont use my voice").
- Thu 5 Nov 22:30: Sparrow writes "definately". Ruth knows Daniel's spelling. That night she knows. She says
  nothing, because the line keeps everything and he can't delete it, and because she needs proof to leave.
- Tue 10 Nov 21:05: Ruth: "I think I'd know your voice anywhere, Sparrow. Even when you type."
- Thu 12 Nov 23:10: Sparrow: "some nights i think i could hurt the woman who never hears me." Fri 13 Nov Agnes
  reports it to the police; they say he means his own wife and nothing can be done about an anonymous handle.
  Agnes wants to block him; Ruth refuses ("he's safer talking to me than not") and asks to take the work phone
  home. Agnes says yes (19 Nov onward the phone lives at Wren Steps).
- Thu 19 Nov 22:16 Ruth records a reply in the box room; 22:17 Sparrow: "shes in the next room. talking to
  someone. not me. never me" (Daniel, in the bedroom, hearing her through the wall).
- Thu 26 Nov 22:40-22:45: Ruth's pointer: "Mine's an old blue tin by the door... Buttons. Keys. Old voices."
  She has put a small voice recorder in the blue tin on the hall shelf at the foot of the stairs. It records the
  hall on a loop (nightly files).
- Tue 1 Dec 23:58: Sparrow: "do you count them going up. thirteen. the fourth one sings. funny what we both
  know." He is taunting her; she answers "How do you know that, Sparrow?"
- Thu 3 Dec 22:02: "i definately didnt mean to scare you."
- Thu 3 Dec, off the log, Ruth tells Gull on the line: "If anything happens to me, it won't be an accident.
  Tell Agnes to listen to me." (Gull remembers; ch2.)
- Mon 7 Dec: Ruth asks Marek (by text from her personal phone, then deleted) to keep a bag for her. She has a
  room at a friend's from Saturday 12 Dec.

The night: Thursday 10 December
- 20:00 Ruth logs on in the box room. 21:52 Gull: "Goodnight Ruth. Mind the steps on Wren hill in this rain."
  21:58 Ruth's goodnight to Gull.
- 22:10-22:24 Marek at the front door with a box of her old letters and to collect the bag arrangement; Ruth
  speaks to him on the step for 14 minutes; he leaves on foot. (Noor's doorbell camera shows 21:10-21:24: its
  clock is an hour slow; the church clock in the frame reads ten past ten.)
- 22:30 Daniel locks up and chains the front door, goes up. 22:31 Marek's car through the ferry gate;
  22:55 he clocks on for the night ferry (on the water until 06:00).
- 22:51 Sparrow: "long day. are you there" (Daniel, from the bedroom). 22:52 Ruth replies.
- 23:19 Sparrow: "do you ever think about leaving". 23:20 Daniel, having typed it, crosses the landing and
  photographs Ruth from the box-room doorway as she reads it (her back to him, the work phone in her left hand, her
  violet Lamplight mug on the desk). She doesn't turn round. 23:21 Ruth: "Every day, Sparrow... I'm going to make some
  tea. Stay with me. I'm not going anywhere tonight." Sparrow is silent after that.
- 23:31 Ruth switches on the hall light (smart bulb log) to go down for tea, the work phone in one hand and her
  violet Lamplight mug in the other. Daniel
  comes out of the bedroom. On the landing she says she knows: "I know it's you, Daniel. It's all on the
  server." He grabs for the work phone; she pulls back; she falls the thirteen steps. 23:34. The mug
  breaks at the foot of the stairs.
- 23:36 her watch's heart-rate record ends.
- 23:36-23:50 Daniel in the hall. He gathers the pieces of her mug into the kitchen bin (one small shard stays
  under the lip of the second tread). He fetches a wine glass and the open bottle from the kitchen, wets her
  cardigan, breaks the glass on treads 2-3. Puts her sleeping tablets on the landing table. 23:47 from Sparrow's
  phone he sends "are you still there ruth" (so Sparrow looks like an outsider still waiting). 23:48 he picks up
  her work phone from the hall floor beside her hand to see what the log holds and opens the message: the log
  records **Opened 23:48**. He can't delete anything. He drops the phone where it was. 23:50 hall light off. He
  climbs the stairs (the fourth step sings) and goes to bed.
- The blue-tin recorder, on the hall shelf, records all of it.
- Fri 07:10 Daniel "finds" her; emergency call 07:12; the crew wait while he takes the chain off.

After
- Fri: police attend; sudden death; the work phone (Lamplight property) is returned to Agnes after Okafor
  photographs the last screen. Sparrow's phone is in the piano stool at home.
- Sat 12 Dec (chapter 1): Agnes hires the detective. Daniel, learning a detective has the work phone, starts
  steering; from 23:47 he writes to the detective as "Unknown number" on Sparrow's phone.
- Sun 13 Dec (ch2), Mon 14 Dec (ch3: vigil at Lamplight in the evening, Daniel speaks), Tue 15 Dec (ch4).

## 5. What people say (and the lies)

| who | says | ch | true? | why | disproved by |
|---|---|---|---|---|---|
| Daniel | "I was asleep before eleven. I didn't wake until my alarm at seven." | 1 | **no** | hide that he was up | `last_photo` (ch1): his own photo of her screen, after 23:19 |
| Daniel | "The last picture I took of her. Thursday, half ten, when I said goodnight." | 1 | **no** | to look like a loving husband | `last_photo` (ch1): the 23:19 message on her screen |
| Daniel | "I sat on the landing listening; at twenty past eleven I took that picture and went to bed. I got up for water at quarter to twelve; the phone was buzzing on the landing table; I read it and went back to bed; the landing light was off; I never looked down." | 1 | **no** (the 23:20 picture is true) | a shameful half-truth to explain 23:48 | `lights` (ch2): hall lit 23:31-23:50; `as_found` (ch3): the work phone on the hall floor by her hand; the opening film shows it on the floor (fair play) |
| Daniel | "Marek still has a key to the back door." | 1 | probably true, irrelevant | point at Marek | ch2 timeline: Marek on the ferry by 22:55 |
| Daniel | "Sorry, one second, the kettle." (20 s pause on a call while Sparrow texts the detective) | 2 | **no** | a staged alibi for Sparrow | ch3: the call log time against Unknown number's text, and `live` |
| Daniel | "I made Sparrow to test her. I never touched her." | 3 | half | after the unmasking | ch4 recording |
| Police note | "Fall, likely after alcohol with medication." | 1 | no | a busy Friday | Ruth six years sober (Agnes, Lamplight profile); `mug` (ch1): she went down with tea; ch2 toxicology: no alcohol |
| Gull | "I never followed her home." | 2 | yes (he waited at the office once) | - | line log: on the line with volunteer Pim 23:25-23:58 Thu |
| Marek | "I left before half ten and went to work." | 2 | yes | - | doorbell cam with the clock fixed; ferry roster |
| Noor | "I heard a thump at half eleven, I thought it was the bins." | 2 | yes | - | supports 23:34 |

## 6. Suspects and red herrings

- **Sparrow, the stranger online** (police view). Cleared as "a stranger" in ch1: he knew the singing step.
- **Marek, the ex.** Surface: lived in the house, knows the step, still has a back-door key, drinks, was at her
  door on Thursday night, Daniel points at him. Secret: Ruth asked him to keep a bag for Saturday; he came to
  arrange it. Cleared in ch2 by the timeline (doorbell clock an hour slow; on the ferry 22:55-06:00).
- **Gull, the jealous regular.** Surface: jealous of "your other one, the bird", knows her street, once waited
  outside the office. Secret: lonely, devoted, harmless; Ruth told him to tell Agnes to listen. Cleared in ch2
  by the trace (he is Teodor Vass, on the line with Pim at the time of death).
- **Daniel, the husband.** Surface (ch1): lied about sleeping, read her phone; jealous, ashamed. Cleared of
  being Sparrow in ch2 by the live call (Sparrow texts the detective while Daniel is talking to them). From ch2's
  timeline he looks like a man who found her and froze. Revealed as Sparrow in ch3, as her killer in ch4.

## 7. The twist

**Reveal (ch3).** Sparrow is Daniel, typing from the bedroom next to the box room where Ruth answered him.
**Second turn (ch4).** Ruth knew from 5 November. She kept him talking because the line kept every word he
couldn't delete, and she wove pointers into her replies for whoever read the phone after her. The warm lines
the player read in chapter 1 were Ruth talking to the detective. Every comforting voice note Daniel sent was her
killer steering the detective.

Lines that reread after the twist (all in chapter 1):
1. Sparrow: "my wife talks to everyone but me. strangers get the best of her." (his wife is Ruth)
2. Sparrow: "shes in the next room. talking to someone. not me. never me." (she was, to him)
3. Ruth: "I think I'd know your voice anywhere, Sparrow. Even when you type." (she did)
4. Ruth: "Sometimes what we need is closer than we think." (he was in the next room)
5. Ruth: "Mine's an old blue tin by the door... Buttons. Keys. Old voices." (the recorder)
6. Ruth, last reply: "I'm not going anywhere tonight." (she was going on Saturday)
7. Daniel: "the step that sings" / Sparrow: "the fourth one sings" (same house)
8. Opening film: the phone on the hall floor, a hand's shadow, the light going off, someone climbing.
9. Daniel's "last picture" of her (23:20): he took it a minute after Sparrow asked "do you ever think about
   leaving", to watch her read it.
10. Daniel's confession: "I sat on the landing and listened to her talk to them" (he was listening to her talk to
   him).

Fair clues (each in two places):
- "definately": Sparrow (5 Nov, 3 Dec, in the log from ch1) and Daniel (his text in ch1; his texts in the
  backup, ch3).
- Sparrow knows the house: the singing step (log, ch1) and Daniel's voice note (ch1).
- Sparrow and Daniel never write to Ruth in the same minute; Sparrow is silent while Daniel texts her (backup vs
  log, ch3).
- The kettle pause: Daniel's call in ch2 has a 20-second silence; Sparrow's text to the detective lands inside it
  (call log time + transcript, ch2; proven ch3).
- The work phone was on the hall floor beside her hand (opening film; police photo ch3), not on the landing table.
- Ruth was sober (Agnes ch1; Lamplight profile ch1; toxicology ch2), and went down with tea: her last reply
  (ch1 log), her mug on the desk (ch1 Daniel's photo), its shard on the stairs (ch1 `mug`).
- Anniversary Live Photo (ch3 backup): in the last half-second, Daniel's second phone glows Lamplight violet in his
  jacket pocket.
- Daniel knew her codes: Agnes's sticky note "PIN (from Daniel): 0203" (ch1 album) is her sobriety day, the answer
  to her backup's question (ch3).

## 8. Chapter plan

Running time 95-120 min. Each chapter has **one burning question** (shown on its chapter card and in Notes), three
or four pieces of **visual evidence** (docs/visual-evidence-v4.md), each surfacing where it would live on the phone
with a lead that says where to look, each solve opening the next door within seconds, and a hook at the end.

### Chapter 1 · The Read Receipt (Sat 12 Dec, 21:40-23:47; 20-25 min) - BUILT
**Burning question: who opened Sparrow's last message at 23:48?**
- Opening film `opening` (~60 s): Wren Steps in rain at 23:41; the chained door; the stairs and a broken glass;
  the work phone on the hall floor lighting violet, "are you still there ruth"; "Opened 23:48" under a hand's
  shadow; the hall light goes off and someone climbs; title SPARROW; the detective's phone buzzing, Agnes.
- Agnes (74 words): the courier has brought Ruth's work phone; Sparrow; "the app locks itself after a day, and I
  never knew her pattern"; Okafor's property photo of the phone. Lead `work_phone`.
- **E1 `item3`** (visual-unlock, pattern, over the Lamplight app). Door: the app opens on her log. Agnes: the last
  screen (`sp_last_message`), the police note (watch 23:36), "Who opened it, Detective?", six years sober, "I think he
  knew her house". Daniel's voice notes arrive ("the step that sings", "definately"). Lead `her_house`.
- **S `archive`** (search, supporting step; opens by itself). Door: Agnes, "He's been inside her house"; the training
  film `training_tape`; a surprise call from Daniel, his account ("asleep before eleven"); then his photo, "The last
  picture I took of her. Thursday, half ten". Lead `last_picture`.
- **E2 `last_photo`** (riddle-board, a time). Door: Daniel cracks at once in his thread: he sat on the landing
  listening, took the picture at twenty past eleven, got up again at quarter to twelve, **read it** on the landing
  table and "never looked down" (the burning question answered, by a half-truth); then Marek and the back-door key.
  Agnes: Okafor's scene photos ("he says there's nothing in them"). Lead `the_stairs`.
- **E3 `mug`** (inspect). Door: the detective to Agnes, "She went down with tea. Not wine."; Agnes; a surprise call
  from Okafor (not enough to reopen; bloods rushed; he'll find Marek). 23:47: Unknown number, "are you still there
  detective". Stop card: Chapter 2 · The Regulars, whose question is on the card: who was in her hall after she fell?

### Chapter 2 · The Regulars (Sun 13 Dec; 25-30 min)
**Burning question: who was in Ruth's hall after she fell?**
- Cold open: Unknown number at 08:02: "she talked about you lot. the ones who never look up." Agnes: Gull rang the
  office line in tears; Lamplight's door camera caught a man waiting outside on 17 Nov.
- **E4 `gull`** (inspect, on a Browser page: the River Courier letters page, examine card). Lead: Agnes, "Gull
  signs off 'dead slow'. An old harbour pilot, he says." + the door-camera still (from above: a cap with a small brass
  gull badge, a scarf with the ferry company's two-stripe, a walking stick with a brass gull-head handle; no face).
  The page shows four readers' letters with small portraits. Tap the writer who is Gull. Twist: another writer's
  letter says "dead slow" in its text (a rusher matches words); only T. Vass, Ferry Steps, has the gull-head stick and
  the two-stripe scarf. Door: Teodor's voice note: Ruth, 3 Dec, off script: "If anything happens to me, it won't be an
  accident. Tell Agnes to listen to me." The line log shows him on with Pim 23:25-23:58 Thursday (cleared).
- Surprise call: Daniel. Mid-call: "Sorry, one second, the kettle." 20 s silence; Unknown number texts the
  detective during it: "ask him where marek was on thursday". (Staged: ch3 proves it.)
- Noor's voice note and her doorbell clips; Marek's voice note (angry, then broken: she asked him to keep a bag for
  Saturday).
- **E5 `doorbell`** (riddle-board, a time): Noor's doorbell still of Marek walking away. The overlay says "THU
  21:24"; across the steps, the church clock in the frame says twenty-four minutes past ten. Format `_ _ : _ _`:
  **22:24**. Twists: the overlay (an hour slow; Noor never changed it) and the 12-hour face at night (10:24 is
  rejected: "At night?"). Door: Okafor's voice note: the ferry gate logged Marek's car at 22:31, he clocked on at
  22:55 and was on the water till six. Marek cleared.
- **E6 `lights`** (compare, two screenshots of the same view): the house's smart-bulb app, hall light, Thursday 3 Dec
  and Thursday 10 Dec. Look-alikes the same on both nights (evening on, 07:05 on, landing lamp). Two differences:
  on the 10th the hall is lit **23:31-23:50**, and her usual after-shift bar at **00:04** is missing. Answer: both.
  Door: Okafor calls: toxicology rushed, **no alcohol**, fingertip bruises on her left wrist. "Somebody held her arm."
  Also breaks Daniel's "the landing light was off". Unknown number: "she wasnt who you think."

### Chapter 3 · Her Other Phone (Mon 14 Dec; 25-30 min)
**Burning question: who is Sparrow?**
- Cold open film `vigil` (~35 s): Lamplight's office, candles; a mourner's phone video of Daniel's eulogy: "She
  heard everyone. She even heard me."
- Okafor gets Ruth's cloud backup; it sits behind her own security question: "The day I came back (DDMM)".
- **E7 `backup`** (visual-unlock, pin, over the Backup app). Picture: Okafor's close-up of the six-year chip from the
  landing table (planted in ch1's `sp_scene_landing`), its back stamped "2·III". Answer **0203** (2 March). Twist:
  the Roman month; MMDD (0302) is rejected by the hint. Second plant: Agnes's sticky note in ch1, "PIN (from
  Daniel): 0203": the code Daniel gave for her work phone is her sobriety day. 3 tries, cooldown. Door: the backup
  opens: her texts with Daniel (deleted ones restored), with Marek (the bag), Notes, Photos.
- **E8 `as_found`** (inspect): the paramedics' body-camera still, 07:18 Friday, from the landing looking down. On the
  landing table: tablets and a phone in a **black** case (Daniel's own, put down while he called). At the foot, by a
  cardigan cuff, a phone glowing **violet**. Tap Ruth's work phone. Twist: the phone on the landing table, where
  Daniel said it buzzed. Door: Daniel's voice note, defensive, then silence.
- **E9 `live`** (inspect, a Live Photo shown as its six frames): the anniversary Live Photo in her backup (14 Feb):
  Ruth and Daniel at a restaurant table; her work phone face down by her plate (violet). In the last frame only,
  Daniel's jacket pocket glows Lamplight violet with the app's lamp. Tap the second glow. Twist: her own phone on the
  table is violet too. Door: Unknown number types one message in Sparrow's style, then, from the same number, for
  the first time, Daniel's voice: "I made him to hear her. That's all. I never touched her." (Fair pieces also in
  play as story: "definately" in Sparrow's log and Daniel's texts; the kettle pause; 19 Nov's silences.)
- Hook: Agnes: "Gull said she told him: listen to me. Detective, what if she meant the log?"

### Chapter 4 · Ruth's Pointers (Tue 15 Dec; 25-30 min)
**Burning question: what did Ruth leave for us?**
- **S `pointers`** (search, supporting, same archive): her note "for whoever listens" with three dates; searching
  them surfaces her three pointer replies (terms voice, closer, blue tin; key `a24` "Old voices").
- **E10 `tin`** (inspect): Okafor's photo of the hall shelf by the front door: seven containers. Ruth: "an old blue
  tin by the door... a thing you never open... Buttons. Keys. Old voices." Two blue tins: a bright new biscuit tin by
  the stairs, and an old dented one, lid rusted, nearest the door. Tap the old one. Twist: the bright blue tin.
  Door: Okafor on a call opens it: buttons, a key, a small voice recorder.
- **E11 `recorder`** (inspect, the recorder's Thursday file as a waveform with a time ruler 23:28-23:52). Two big
  spikes. 23:34: two voices (speech blobs), then a long run of thirteen knocks. 23:41: one sharp spike alone (the
  glass, broken on purpose). Tap the moment she fell. Twist: the biggest spike is the glass. Door: the recording
  plays: Ruth, "I know it's you, Daniel. It's all on the server." Daniel, "Give me the phone." The fall.
- **E12 `casefile`** (final, the case file form, checked in batches of three; terms from every chapter): section 10.
  Last batch plays the finale film `ruths_tape`.

## 9. Evidence list (all chapters)

Visual kinds: `docs/visual-evidence-v4.md`; configs: `docs/engine-blocks.md` ("Visual evidence v4"). S = a
supporting step (non-visual kind) around a visual core.

| id | ch | kind | where it surfaces (lead) | what you notice | answer | door |
|---|---|---|---|---|---|---|
| item3 | 1 | visual-unlock (pattern) | lock over the Lamplight app (Agnes + Okafor's photo; lead `work_phone`) | grease strokes on the glass; the earpiece is at the bottom: the phone is upside down | pattern 6-7-4-5-2 (either way) | the log opens; Agnes: last screen, 23:36, "who opened it?" |
| archive | 1 | S: search | Lamplight app (Daniel's voice note; lead `her_house`) | "the step that sings" | record a25 | Agnes; training film; Daniel's call and photo |
| last_photo | 1 | riddle-board (time) | Daniel's photo in his thread (lead `last_picture`) | her screen: the newest bubble, half under her thumb, is "do you ... leaving" | 23:19 or 23:20 | Daniel cracks: read it at 23:48; Marek's key; Okafor's photos |
| mug | 1 | inspect | Okafor's stairs photo in Agnes's thread (lead `the_stairs`) | a violet china shard under tread 2: her mug, in Daniel's photo | the shard | Agnes; Okafor's call; Unknown number |
| gull | 2 | inspect | Courier letters page in Browser (Agnes + door-cam still) | gull-head stick, two-stripe scarf | T. Vass | Teodor's voice note: "tell Agnes to listen to me" |
| doorbell | 2 | riddle-board (time) | Noor's clip in her thread | the church clock in the frame, not the overlay | 22:24 | Okafor: ferry gate 22:31; Marek cleared |
| lights | 2 | compare | smart-bulb app screenshots from Okafor | hall lit 23:31-23:50; no 00:04 bar | both differences | Okafor's call: no alcohol, bruises |
| backup | 3 | visual-unlock (pin) | lock over Backup (security question) | chip back "2·III"; Daniel's sticky note | 0203 | her texts, notes, photos |
| as_found | 3 | inspect | body-cam still in the backup album | violet phone by her cuff; black phone on the table is Daniel's | the violet phone | Daniel's voice note |
| live | 3 | inspect | anniversary Live Photo (frames) | a second violet glow, in Daniel's pocket, last frame | the pocket | Daniel's voice from Sparrow's number |
| pointers | 4 | S: search | Lamplight app (her note "for whoever listens") | her three dates, "old voices" | record a24 | the blue tin |
| tin | 4 | inspect | Okafor's hall-shelf photo | the old dented blue tin nearest the door | the old tin | Okafor opens it: a recorder |
| recorder | 4 | inspect (waveform) | the recorder's file | voices then thirteen knocks at 23:34; the 23:41 spike is alone | 23:34 spike | the recording plays |
| casefile | 4 | casefile (final) | Notes | every chapter | section 10 | finale film `ruths_tape` |

### Chapter 1 evidence in full (configs in `cases/sparrow/case.json`, proof in `tools/puzzle-checks/sparrow.ts`)

Pictures: `docs/sparrow-art-briefs.md`, "Chapter 1 visual evidence" (exact contents and coordinates).

**E1 `item3` · Ruth's work phone (visual-unlock, pattern).**
- *Where*: a lock over the home screen's Lamplight app (`presentation.app: "archive"`), reachable from the first
  second. The lock screen says what it wants ("A pattern on 3 × 3 dots"), the owner (Ruth's work phone), tries left.
  Lead `work_phone`, given by Agnes's line with Okafor's photo `sp_ev_item3` attached. The detective's note on the
  lock: "Grease on the glass, under Okafor's lamp. She drew the same shape every night."
- *Board*: Okafor's photo above the lock; rule cards "Patterns run dot to dot in straight lines." and "Not every mark
  on the glass is a pattern."
- *Picture*: the phone face up, screen off, upside down to the camera (earpiece and camera at the bottom), the
  property tag upright beside it; four straight grease strokes; a curved sleeve-wipe and a thumb oval as decoys.
- *Chain*: (1) under the raking lamp the grease shows where a finger ran; (2) only straight strokes dot to dot are a
  pattern (the arc and the oval are not); (3) the strokes, as seen, make a little staircase; (4) the earpiece slot and
  camera are at the bottom: the phone is upside down; (5) turn the shape half a turn: Ruth's pattern climbs
  right-up-right-up from the bottom-left dot (6-7-4-5-2). Ruth drew her own stairs.
- *Twist*: drawn as seen, the shape is also a staircase (up-right-up-right): a valid, wrong pattern. The upright tag
  makes the photo look the right way up.
- *One answer*: the strokes form one simple path that spans all three rows and columns, so it sits on the grid one
  way; turned, it fits exactly one pattern (and its reverse: the lock is `reversible`); seen-as-is, mirrored and
  quarter-turned readings are all different patterns (proved).
- *Brute force*: 389,000+ valid patterns; 3 tries, then 30 s doubling.
- *Hints*: the glass, not the tag · straight strokes, the curve is a wipe · which end is the top? · upside down: turn
  the shape half a turn.
- *Door*: `open` to the Lamplight app at the last message (record z05); Agnes, within seconds. Fact:
  "Her watch stopped at 23:36; Sparrow's last message was opened at 23:48, behind a chained door."

**S `archive` · Ruth's Lamplight log (search, supporting).** Unchanged corpus (44 records). Opens by itself once the
phone is unlocked (`requires: item3`). Key `a25` gated by `findBy` [sings, thirteen, fourth]: Daniel's "the step that
sings" finds it; stairs, step, house, night, ruth, sparrow, wife, door, count never do (proved). Lead `her_house` on
Daniel's voice note. Door `voice`: Agnes. Fact: "Sparrow knew the step that sings: he has been inside her house."

**E2 `last_photo` · Daniel's last picture (riddle-board, a time).**
- *Where*: the photo Daniel sends in his thread right after his call, saying "Thursday, half ten, when I said
  goodnight". Examine marker on the photo (in Messages and Photos); note "Her screen is in the shot." Lead
  `last_picture`. Question: "When did Daniel take this?" Input: `_ _ : _ _` (digits), "A time (HH:MM)".
- *Board*: the photo (zoom to 4x) and a compare tray: her screen cropped from the photo beside the last screen of
  her log (`sp_last_message`).
- *Picture*: Ruth from behind at her desk, her violet mug on the desk, the work phone raised in her left hand. Its
  screen, top to bottom: "long day. are you there" with 22:51 under it; her voice reply, 0:04; a two-line bubble of
  which her thumb leaves only "do you" and "leaving", and hides its time. Nothing under it. No other clock.
- *Chain*: (1) the screen is in the shot; (2) the newest message is at the bottom; (3) its visible words, "do you ...
  leaving", match one message in her log: "do you ever think about leaving", 23:19 (the last screen shows it, with
  the bubbles above it in the same order); (4) her 23:21 reply isn't under it yet: the photo was taken 23:19-23:20.
  He said half ten, and asleep before eleven.
- *Twist*: the readable time on the screen is 22:51 (the top bubble): a rusher types it, and it wouldn't even break
  his story. Other near misses: 22:30 (his words), 22:52, 23:21, 23:48: each rejected with its own line.
- *One answer*: one run of three bubbles in the whole thread matches the screen; only one message in the log has
  "do you" and "leaving"; the window is exactly 23:19 and 23:20, both accepted (`$any`).
- *Brute force*: 1,440 times; 3 tries, then 30 s doubling.
- *Hints*: his words vs her screen · the newest is at the bottom · find the same words in her log · "do you ...
  leaving" came at 23:19; her reply isn't there yet.
- *Door*: `voice`: the detective's two lines to Daniel and his confession in his thread (texts, then his voice). He
  **read it** (the burning question answered by him, as a half-truth). Fact: "Daniel photographed Ruth at her desk
  after 23:19, not at half ten." Rereads after the twist: at 23:19 Sparrow asked "do you ever think about leaving"
  and at 23:20 Daniel was in her doorway, photographing her read it.

**E3 `mug` · The stairs (inspect).**
- *Where*: Okafor's scene photo of the stairs, third of three Agnes forwards ("he says there's nothing in them").
  Examine marker on the photo; note "She said she was going to make some tea." Lead `the_stairs`. Question: "What
  did Ruth carry down the stairs?" Input: "Tap 1 detail"; zoom to 5x.
- *Board*: the same photo, rule cards, hints.
- *Picture*: the foot of the stairs by flash: police marker 1 by the wine glass (stem on tread 2, bowl shards on 2-3),
  marker 2 by wine drops, a stair rod, tread 4 worn at its edge, a knot in a floorboard, the dark landing; and,
  unmarked, half under the lip of tread 2, one small opaque **violet china** shard with a white painted curve.
- *Chain*: (1) her last words: she was going down to make tea; (2) Daniel's photo: at 23:20 her violet Lamplight mug
  was on her desk, and no glass; (3) among the clear glass, one piece is not glass: violet china with white paint;
  (4) it is her mug: she fell carrying her tea; someone cleared the mug and broke a wine glass in its place.
- *Twist*: the police marked the wine glass; a rusher taps it ("That's what the police saw. Look closer.").
- *One answer*: of ten tappable details only the shard is china and violet; the glass and wine match nothing she had
  at 23:20; the lamp motif alone would also fit her desk lamp, but that is brass (proved). The mug is planted in three
  pictures before this: Daniel's photo, the training film, Agnes's photo of Ruth.
- *Brute force*: ten regions; 3 tries, then 30 s growing x3 (six and a half minutes to tap them all).
- *Hints*: her last words · her desk at 23:20 · not everything is glass · under the lip of the second step.
- *Door*: `voice`: the detective to Agnes; Agnes; Okafor's call rings. Fact: "A piece of her violet mug lay under the
  wine glass: she went down with tea; the wine was set after."

## 10. The finale (case file, ch4)

Batches (each locks green only when all its blanks are right), with term sources:
1. "Sparrow was [Daniel] (ch3). He typed from the [bedroom] (ch1 'next room' + ch4 recorder), next to the box
   room. Ruth knew from [5 Nov] (ch1 log 'definately')."
2. "She kept him talking because the line [keeps every message] (ch1 Lamplight site). She left three pointers:
   her [voice] reply, [closer than we think], and the [blue tin] (ch4)."
3. "At [23:34] (ch2 Noor + ch4 recorder) on the landing, Daniel grabbed for the [work phone] (ch4); Ruth fell with
   her [mug] (ch1). He [poured wine] on her (ch1 + ch2 toxicology) and opened Sparrow's message at [23:48] (ch1)."
4. "She was leaving him on [Saturday] (ch2 Marek), with the proof in the [tin] (ch4)."
Payoff: film `ruths_tape`.

## 11. Integration notes (for the engineers)

Chapter 1 rebuilt with visual evidence on Dec 28, 2026 (supersedes the first build's `account` contradiction and
`page1` case file):

1. **Kinds and fields used** exactly as documented in `docs/engine-blocks.md`, "Visual evidence v4":
   `visual-unlock` (pattern) with `presentation.app`, `riddle-board` and `inspect` with `presentation.photo`,
   `leads` + `#lead`, `door`, clue `fact`. No evidence is handed over with `#evidence` any more: the lock is reachable
   from the start, the photos are found when their lines arrive, the log opens by itself (`requires: item3`).
2. **Wanted, generic**: the Archive app opening a record from params (`{ "record": "z05" }`, as Browser opens a
   `url`), so the pattern lock's door lands on "are you still there ruth · opened 23:48". The door and the lock's
   `opens` already pass it; today the app ignores it and opens the search (Agnes's next message carries the
   screen, so nothing is lost).
3. **Wanted, generic**: a burning question per chapter in the case file (rule 5). Until a field exists it is the
   chapter card's `#recap` (kept in Notes): chapter 1 "...Someone opened Sparrow's last message at 23:48. Who?",
   chapter 2's on the stop card. Suggested: `"questions": { "1": "Who opened Sparrow's last message at 23:48?" }`.
4. `meta.version` raised to 2: evidence ids changed, so old chapter 1 saves restart.
5. `item3` sets `"app": "evidence"` so the solved lock isn't listed inside the Lamplight app beside the log (the
   archive app lists every evidence hosted there, and a lock's presentation app hosts it). Generic fix worth making:
   leave solved locks out of a host app's list; then the field can go.

Chapter 1's first build (still true):

1. **Voices inside archives**: done. `npm run voices -- sparrow` reads archive records and renders all 50 clips
   (30 story and cutscene clips, 20 log replies). Calls and Agnes's two film lines are phone-filtered; voice notes,
   log replies and films are clean.
2. **Partial case**: done. `meta.chapters: 4`, `released: 1`; chapter 1 ends in `after_mug` on the stop line
   `#chapter:2`. The case is listed (first, and the only listed case). When chapter 2 ships, move the stop line to
   the top of a knot `chapter_2`, end `after_mug` with `-> chapter_2`, raise `released`, keep `meta.version` (now 2)
   so saves carry over, and later make the chapter 4 `casefile` final.
3. **Contacts**: done. `Unknown` has `"contact": false`, so it appears in Contacts only after it writes.
4. **Story sounds**: `#sfx:` in the story now accepts the shared cinematic kit too.
5. Art: final art is being delivered by the illustrators (`docs/sparrow-art-briefs.md`).
