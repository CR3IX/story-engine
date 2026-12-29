# SPARROW: case bible

Status: **all four chapters built** in `cases/sparrow/` (Dec 29, 2026: chapters 2-4 written as visual evidence,
chapter 1 re-paced for the owner's turn-taking rule, `docs/pacing-v5.md`; all released, the case ends "Case closed").
Dec 29, later: the owner's blocks-v6 direction applied (hook in the first minute after the film, every term set up,
a lived-in phone, a social app, tone choices, recap lines, a clean ending): section 12.
Proof: `npx tsx tools/puzzle-checks/sparrow.ts` (ALL CHECKS PASS). Written with `skills/case-writer/`. Source of truth
for `story.ink`, `case.json`, cutscenes and `docs/sparrow-art-briefs.md`. Pitch origin: `docs/rethink-2026-12-28.md`
section 3A (the owner picked it). Sections 8-10 describe what is built; where older notes below disagree, 8-10 win.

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
  her photos and screenshots (a page in the Browser, `cloud.example/ruth`, locked by her security question).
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
- Tue 17 Nov ~22:00, outside Lamplight's office (the door camera's still), Ruth walks Gull to the corner and tells
  him: "If anything happens to me, it won't be an accident. Tell Agnes to listen to me." (Gull remembers; ch2.)
- Thu 26 Nov 22:50, after the blue-tin replies, Ruth records a first file for whoever finds it (finale film).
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
| Daniel | (texting the detective while the Unknown number writes in the middle of his messages) | 2 | **no** | a staged alibi for Sparrow | ch3: `stool` (the second phone on charge) and Okafor: "he texted me from both phones at once" |
| Daniel | "I heard a noise from the bedroom. I went down. She wasn't breathing... I read him. Right there, next to her." | 3 | half (he was there from 23:34) | the third story, after `as_found` | ch4 `recorder` |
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
- Both phones: in ch2 the Unknown number writes in the middle of Daniel's own texts (proven ch3: the phone in the
  piano stool; Okafor: "he texted me from both phones at once").
- The work phone was on the hall floor beside her hand (opening film; police photo ch3), not on the landing table.
- Ruth was sober (Agnes ch1; Lamplight profile ch1; toxicology ch2), and went down with tea: her last reply
  (ch1 log), her mug on the desk (ch1 Daniel's photo), its shard on the stairs (ch1 `mug`).
- The third plug (ch3 `stool`): a white cable from Daniel's socket into the shut piano stool, in his own photo.
- Her day is in March: Daniel's eulogy (ch3 film `vigil`) and the Roman month on her coin (ch3 `backup`).

## 8. Chapter plan

Running time 95-120 min. Each chapter has **one burning question** (shown on its chapter card and in Notes), three
or four pieces of **visual evidence** (docs/visual-evidence-v4.md), each surfacing where it would live on the phone
with a lead that says where to look, each solve opening the next door within seconds, and a hook at the end.

### Chapter 1 · The Read Receipt (Sat 12 Dec, 21:40-23:47; 20-25 min) - BUILT
**Burning question: who opened Sparrow's last message at 23:48?**
- Opening film `opening` (~60 s): Wren Steps in rain at 23:41; the chained door; the stairs and a broken glass;
  the work phone on the hall floor lighting violet, "are you still there ruth"; "Opened 23:48" under a hand's
  shadow; the hall light goes off and someone climbs; title SPARROW; the detective's phone buzzing, Agnes.
- Agnes (120 words, two taps, section 12): who she is and what Lamplight is ("a night line for lonely people"); Ruth
  died on Thursday; the police say she fell; **the last screen** (`sp_last_message`, "Opened 23:48") and **the police
  note** (`sp_police_note`, watch 23:36). The player's reply "Wait. Look at the times." is the hook: opened twelve
  minutes after her watch stopped, behind a chained door. "Who opened it?" Then Okafor's property photo of the
  phone, whose app has locked itself. Lead `work_phone`.
- **E1 `item3`** (visual-unlock, pattern, over the Lamplight app). Door: the app opens on her log. Agnes: "Every word
  Sparrow typed to her", the wine glass, six years sober, "I think he knew her house". Daniel's voice notes arrive
  ("the step that sings", "definately"). Lead `her_house`.
- **S `archive`** (search, supporting step; opens by itself). Door: Agnes, "He's been inside her house"; the training
  film `training_tape`; a surprise call from Daniel, his account ("asleep before eleven"); then he shares his public
  post of his photo (social `p_daniel_last`), "The last picture I took of her. Thursday, half ten". Lead
  `last_picture` (opens the post).
- **E2 `last_photo`** (riddle-board, a time). Door: Daniel cracks at once in his thread: he sat on the landing
  listening, took the picture at twenty past eleven, got up again at quarter to twelve, **read it** on the landing
  table and "never looked down" (the burning question answered, by a half-truth); then Marek and the back-door key.
  Agnes: Okafor's scene photos ("he says there's nothing in them"). Lead `the_stairs`.
- **E3 `mug`** (inspect). Door: the detective to Agnes, "She went down with tea. Not wine."; Agnes; a surprise call
  from Okafor (not enough to reopen; bloods rushed; he'll find Marek). 23:47: Unknown number, "are you still there
  detective". Stop card: Chapter 2 · The Regulars, whose question is on the card: who was in her hall after she fell?

### Chapter 2 · The Regulars (Sun 13 Dec; 20-25 min) - BUILT
**Burning question: who was in Ruth's hall after she fell?** Answered by evidence: Gull and Marek cleared, the hall
lit 23:31-23:50 inside a chained house; Okafor: "Which leaves one man in that house."
- Cold open: the Unknown number (Daniel on Sparrow's phone) at 08:02 steers the detective at Gull ("he waited for her
  outside"). Agnes: Gull rang in tears; the door camera's still of a man waiting on 17 Nov (`sp_doorcam`, from above);
  Gull signs "dead slow"; the Courier letters page (`#link`, lead `gull`).
- **E4 `gull`** (riddle-board, a surname, on the page `rivercourier.example/letters`, examine card). Four letters, each
  with the writer's portrait. Answer **VASS**: only T. Vass has the gull badge, the two-stripe scarf and the gull-head
  stick the camera saw. Traps by words: KERR quotes "dead slow", LUND thanks Lamplight, RUIZ writes about gulls. Second
  plant: Vass's "Mind the steps" about Wren hill echoes Gull's log. Door: Teodor's voice notes (17 Nov, outside the
  office, Ruth: "If anything happens to me, it won't be an accident. Tell Agnes to listen to me."); Pim's log clears him.
- Daniel texts about Marek; the Unknown number writes in the middle of it ("ask him where marek went after"). Noor's
  voice note (a thump at half eleven) and her doorbell still (lead `doorbell`).
- **E5 `doorbell`** (riddle-board, a time). Stamp "THU 10 DEC 21:24:37"; the church clock in frame reads 10:24. Answer
  **22:24** (the church's hour, at night; the stamp's minutes). Traps: 21:24, 10:24. Door: Okafor's voice notes (ferry
  gate 22:31, on the water till six); Marek's voice notes (a bag for Saturday; "she needed proof first").
- **E6 `lights`** (compare, two screenshots of the hall bulb's history, 21:00-01:00, 3 Dec and 10 Dec). Two
  differences: **23:31-23:50** appears, the **00:04** midnight trip is missing (an absence). Door: Okafor's call (no
  alcohol, fingertip bruises; "one man in that house"). Hook: Unknown, "she wasnt who you think".

### Chapter 3 · Her Other Phone (Mon 14 Dec; 20-25 min) - BUILT
**Burning question: who is Sparrow?** Answered by `stool` and Daniel's own voice from Sparrow's number.
- Film `vigil`: Pim's phone video of Daniel's eulogy ("Every March she baked for the whole line. Her day, she called
  it." / "She even heard me.").
- **E7 `as_found`** (inspect, the crew's body camera, 07:18, from the top of the stairs). Daniel said the phone buzzed
  on the landing table: there is a phone there, in a **black** case (his). Her **violet** work phone lies by her cuff
  at the foot. Door: Daniel's third story (voice): he went down, read Sparrow beside her, put it back, went upstairs.
- **E8 `backup`** (visual-unlock, PIN, over the page `cloud.example/ruth`). Question "The day I came back (DDMM)";
  picture: her coin, both sides ("VI", "2 · III", "Nº 0412"). Answer **0203** (2 March: the Roman month; the eulogy's
  March). Traps: 0412 (serial), 0302 (month first). Door: the page opens: her deleted texts with Marek, and her
  screenshot of a search of Daniel's texts for "definately".
- **E9 `stool`** (inspect, Daniel's own photo of his music room). Three plugs: the lamp, the piano, and a white cable
  along the skirting into the **shut piano stool**. Trap: the tablet on the music stand (charges from the piano).
  Door: the Unknown number, "dont", then Daniel's voice: "I made him to hear her. That's all. I never touched her.";
  Okafor's call from the house: an old phone on charge in the stool, logged in as Sparrow. Hook: Agnes, "what if she
  meant the log?"

### Chapter 4 · Ruth's Pointers (Tue 15 Dec; 25-30 min) - BUILT
**Burning question: what did Ruth leave for us?** Answered by `knew`, `tin`, `recorder` and her tape.
- **E10 `knew`** (riddle-board, a date, on her screenshot `sp_bk_search`): "Screenshot · Thursday at 22.41" of a
  search for "definately" in Daniel's texts (results dated 1 Sep, 21 Jul, 14 Feb). Sparrow wrote "definately" on two
  Thursdays before 22:41 (5 Nov, 3 Dec); on Tue 10 Nov she already told him she'd know his voice "even when you
  type". Answer **05/11**. Traps: the result dates; 03/12. Door: Agnes (voice): "She knew for five weeks, and she kept
  answering him." The twist lands: her warm replies were a trail.
- **S `pointers`** (search, supporting): "what do you keep safe. everyone keeps something" leads to her answer a22
  ("an old blue tin by the door. A thing you never open.") and a24 ("Old voices."). Door: Okafor's shelf photo.
- **E11 `tin`** (inspect, the shelf by the front door, seven containers). Answer the **old, dented, rusted** blue tin
  nearest the door. Traps: the bright new blue biscuit tin by the stairs; the bowl of keys ("Keys."). Door: Okafor's
  call: buttons, a key, a voice recorder that records the hall nightly.
- **E12 `recorder`** (inspect, the Thursday file as six rows of four minutes). Events: 23:31 click, 23:32-23:33 two
  voices, **23:34 the fall** (an uneven tumble), 23:36 nothing, 23:41 the glass (tallest spike, alone), 23:47 a phone
  buzzing on the floor, 23:50 click, 23:50 the climb (thirteen even steps, the fourth louder). Traps: the tallest
  spike; counting thirteen; the watch time. Door: film `the_tape` ("I know it's you, Daniel. It's all on the
  server." / "Give me the phone." / "Let go of my arm."); Daniel charged.
- **E13 `casefile`** (final, section 10). Payoff: film `ruths_tape` (her first file, 26 Nov: "Everything I said to him,
  I was saying to you."). Case closed.

## 9. Evidence list (all chapters)

Visual kinds: `docs/visual-evidence-v4.md`; configs: `docs/engine-blocks.md` ("Visual evidence v4"). S = a
supporting step (non-visual kind) around a visual core.

| id | ch | kind | where it surfaces (lead) | what you notice | answer | door |
|---|---|---|---|---|---|---|
| item3 | 1 | visual-unlock (pattern) | lock over the Lamplight app (Agnes + Okafor's photo; lead `work_phone`) | grease strokes on the glass; the earpiece is at the bottom: the phone is upside down | pattern 6-7-4-5-2 (either way) | the log opens; Agnes: last screen, 23:36, "who opened it?" |
| archive | 1 | S: search | Lamplight app (Daniel's voice note; lead `her_house`) | "the step that sings" | record a25 | Agnes; training film; Daniel's call and photo |
| last_photo | 1 | riddle-board (time) | Daniel's public post of his photo, shared in his thread (lead `last_picture`) | her screen: the newest bubble, half under her thumb, is "do you ... leaving" | 23:19 or 23:20 | Daniel cracks: read it at 23:48; Marek's key; Okafor's photos |
| mug | 1 | inspect | Okafor's stairs photo in Agnes's thread (lead `the_stairs`) | a violet china shard under tread 2: her mug, in Daniel's photo | the shard | Agnes; Okafor's call; Unknown number |
| gull | 2 | riddle-board (surname) | Courier letters page (Agnes + door-cam still) | gull badge, two-stripe scarf, gull-head stick; not the words | VASS | Teodor's voice notes; Pim's log clears him |
| doorbell | 2 | riddle-board (time) | Noor's doorbell still in her thread | the church clock in the frame, not the stamp | 22:24 | Okafor: ferry gate 22:31; Marek: the bag for Saturday |
| lights | 2 | compare | two bulb-history screenshots from Okafor | 23:31-23:50 appears; 00:04 is missing | both | Okafor's call: no alcohol, bruises, one man |
| as_found | 3 | inspect | crew camera still from Okafor | the black phone on the table is not hers; violet by her cuff | the violet phone | Daniel's third story |
| backup | 3 | visual-unlock (pin) | lock over her backup page | coin back "2 · III"; March in the eulogy; DDMM | 0203 | her backup page |
| stool | 3 | inspect | Daniel's music-room photo | three plugs; the white cable into the shut stool | the stool | Daniel's voice from Sparrow's number; Okafor finds the phone |
| knew | 4 | riddle-board (date) | her screenshot, resent by Agnes | Thursday 22:41; two "definately" Thursdays; 10 Nov reply | 05/11 | Agnes: five weeks; the trail |
| pointers | 4 | S: search | Lamplight app (Agnes quotes his question) | "everyone" | record a22 | Okafor's shelf photo |
| tin | 4 | inspect | Okafor's hall-shelf photo | old, dented, rusted, nearest the door | the old tin | Okafor's call: a recorder |
| recorder | 4 | inspect (waveform) | Okafor's screenshot of the file | right after the two voices; not the spike, not the climb | the 23:34 tumble | film `the_tape` |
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

Chips only (`typing: false`), four batches, each locked green only when all its blanks are right. Every blank's answer
is a collectable term with at least two decoys of its kind. Pieces come from every chapter; two answers are never
stated by the story and must be deduced: Sparrow typed from the **bedroom** (his "shes in the next room" while she
was in the box room "next to ours"), and **Daniel sent** Sparrow's 23:47 message himself, beside her.
1. Sparrow: "Sparrow was [Daniel] (ch3), typing from the [bedroom] (deduced) next to her desk. Ruth knew from the
   night he wrote [definately] (ch1 log, ch4 `knew`)."
2. The fall: "At [23:34] (ch4) on the landing, Daniel grabbed for her [work phone]. She fell with her [mug] (ch1)
   in her hand."
3. After: "He broke a [wine glass] on the stairs. At [23:47] (deduced: Sparrow is Daniel) he sent Sparrow's last
   message, and at [23:48] (ch1) he opened it beside her."
4. Her way out: "She was leaving him on [Saturday], with a bag at [Marek]'s (ch2). The proof was in the [blue tin]
   (ch4) by the door."
Payoff: film `ruths_tape`, then "Case closed".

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

## 12. The owner's Dec 29 direction (blocks v6), as applied

Source: `docs/blocks-v6.md` and `docs/pacing-v5.md` (his words). Formats: `src/engine/social.ts`, `ambient.ts`,
`tone.ts`, `recap.ts` and `checksV6.ts` (the engineer's code; `docs/engine-blocks.md` did not yet document them when
this was written, so their header comments were the reference). Checks: `npm run validate` (only missing voice clips
fail; no pacing, hook, lived-in, tone, recap or ending warning), `check-case` (both paths finish, 15/15 solved,
25/25 clues), `tools/puzzle-checks/sparrow.ts` ALL CHECKS PASS.

**1. Hook (first "wait, that's wrong" within about two minutes).** The opening film plants "Opened 23:48"; the chat
lands it at once. Agnes's first six lines (120 words, the budget) introduce herself and Lamplight, say Ruth died and
the police say she fell, and send two things to tap: the last screen (`sp_last_message`: "are you still there ruth ·
23:47 · Opened 23:48") and the police note (`sp_police_note`: "heart-rate record ends 23:36", "chained from inside").
The player's reply "Wait. Look at the times." says it: opened twelve minutes after her watch stopped, behind a
chained door. Agnes: "Who opened it?" Only then the lock. The validator's hook check reports nothing (the moment
falls inside 120 s of reading and watching). The chapter card no longer gives the 23:48 away: it asks "The police
say she fell. Did she?"; the sharper question ("Who opened it?") arrives in the chat and is the chapter's recap line.
`after_item3` no longer re-sends the screen and the note.

**2. Clarity: every name and term is set up in-world in its first line or two.**

| term / name | first set up | words |
|---|---|---|
| Agnes, Lamplight | intro, line 1 | "Agnes Mbeki. I run Lamplight, a night line for lonely people." |
| Ruth | intro, line 2 | "Ruth, one of our volunteers, died on Thursday." (+ her social bio) |
| Sparrow | intro | "A caller. Nicknames only." |
| Opened | intro, the last screen + Lamplight's site ("Callers never see when a message has been opened") | |
| Okafor | intro, last line | "Sergeant Okafor, the police officer" |
| Daniel, box room | after_item3 | "Ruth's husband"; "the box room, next to ours" |
| Marek | after_last_photo | "Her ex. ... lived in that house with her before me" (and his comment on Daniel's post) |
| Gull | chapter_2 | "One of our regular callers"; "A retired harbour pilot" |
| River Courier | chapter_2 | "the River Courier, our local paper" |
| Pim | after_gull | "Pim, the young volunteer"; "Pim's shift log" |
| Noor | after_gull | "I'm Noor, from number 16." |
| Unknown number | after_mug | "Your screen lights up. A number you don't know." |

Film captions that would do the same for the films (Lamplight's lower third, Agnes's name, "two days later"):
`docs/sparrow-cutscene-notes.md`, for the director. No cutscene JSON was edited.

**3. Human pace.** Every new line keeps the rule (at most two incoming, then a reply or a tap); the engine's checker
reports no place. Tone branches add at most one line and are checked on every path. Ambient lines never count and
never wait.

**4. Lived-in phone (ambient, no clues).** Two threads marked `"ambient": true` in `phone.threads`:
- `cake`, "Sami's birthday 🎂": the detective's office group (Lena, Tomas, Ama, characters with `thread: "cake"`)
  arguing lemon or chocolate for a colleague's Monday cake; ordered Saturday night, collected Monday, candles,
  leftovers on Tuesday. Nine lines over four days, each at the end of a knot (after its lead, so it lands quietly while
  the player works) or just before the 23:47 Unknown number, so that message reads as the odd one out.
- `Dental`, "Harbour Dental": a check-up reminder for Tue 15 Dec 09:00 (Sunday), then "We missed you at 09:00 today"
  (Tuesday, chapter 4). No reply needed.
Plus ambient social posts (a bakery's lemon drizzle, the weather, Daniel's choir) and Pim's candle story. None carries a
clue, evidence or lead (the checker enforces it).

**5. Social (`social` in case.json; the Social app is on the home screen).** Ruth's public posts are the version she
wanted people to see; others' posts and comments bring people in.
- `ruth.achterberg`: bio "Tuesday and Thursday nights I answer Lamplight, the night line." Posts: 14 Sep "Seven years
  married to a man who sings in the kitchen" (Daniel: "I'd do every day again"); 2 Nov "Three years on the night
  line. Strangers at midnight are the kindest people I know" (four days after Sparrow first asked for her); Thu 10 Dec
  19:52 "Line night. Kettle on" (Daniel: "Don't stay up too late. x", from the next room; Gull: "Mind the steps on
  Wren hill tonight, dear lady. Dead slow. G." — Gull enters as a suspect who knows her street, an echo of his log).
- `daniel.achterberg`: **`p_daniel_last`, his tribute post of his last picture of her** ("Thursday, half ten, when I
  said goodnight"), hidden until he shares it in his thread (`#share:p_daniel_last`). **E2 `last_photo` now lives on
  this post**: its photo is the evidence's `presentation.photo`, so the post carries the examine marker, and the lead
  `last_picture` opens the post (`open: social { post }`). His public lie is the version he wanted seen. Comments:
  Lamplight, Noor ("we're at 16", sets up the neighbour), Gull, and Marek, "She deserved better." (Sat 09:12): Marek
  enters as a suspect before Daniel names him.
- `lamplight.line`: Friday's notice of Ruth's death (Ines: "She was going to be fine. She was nearly there."); Monday's
  vigil notice (`p_lamplight_vigil`, revealed with `#post` on Agnes's chapter 3 line before the vigil film).
- `noor.h`: Friday, "Ambulance on our steps at seven this morning."
- `ines.varga` (Ruth's friend, a night nurse; not a contact): **the friend's story that contradicts**: "Made up the spare
  room this week. Fresh sheets, a lamp, a lock on the door. She isn't coming now." (Sat 20:10, visible in chapter 1,
  gone once Marek explains the bag for Saturday: `until: clue:saturday`). It breaks the happy-marriage version and
  makes the chapter 2 reveal land as a confirmation.
- Ambient: `harbourbakery`, `rivercityweather`, `pim.nightowl` (story), Daniel's choir post.
Nothing on social states an answer before its solve (no 23:19/23:20, mug, 22:24, 2 March, stool, tin, 23:34). No new
puzzles; no new art (posts reuse existing art or are text only).

**6. Tone choices (`#tone:<Name>±1` inside the choice brackets; the engine mirrors `tone_<Name>` into ink and slows a
cold character's replies).** Six places; each changes words and pace only, never evidence, clues, leads or the ending
(the checker plays every knot at both ends of the range).

| where | push (-1) | gentle (+1) |
|---|---|---|
| after_item3, Daniel's first message | "I have some questions." → "Of course." | "I'm sorry for your loss." → "Thank you. Everyone says it. It still helps." |
| after_last_photo, Daniel's confession | "Then tell me the truth. All of it." → "Fine." (cold: slower, shorter replies) | "Take your time, Daniel." → "Thank you. I haven't said this out loud to anyone." |
| after_gull, Gull | "You waited for Ruth outside Lamplight." → "Ah. You have the camera."; later "Check it, if you must." | "Tell me about Ruth." → "The kindest voice on the line. She never once hurried me." |
| after_gull, Noor (Daniel: "Be gentle with her.") | "I need your doorbell video." → "Okay. Sorry." | "Thank you for writing, Noor." → after her voice note: "I keep thinking I should have gone round." |
| after_doorbell, Marek | "You were the last to see her." → "I wasn't the last. You know I wasn't." | "Why were you there?" → after the proof line: "She sounded like herself again. First time in years." |
| after_as_found, Daniel | "That's the second lie you've told me." → "I know." | "Tell me what happened." |

**7. Recap lines (`#recap:` on each after_<id> knot's first line, or its first call line).** One short sentence each;
the recap card shows the latest when the player comes back (default after 20 minutes away, kicker "Where you left
off"). Intro: "you saw it: Ruth's watch stopped at 23:36, but Sparrow's last message was opened at 23:48"; then one per
solve, e.g. after_last_photo "Last time, you caught Daniel's timing lie: his last picture of Ruth was taken after
23:19, not at half ten." Chapter cards keep their own recap (the burning question).

**8. Ending.** Chapters 1-3 end on cliffhangers (the Unknown number at 23:47; "she wasnt who you think"; "what if she
meant the log?"). The finale ends cleanly: her tape, Agnes ("She was still here. All that time." / "Lamplight opens at
eight tonight. I'll be on the line."), "Case closed." with the full solution as its recap. Nothing after the final
solve opens a question; no ambient line follows it. The checker's ending rule reports nothing.

### Voiced lines changed or new (for re-rendering)

**None.** Every voiced line keeps its words (the proof compares chapter 1's rendered clips with
`assets/voice/manifest.json`: unchanged). All new or changed lines are texts, choices, ambient lines, social posts or
`#me` lines, which need no clip. Lines that moved or changed around voiced ones (texts only):
- intro: rewritten (Agnes, texts only; no clip ever existed for it).
- after_item3: Agnes's first two lines rewritten; `sp_last_message` / `sp_police_note` moved to the intro; tone
  replies for Daniel added before `daniel_02` (texts).
- after_archive: Daniel's photo line is now "I keep looking at this. I put it up last night. The last picture I took
  of her." with `#share:p_daniel_last` (text).
- after_last_photo: Daniel's tone reply and a "Go on." turn between his two confession texts.
- chapter_2: Agnes's Gull lines (texts). after_gull: Gull's tone replies, Gull's Pim line, Agnes's Pim line, Noor's
  first line and tone replies (texts). after_doorbell: Marek's tone replies (texts). after_as_found: "I know." (text).
- Cutscene captions suggested in `docs/sparrow-cutscene-notes.md` are captions and title cards, no voice.
Still to render (unchanged list): the 46 chapter 2-4 and film clips the validator names (`npm run voices -- sparrow`).
