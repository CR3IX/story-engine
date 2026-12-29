# Writing story.ink for the phone

The tag reference is `README.md` ("Story tags") and `docs/engine-blocks.md` ("Story format", "The phone
shell"). This file is how to use them well.

## Shape of the file

```ink
// <CASE>. Source of truth: docs/<case>-bible.md. Knots the engine calls: intro, after_<evidenceId>, finale.
VAR name = "Detective"   // the engine sets the player's chosen name

=== intro ===
...lines...
Evidence: <title> #evidence:<id>
-> DONE

=== after_<id> ===      // runs when that evidence is solved
...
-> DONE

=== finale ===          // runs when the final evidence is solved
```

- Every evidence item except the final one needs an `after_<id>` knot (the validator warns otherwise).
- A knot may hand over the next evidence and keep talking after it: lines after an `#evidence:` line still
  arrive, so a voice note can bring the term the player needs while the item is open.
- Choices `* [text]` become reply buttons in the current thread. Use them for tone and for what the detective
  asks, not for branches the case depends on; both paths must give the same facts (tests play first and last
  choices). Gather with `-` afterwards.
- `EXTERNAL give(clue)`, `flag(name)`, `solved(id)`, `has(clue)` exist if you need light logic. Prefer none.

## One line at a time

- One ink line = one bubble, delivered with a typing indicator and reading-time pacing. 4-18 words. People
  send two short messages rather than one long one, and then wait for an answer (see Human pace).
- Narration (no `#speaker`, no `#me`) is a centred caption: use it for place and time cuts ("Sunday, 09:10.
  Agnes's office.") and to describe a photo's arrival, sparingly. It never lies.
- `#me` is the detective. Keep the detective terse, curious, never emotional about themselves (it is not
  personal). The player's name is `{name}`.
- Before the first evidence of the case: about 120 words at most.

## Human pace (the owner's rule)

> "one more major opinion, which will turn a 4 out of 10 to a 8 out of 10 is, so I was being overloaded with
> information... a human texts with me. He doesn't rapidly send like a bunch of texts autoplay the voice notes and
> stuff. So there should be zero autoplay... it should be written in a way that I have to do something so that I'm
> engaged in it. Let's say one text comes from there. I respond to that. Then the next comes. Maximum of two from
> the other side. Or with a note. So it should be in the speed of human... And apply it everywhere. I shouldn't be
> context overloaded at any point in the game." (the owner, Dec 29, 2026; docs/pacing-v5.md)

The rule, as the engine enforces it (src/engine/pacing.ts; `npm run validate` fails a case that breaks it and
names the knot and the story.ink line):

- **At most 2 incoming lines in a row from the other side, then the player acts.** Counts: a `#speaker` line,
  narration, a photo, a voice note, a document, a link, an evidence card. Doesn't count: `#me` lines, cue-only
  lines (`#music`, `#sfx`, `#pause` alone). The player's turn: a choice, a tap action (a voice note, photo,
  document, link or evidence card is one: the player taps it, and the story waits until they do once the 2 are
  in), a call, a chapter card, a cutscene, a solve.
- Quick acknowledgements are good choices: `* [Go on.]`, `* [Send it.]`, `* [Show me.]`. Two of them in a row
  read as one conversation, not a quiz.
- A voice note always holds the story until the player plays it (zero autoplay), then a longer pause.
- Reading time is the engine's job: about 230 words a minute plus a beat (at least 1.8 s), and after the player's
  reply a short pause and typing time proportional to the line. Don't pad with `#pause`.
- One new thing at a time: don't send a line to a second thread while the first still waits for the player;
  notifications stack quietly, but two threads pinging at once is overload.
- `#burst` opts one line out (it neither counts nor waits). Only for a cutscene-like rush, and say why in the bible.

```ink
// Wrong: four from Agnes before the player does anything (validate: item 3 and 4)
Ruth worked nights on the line. #speaker:Agnes
For six weeks a caller wrote to her. #speaker:Agnes
He calls himself Sparrow. #speaker:Agnes
Then she fell. #speaker:Agnes

// Right: two, a turn, two, a tap
Ruth worked nights on the line. #speaker:Agnes
For six weeks a caller wrote to her. #speaker:Agnes
* [Who?]
  Who? #me
- He calls himself Sparrow. #speaker:Agnes
Listen to her last shift. #speaker:Agnes #voice:agnes_02
Then she fell. #speaker:Agnes
```

## Routing on the phone

- A `#speaker` line goes to that character's thread (or `characters.<Name>.thread`). `#me` and narration
  join the nearest conversation. Force a thread with `#thread:<id>` (a group in `phone.threads`, or a
  character key).
- A line in a thread the player isn't looking at arrives as a **notification** (banner, badge) and the story
  waits until they open it. Use that on purpose: a second person writing while the first is talking is how
  tension is built on a phone. Don't bounce between threads every line; stay 3+ lines in one.
- `#time:HH:MM` moves the in-game clock from that line on (time cuts between scenes).
- `#link:<url>` sends a link preview that opens an in-game web page (must exist in `phone.browser.pages`).
- `#photo:<art>` and `#doc:<art>` send pictures and documents; with `#speaker` they come from that person. They
  also go to the evidence locker for `contradiction`.
- An unknown number is just a character (e.g. `"Unknown": { "name": "Unknown number" }`) with no avatar. Note:
  every character shows in Contacts from the start.

## Voice notes

`Line text #speaker:Agnes #voice:agnes_01` - a voice note with a transcript (the line's text). It never plays by
itself: it holds the feed until the player taps play and it ends (it is the player's turn). Use for feeling, confession, the sound of a room. 1-3 sentences, 5-15 seconds; write for the
ear (contractions, a pause marked with "..."). Clip ids: `<speaker>_<nn>` lower case, unique; never reuse a
clip for different text. Use `#say:` to fix pronunciation (numbers, names).

## Calls

```ink
#call:Daniel
I'm sorry, I didn't know who else to ring. #incall #voice:daniel_call_01
Tell me about Thursday night. #incall #me
...
#endcall
```

- A call takes over the screen wherever the player is: that's what makes it a surprise. Use one or two per
  chapter, at turns (after a solve, at a hook). Never to re-explain a solve.
- Every `#incall` line from the caller needs a voice clip (phone-filtered automatically). `#me` lines in a
  call are captions only unless you voice the detective (we don't).
- If declined, the Phone app offers Call back and nothing is lost; don't put the only copy of a fact in a call
  without also leaving a trace (a `#clue:` on the line, or a message after).
- A call transcript can be the statement of a `contradiction`: copy its lines into the evidence config with
  ids.

## Cutscenes, music, sound, chapter cards

- The opening film is `"openingCutscene"` in case.json, not a tag. Later films: a line with
  `#cutscene:<id>`; its text is the label on the "Watch again" card. Put a film where a message can't do it:
  a place, a memory, a recording.
- `#music:<track>` at chapter and mood changes only (crossfades); `#music:off` for silence before a shock.
- `#sfx:<id>` on the line it belongs to. In ink it knows only the core UI sounds (`message`, `paper`, `clue`,
  `ring`, ...) and the case's `assets/sfx/`; the cinematic kit is for cutscenes. `#pause:<ms>` for a held breath
  (a few per chapter).
- Message forensics tags: `#deleted[:<gate>]`, `#edited:<earlier text>`, `#read:HH:MM`, a voice note's
  background `#bg:<clip>` / `#bgtext:<caption>`, `#item:<id>` (puts the message in the evidence locker),
  `#term:<ids>` (gives terms).
- Chapter cards: `Chapter 2 · The Regulars #title #recap:<one sentence>` (the line text is the title; bare
  `#title` uses the line as both).

## Evidence: photos, leads and doors

- Visual evidence is found where it lives, so it needs no handover line: send the photo it is on (`#photo:<art>`
  from the person who would have it), or let the lock sit over its app from the start. Tag the line that points
  there with `#lead:<id>` ("Sergeant Okafor photographed the phone before he gave it back."). Never tell the
  player what to find; the lead says where to look.
- The after_<id> knot is the **door**: its first line is someone reacting, or `#call:`. Make it move the case (a
  confession, the next lead, a new suspect) within two or three lines. Don't restate what was found beyond one
  in-world line; the clue's `fact` records it.
- Items with no presentation (a search, a case file) open by themselves with `requires`, or by a short line
  `Evidence: <title> #evidence:<id>`.
- The chapter card's `#recap` carries the chapter's burning question; the stop card carries the next one.

## Style

- Each character's texting voice is fixed in the bible (punctuation, emoji, length, typos) and kept.
- Global English. No regional slang that marks a country. Money without currency symbols, or a neutral one.
- Times in 24-hour form in logs and metadata (23:48); people may say "quarter to twelve".
- Read every chapter aloud. Cut every line that repeats what the player saw.

## Blocks v6 tags (details: references/lived-in-phone.md)

- `#thread:<ambient id>` or `#ambient`: a lived-in line (quiet, no turn, never a clue).
- `#post:<id>` / `#story:<id>` reveal a hidden social post or story on any line; `#share:<id>` sends a post in a
  message (a tap action, like a link).
- `* [Reply. #tone:<Name>+1]` inside the brackets, `VAR tone_<Name> = 0`, and `{tone_<Name> < 0:...|...}` for wording
  only. `#mood:cold|warm` forces the cue on one line (rarely needed).
- `#recap:<one line>` on the first line of a knot that changes the picture (the recap card after a break).
