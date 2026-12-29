# Human pace, no autoplay, full screen (Dec 29, 2026)

Owner (his words, voice call): "one more major opinion, which will turn a 4 out of 10 to a 8 out of 10 is, so I was being overloaded with information... a human texts with me. He doesn't rapidly send like a bunch of texts autoplay the voice notes and stuff. So there should be zero autoplay... it should be written in a way that I have to do something so that I'm engaged in it. Let's say one text comes from there. I respond to that. Then the next comes. Maximum of two from the other side. Or with a note. So it should be in the speed of human... And apply it everywhere. I shouldn't be context overloaded at any point in the game. I should be able to slowly read through it as a human being, and the next one shouldn't appear immediately. Even before I could finish reading it."
Also: "I would love it if the whole thing was a full screen experience... there should also be a way to go out of the full screen. For example, I should be able to pull down the notification bar and exit full screen."

## Rules (engine-enforced where possible, and in the case-writer skill)
1. Turn-taking: at most 2 incoming items (messages, photos, voice notes, notes) in a row from the other side, then the player acts: a reply (ink choice), or a single tap action (open the photo, play the voice note, examine). The checker fails a case that breaks this; at runtime the engine never delivers a 3rd incoming item until the player has acted.
2. Zero autoplay: voice notes, videos and audio in messages play only when tapped. Calls ring and wait for Answer. Cutscene sound starts on the tap that starts the cutscene (iOS rule).
3. Reading time: the next item doesn't appear (not even its typing indicator) until the player has had time to read the last one: about 230 words a minute plus a beat, minimum ~1.8 s, longer after a voice note finishes. Replies from the other side after the player answers feel human: a short pause, then typing for a time proportional to the length.
4. No overload anywhere: one new thing at a time in every app; notifications stack quietly; never several threads pinging at once.
5. Ink convention for writers: after every 1-2 incoming lines, give the player a turn: a choice (`* [reply text]`), or a line tagged for a tap action (voice note, photo, evidence). Quick acknowledgements are fine as choices ("Go on.", "Send it.").

## Full screen
- A Play button on the title/library starts full screen (Fullscreen API) where the browser supports it (Android Chrome, desktop, iPad).
- iPhone Safari does not allow web pages to go full screen; there the game offers "Add to Home Screen", which opens it as a full-screen app (the PWA is installable already).
- Exit: pull down the in-game status bar to open a control panel (volume, mute, text speed, Exit full screen, back to library).
