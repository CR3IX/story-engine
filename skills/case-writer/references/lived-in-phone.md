# A lived-in phone: social, ambient threads, recaps, tone, the hook and the clean ending (blocks v6)

Spec with every word of the owner's: `docs/blocks-v6.md`. Exact JSON and engine rules: `docs/engine-blocks.md`,
section "Blocks v6". Worked example: `cases/kinds-demo` (Book club thread, Social app, Agnes's tone, recaps) and
`cases/sparrow` (the cake group chat, Harbour Dental, the Social app, tone on Daniel, Gull, Noor and Marek).

## The owner's words (Dec 29, 2026, voice)

> "See, I answered before the next one comes in. Is not a must for every message, but you try to make it more human.
> The goal is my context should not get overloaded. As a human being, I cannot read so fast. I have to go through
> stuff slowly. And the world has to react to me, not the world shouldn't throw its reaction on me."

> "never autoplay a voice note here."

> On the film mock: "I like the cinematic things... I would like it for it to be a bit more clear... I didn't know
> what light watch is or night watch is."

> He picked "small choices change tone, not the ending", and turned down: characters reacting to what he digs into,
> a final accusation scene, messages deleted while he watches, time of day mattering, a notebook.

> "every chapter ending on a cliffhanger is fine. But once the case is solved, it shouldn't end in a cliffhanger."

> Hook: the first real "wait, that's wrong" moment within about two minutes, no long reading before doing
> ("Cool, crack it").

What follows from that: make the phone feel like someone's life, keep it quiet, let the player's manner colour how
people talk without ever changing what can be found, greet a returning player with one line, open on a doubt fast,
and close the case cleanly.

## 1. The hook rule: "wait, that's wrong" within about two minutes

- In the intro, the first thing the player can doubt or examine comes within about two minutes of reading
  (a voice note's length and the opening film count). Something to doubt: evidence handed over, a photo or post
  that presents evidence, a deleted or edited message, a lead, a clue. A contradiction the player notices beats a
  character telling them.
- No long reading before doing: two short lines, a turn, then the doubt. Explain the world afterwards, through
  the evidence.
- Make it clear: name things in plain words the first time (the owner didn't know what "light watch" or "night
  watch" meant). A coined term needs its meaning in the same line.
- `npm run validate` warns `hook: the first "wait, that's wrong" moment comes after about N s` (or that the intro
  has none). Fix the intro, not the warning.

## 2. Ambient threads: the lived-in phone

Everyday threads and posts with no clues: a group chat about a birthday cake, a dentist reminder, the bakery's
lemon drizzle, the weather. They make the phone someone's, and they let the world move while the player thinks.

```json
"phone": { "threads": {
  "cake":   { "name": "Sami's birthday 🎂", "members": ["Lena", "Tomas", "Ama"], "ambient": true },
  "Dental": { "name": "Harbour Dental", "ambient": true }
} }
```
```ink
Okay team. Cake for Sami on Monday. Lemon or chocolate? #speaker:Lena #thread:cake
```

- A line goes to an ambient thread with `#thread:<id>` (or a character whose `thread` is it). A one-off ambient
  line elsewhere: `#ambient`.
- The engine keeps them gentle: no banner, no sound, at most one unread on any badge; they never count toward the
  two-incoming rule, never wait for the player, never interrupt a voice note, and never become the conversation the
  player's replies go to.
- Never put a clue, evidence or a lead in an ambient line (the checker errors): the player may never open it.
  An ambient thread may *rhyme* with the case (the cake is lemon; Ruth's mug was violet) but never carry it.
- Sprinkle a line or two per chapter, placed after a player turn, so they arrive in a lull. Let a thread run its
  own tiny arc (the cake is chosen, ordered, eaten) and end.
- They take no choices. If the detective answers, write a `#me #thread:<id>` line.
- The checker warns `lived-in:` when a case has none (no ambient line, no social post or story marked ambient).

## 3. The Social app

Posts, profiles and stories that expire, all in case.json `"social"` (`accounts`, `posts`, `stories`). Put
`"social"` in `phone.apps`, or leave the app list to the defaults: Social appears when there are posts or stories.

- **Accounts**: lower-case handles; `name`, `character` (avatar from the character), `art`, `bio`, `followers`,
  `following`, `verified`. Comments and likes "introduce people": a commenter's handle opens their profile, so a
  stranger can enter the case through a comment.
- **Posts**: newest first. `photo` (or `photos` for a set), `caption`, `time` as written ("Fri 21:05"), `location`,
  `likes`, `likedBy`, `tags` (tagged people; the post shows on their Tagged tab), `comments`.
  - `hidden: true` keeps a post off the feed until a line reveals it: `#post:<id>` (rides on any line, e.g. the
    message that mentions it) or `#share:<id>` (someone sends the post in a message; the card opens it).
  - `after: "<gate>"` shows it only once `clue:x`, `flag:x`, `evidence:x` or `term:x` holds.
  - `ambient: true` on a post with no clue in it (lived-in content).
- **A post as evidence**: `"evidence": "<id>"`, or a photo that is the evidence's `presentation.photo`. The photo
  carries the examine marker while the evidence is open; a tap opens the puzzle. A visible post hands the evidence
  over at once; a hidden one when its reveal line arrives. Point at it with a lead:
  `{ "id": "post", "text": "Daniel posted that night.", "open": { "app": "social", "params": { "post": "p_daniel" } } }`.
- **Stories** expire: `until: "<gate>"` (gone once it holds) or `minutes: 45` (in-game minutes after it showed).
  Reveal a hidden one with `#story:<id>`. Stories advance only when tapped (zero autoplay). A story that vanishes is
  a good small pressure; never put the only copy of a clue in one.
- Keep captions human and short (one or two sentences); time and place are where the doubts hide.

## 4. The recap card

When the player comes back after a break (case.json `"recap": { "after": 20 }` minutes by default; `"newSession":
true` to show it on every reopen; `"recap": false` to turn it off), one card shows before anything moves: one line,
tap to continue.

- Write `#recap:<one line>` on the first line of each `after_<id>` knot and chapter knot that changes the picture:
  `Okafor. 23:34. Two voices, then the fall. #me #thread:Okafor #recap:Last time, you found the moment on her
  recorder: two voices at 23:33, then the fall at 23:34.` The card shows the latest one the player has seen.
- Without a knot recap, the card uses the `fact` of the last solved evidence's clue: write facts as plain sentences.
- One line, about 20 words or fewer (the checker warns above 24 on a knot's recap; a chapter card's `#recap` may
  carry the burning question and can be longer). Say what was found, not what to do next.

## 5. Tone choices: small choices change tone, not the ending

```ink
VAR tone_Daniel = 0
* [I'm sorry for your loss. #tone:Daniel+1]
* [I have some questions. #tone:Daniel-1]
- {tone_Daniel < 0:Ask, then.|Thank you. Ask me anything.} #speaker:Daniel
```
```json
"tone": { "range": [-2, 2], "cold": { "delay": 1.5 }, "warm": { "delay": 0.9 } }
```

- Tag the choice inside its brackets so the next lines already see it. `#tone:Daniel+1 Agnes-1` moves two.
- Declare `VAR tone_<Name> = 0` for each character whose lines you branch; the engine keeps the value in range
  (default -2..+2) and mirrors it into ink.
- Branch the *wording*: shorter, cooler replies when cold; warmer, longer, a small extra detail of colour when warm.
  The engine adds a subtle cue: a cold character takes longer to reply (typing time × `cold.delay`), a warm one is a
  little quicker, and the bubble gets a faint edge.
- Never gate anything on tone: no evidence, clue, lead, flag, door or ending may depend on `tone_*`. The checker
  plays every knot with every tone at both ends of the range and fails the case if what is handed over differs.
- Two choices with clearly different manners (kind / blunt, patient / pressing), both reasonable for a detective.
  Never a "right" answer; never punish the player.

## 6. The clean ending

- Every chapter may end on a cliffhanger (a question the player wants answered; the chapter card's `#recap`).
- Once the case is solved, it ends cleanly: the final solve, the story's answer in a few lines, a human beat,
  "Case closed". No new evidence, no lead, no new chapter, no stranger who never spoke before, no closing question,
  no "unknown number", "to be continued", "it's not over" or "one more thing".
- The checker warns `ending: after the final solve ...` for each of these (once the last chapter ships).

## Checklist (add to the pre-play checklist)

- [ ] Hook: the first "wait, that's wrong" within about two minutes; no `hook:` warning.
- [ ] At least one ambient thread (or ambient posts), a line or two per chapter, no clue in any of them; no
      `lived-in:` warning.
- [ ] Social posts read human; posts that carry evidence have a photo; hidden posts are revealed by a line.
- [ ] Every `after_<id>` knot that changes the picture has a one-line `#recap`.
- [ ] Tone choices change wording only; `npm run validate` has no `tone:` error.
- [ ] The finale closes cleanly; no `ending:` warning.
