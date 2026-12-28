# Making the detective game hooking: top 10 ideas

Research for the case engine and the case-writer skill, Dec 28, 2026. Companion to `rethink-2026-12-28.md` (which covers the evidence mechanics themselves). Everything here is a reusable engine block or a case-writing rule. Doc version: https://claude.ai/artifact/HNiTcfFtkzCHXxMYmnzFVs

## Summary

The games people can't put down share one loop: **notice something, use it as a move, and get a story reveal right away**. Her Story, Obra Dinn and Golden Idol hook through curiosity and the feeling of being clever, not through timers or streaks.

For this game that means three things above all. The player decides what is suspicious (we stop asking the questions). Every solve opens a door in the story within seconds. And each chapter runs on one sharp open question that it answers while opening a bigger one.

The ten ideas are ranked by how much they fix what Pranav disliked in The Blue Hour (dull puzzles, too much text, a flat story).

## Top 10, ranked

### 1. Noticing is the move
- **Build (engine):** evidence inputs are things the player *found*: a word typed into archive search, a line tapped and an item presented against it, a code read off a photo. Search drops the player into a voice note at the moment the word is spoken, with at most 5 results.
- **Rule (writing):** never pose a question about a picture. Each key item is reachable only through a term or detail spotted elsewhere.
- **Why:** Her Story's pull comes from finding footage "in this disordered fashion that really is a nice way of drawing you in"; players' "brain is really working over all this material". Telling Lies drops you mid-scene so curiosity starts on the first frame. This is the direct fix for "I hated the puzzles".
- **Sources:** Game Informer on Her Story; Game Developer, Telling Lies deep dive.

### 2. Every solve opens a door
- **Build (engine):** every evidence block has an `onSolve` reveal hook that must fire within ~5 seconds: a locked album opens, someone calls or sends a voice note, a new app appears, a suspect's status changes, a cutscene unlocks.
- **Rule (writing):** no solve ends on a clue card that explains the answer. The reveal *is* the explanation, shown not told, and it is said once.
- **Why:** Golden Idol grounds puzzles in story so they don't feel arbitrary and avoids "a wall of exposition text". Simulacra sums up plot points in one image or video the player sends, and lets the character react.
- **Sources:** Game Developer, Golden Idol (Road to IGF); Game Developer, Simulacra 2 deep dive.

### 3. One burning question per chapter (open loops)
- **Build (engine):** a `chapterQuestion` shown on the lock screen and at the top of the case file, plus an "Open questions" list that crosses items off as they are answered.
- **Rule (writing):** the first question lands within 60 seconds of the cold open. Each chapter answers its question and opens a bigger one. Keep at most 3 questions open at once.
- **Why:** curiosity is "the drive to close an information gap" (Loewenstein, used by Tang and Kirman 2024). Unfinished tasks stay mentally active (the Zeigarnik effect), which is why quest logs keep people playing; Madigan notes the effect is real but not guaranteed, so the question must be specific and personal, not a generic "what happened?".
- **Sources:** Tang and Kirman 2024; Madigan, Psychology Today.

### 4. The player writes the answer; confirm in threes
- **Build (engine):** the case file holds sentences with blanks filled from a word bank of things the player tapped on the phone. Blanks are checked in batches of three, with a stamp, a sound and a story payoff on each confirmed batch.
- **Rule (writing):** every chapter feeds at least one batch; the finale is the case file's last page.
- **Why:** Obra Dinn confirms fates three at a time; the "Ding ding! That's correct." moment rewards a chain of reasoning and "makes you feel smarter than you really are", while blocking brute force. Golden Idol's goal is "games geared towards you making the deductions".
- **Sources:** Film Stories on Obra Dinn's rule of three; Thinky Games on Golden Idol.

### 5. Build the twist on one entrenched assumption, and pay it off on rewatch
- **Build (engine):** the Rewatch app gets a post-twist "second look" mode: after the reveal, earlier cutscenes and voice notes can replay with the planted detail marked.
- **Rule (writing):** name the assumption the player will firmly hold by the end of chapter 1. A main character is behind the twist. Plant at least five fair clues in phone data. The narrator (the case) never hides what it knows.
- **Why:** a twist "overturns or negates an already drawn conclusion"; it should make the reader reinterpret what they already read; "you want one of the main characters to be behind it"; it must be earned. Silent Patient-level grip comes from recontextualisation, which the rewatch mode lets the player feel twice.
- **Sources:** Stephanie Wrobel, CrimeReads.

### 6. Never stuck: layered, in-world hints
- **Build (engine):** a hint block keyed to each open question, delivered in-world (for example a colleague's voice note or a "detective's instinct" line). Tier 1 points where to look, tier 2 what to notice, tier 3 gives the answer and is clearly flagged before it is shown. Wrong batch checks can say how many blanks are wrong.
- **Rule (writing):** write hints by *what the player is stuck on*, each one self-contained, and re-state clues the game already gave.
- **Why:** Golden Idol's team treated being "stuck for thirty minutes on some technicality" as the worst outcome. O'Neill's low-spoiler method gives the player "agency over how much they are spoiled". This is the direct fix for "I never want to feel lost".
- **Sources:** Game Developer, Golden Idol; Meghann O'Neill, Game Developer.

### 7. Cold open, and end every chapter on a turn
- **Build (engine):** a `chapterEnd` hook that fires one beat: a cutscene, an incoming call, or a notification that reframes what was just learned. The next chapter is available immediately.
- **Rule (writing):** open in the middle of something (the phone buzzing on a dark stair). End each chapter complete in itself but with one seeded thread.
- **Why:** Telling Lies' mid-scene entry forces "What is happening right now?". The Walking Dead's episodes "feel like complete stories in themselves" while seeding future events. Pranav wants self-contained cases and hated waiting for seasons, so chapters end on a turn, never on a wait.
- **Sources:** Game Developer, Telling Lies; Game Developer, The Walking Dead episodes.

### 8. A phone that reacts to what you found
- **Build (engine):** event triggers on evidence found or confirmed: a character texts, a voice note arrives, a badge appears on whoever has something to say. Triggers fire on progress, never on real-world clock time.
- **Rule (writing):** characters drive the plot and the player reacts; keep messages short; each app has one role (chat is intimate, mail is professional, the feed is public).
- **Why:** Simulacra uses badges on contacts to show who to talk to next, keeps dialogue short, and starts puzzles from real phone frustrations "so they would know intuitively what to do". Making players wait in real time is appointment play, a known dark pattern.
- **Sources:** Game Developer, Simulacra 2; Zagal, Björk and Lewis 2013 (via Deterding, Stenros and Montola 2020).

### 9. Rhythm: vary the move, cap the complexity
- **Build (engine):** a case validator that warns when the same evidence type appears twice in a row, or a step's content gets past a set size.
- **Rule (writing):** a 1 to 2 hour case is four chapters of roughly 20 to 30 minutes, each step a few minutes. Ramp difficulty but respect a "roof of complexity". Nothing requires watching every clip in full.
- **Why:** Golden Idol found a "roof of complexity" beyond which puzzles stop being fun. Telling Lies freed players from completionism. Tang and Kirman found moderate uncertainty sustains engagement. Pranav named repetitive missions as his main complaint about Elmwood Trail.
- **Sources:** Thinky Games on Golden Idol; Game Developer, Telling Lies; Tang and Kirman 2024.

### 10. A spoiler-free share card at the end of each case
- **Build (engine):** a share card: one row per chapter, a square per case-file batch (confirmed first try, after a retry, or with a hint), total time, case title. No answers, no link required.
- **Rule (writing):** each case gets a one-line spoiler-free tagline for the card.
- **Why:** Wordle's grid packs "a huge amount of information - and drama" into a small graphic, lets friends compare without spoilers, and turned a private solve into a shared one. Wardle was wary of a game "that has an agenda to get you to share", so sharing stays optional.
- **Sources:** Smithsonian on Wordle; Game Developer, Josh Wardle GDC 2022.

## What to avoid

Hook through curiosity and satisfaction only. These are known dark patterns or things that kill curiosity:

- **Real-time waits and appointment play** (messages that arrive hours later, "come back tomorrow"). Zagal, Björk and Lewis list appointment play as a temporal dark pattern.
- **Streaks, daily login rewards, energy meters, pay or wait to skip.** They build habit, not satisfaction, and fight the one-case-per-weekend shape Pranav wants.
- **Push notifications outside the game.** Notifications live inside the fictional phone only.
- **Endless open loops.** MMO-style lists that are "never done" are the opposite of a case that ends. Each case closes every question it opens.
- **Already rejected by Pranav:** ticking clocks, an interrogation room, red string.

## How this maps to Sparrow and the engine

| Idea | Engine block or rule | Sparrow example |
| --- | --- | --- |
| 1 Noticing is the move | Archive search with jump-to-word | A misspelling ("definately") found in Sparrow's messages leads to Daniel's texts |
| 2 Every solve opens a door | `onSolve` reveal hook | Cracking Ruth's personal phone plays her first hidden voice note |
| 3 One question per chapter | `chapterQuestion` + open questions list | Chapter 1: "Who read 'Are you still there, Ruth?' at 23:48?" |
| 4 Confirm in threes | Case file batches | Who Sparrow is, where he typed from, when Ruth knew |
| 5 Twist and rewatch | Rewatch "second look" | Daniel's eulogy video, rewatched with the violet glow marked |
| 6 Layered hints | In-world hint block | Agnes sends a voice note pointing at the read receipt |
| 7 Cold open, chapter turns | `chapterEnd` hook | Chapter 1 ends with Daniel calling to "help" |
| 8 Reactive phone | Progress triggers and badges | Daniel texts the moment you open the line logs |
| 9 Rhythm | Validator for repeats and size | Search, contradiction, timeline, lock, never the same twice in a row |
| 10 Share card | End-of-case card | "Sparrow: 4 chapters, 7 of 9 batches first try" |

## Sources

- [The Case of the Golden Idol used frequent testing to sharpen its mystery-solving (Game Developer)](https://www.gamedeveloper.com/road-to-igf-2023/-the-case-of-the-golden-idol-i-used-frequent-testing-to-improve-its-mystery-solving)
- [How the Golden Idol developers made one of the decade's best detective games twice (Thinky Games)](https://thinkygames.com/features/how-the-case-of-the-golden-idol-developers-made-one-of-the-decades-best-detective-games-twice/)
- [Inside Her Story (Game Informer)](https://www.gameinformer.com/b/features/archive/2015/07/03/inside-her-story-the-indie-mystery-game-that-people-can-t-stop-analyzing)
- [Deep Dive: Telling Lies, making a mechanic out of scrubbing video (Game Developer)](https://gamedeveloper.com/design/deep-dive-i-telling-lies-i---making-a-mechanic-out-of-scrubbing-video)
- [Exploring Return of the Obra Dinn's rule of three (Film Stories)](https://filmstories.co.uk/features/exploring-return-of-the-obra-dinns-rule-of-three/)
- [Deep Dive: Turning phone UX into game mechanics in SIMULACRA 2 (Game Developer)](https://www.gamedeveloper.com/design/deep-dive-turning-phone-ux-into-game-mechanics-in-horror-game-i-simulacra-2-i-)
- [Exploring Curiosity in Games, Tang and Kirman 2024 (White Rose eprints)](https://eprints.whiterose.ac.uk/210197/1/Exploring_Curiosity_in_Games_A_Framework_and_Questionnaire_Study_of_Player_Perspectives.pdf)
- [The Zeigarnik effect and quest logs, Jamie Madigan (Psychology Today)](https://www.psychologytoday.com/us/blog/mind-games/201303/the-zeigarnik-effect-and-quest-logs-8)
- [How to write perfect twist endings, Stephanie Wrobel (CrimeReads)](https://crimereads.com/how-to-write-perfect-twist-endings/)
- [How and why to write low-spoiler hints for adventure games, Meghann O'Neill (Game Developer)](https://gamedeveloper.com/design/how-and-why-to-write-low-spoiler-hints-for-adventure-games-)
- [Exploring the episodic nature of The Walking Dead (Game Developer)](https://www.gamedeveloper.com/design/exploring-the-episodic-nature-of-the-walking-dead-)
- [Here's why Wordle went viral (Smithsonian)](https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/)
- [Josh Wardle reflects on the road to Wordle's success, GDC 2022 (Game Developer)](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- [Deterding, Stenros and Montola 2020, citing Zagal, Björk and Lewis 2013 on dark game design patterns (DiGRA)](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf)
